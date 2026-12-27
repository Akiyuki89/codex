> [!definicao]
>
> Nesta prática, o gerador responde a cada pergunta **duas vezes**: com a evidência **ideal**, escolhida por uma pessoa, e com a **recuperada** pelo sistema. Comparar as duas mostra em que etapa a resposta se perdeu.

> [!analogia] O telefone sem fio
>
> A frase entra “o bolo é de coco” e sai “o lobo é do Chico”. Gritar com a última criança não adianta. Para achar quem trocou, cochiche a frase **certa direto** no ouvido dela. Repetiu certo? Então o defeito está **antes**. Errou até assim? É com ela.

```animacao
telefone-sem-fio-ml
```

## O desafio

Separe as falhas de **busca**, de **seleção de contexto** e de **geração** em uma matriz.

Usamos os arquivos da etapa: [`acervo.py`](/conceitos/pratica-dois-modelos-de-embedding), [`perguntas.csv`](/conceitos/conjunto-de-avaliacao-para-rag), [`bm25.py`](/conceitos/candidatos-da-busca-hibrida) e [`reordenar.py`](/conceitos/reranking).

## Passo 1: um sistema modesto

De propósito, a busca é só **lexical**, para haver o que investigar. O gerador é um **substituto local** de um modelo de linguagem: escolhe a frase do contexto que mais combina com a pergunta. Ele não inventa, mas **escolhe errado**.

```py diagnostico.py
import re
import numpy as np
from acervo import ACERVO, IDS, TEXTOS, COM_RESPOSTA
from bm25 import BM25
from reordenar import Reordenador

texto = {a["id"]: a["texto"] for a in ACERVO}
lexico, reordenar = BM25(TEXTOS), Reordenador()
CANDIDATOS, NO_CONTEXTO = 10, 3

def buscar(pergunta):
    n = np.array(lexico.notas(pergunta))
    return [IDS[i] for i in np.argsort(-n, kind="stable")[:CANDIDATOS] if n[i] > 0]

def gerar(pergunta, ids):
    frases = [f for i in ids for f in re.split(r"(?<=\.)\s", texto[i])]
    return frases[int(np.argmax(reordenar(pergunta, frases)))] if frases else ""
```

## Passo 2: o que conta como certo

Para cada pergunta, um padrão curto que a resposta certa precisa conter:

```py diagnostico.py
ESPERADO = {
    "p01": "Trocar senha",
    "p02": "30 dias",
    "p03": "CSV",
    "p04": "Escuro",
    "p05": "72 horas",
    "p06": "5%|20%",
    "p07": "estoque",
    "p08": "12 raras",
    "p09": "23 horas",
    "p10": "Login único",
    "p11": "Documentos",
    "p12": "não existe",
    "p13": "600",
    "p16": "30 dias",
    "p17": "72 horas",
    "p21": "15 minutos",
    "p22": "somente leitura",
    "p23": "7 dias",
    "p24": "Unificar",
    "p25": "48 horas",
    "p26": "cache",
    "p27": "500",
    "p28": "MA",
    "p29": "sem limite",
    "p30": "códigos de reserva",
    "p31": "dia 5",
    "p32": "manutenção",
    "p33": "15 dias",
    "p36": "12 meses",
    "p37": "600",
}
casos = [p for p in COM_RESPOSTA if p["id"] in ESPERADO]
print(len(casos), "perguntas")
```

```text
30 perguntas
```

As quatro perguntas de várias evidências ficaram de fora, porque o gerador só devolve **uma** frase.

## Passo 3: as duas rodadas e o diagnóstico

```py diagnostico.py
def diagnosticar(p):
    ideal = [i for i, nota in p["evidencias"].items() if nota == 2]
    candidatos = buscar(p["pergunta"])
    contexto = candidatos[:NO_CONTEXTO]
    acerta = lambda ids: bool(re.search(ESPERADO[p["id"]], gerar(p["pergunta"], ids)))
    com_ideal, com_real = acerta(ideal), acerta(contexto)
    if set(ideal) & set(contexto):
        onde = "no contexto"
    elif set(ideal) & set(candidatos):
        onde = "só candidata"
    else:
        onde = "não achada"
    return onde, com_ideal, com_real

linhas = [(p, *diagnosticar(p)) for p in casos]
print(
    f"{'evidência':<14}{'ideal ok, real ok':>19}{'ideal ok, real erra':>21}{'erra até com ideal':>20}"
)
for onde in ("no contexto", "só candidata", "não achada"):
    s = [l for l in linhas if l[1] == onde]
    print(
        f"{onde:<14}{sum(l[2] and l[3] for l in s):>19}{sum(l[2] and not l[3] for l in s):>21}"
        f"{sum(not l[2] for l in s):>20}"
    )
print(
    "acerto com a ideal:",
    sum(l[2] for l in linhas),
    "| com a recuperada:",
    sum(l[3] for l in linhas),
    "| de",
    len(linhas),
)
```

```text
evidência       ideal ok, real ok  ideal ok, real erra  erra até com ideal
no contexto                    14                    1                   5
só candidata                    0                    2                   1
não achada                      0                    6                   1
acerto com a ideal: 23 | com a recuperada: 14 | de 30
```

Como ler a matriz:

- **Linha “não achada”**: falha de **busca**. O trecho nem entrou na lista.
- **Linha “só candidata”**: falha de **seleção**. Foi achado e cortado antes do contexto.
- **“No contexto”, ideal ok, real erra**: o trecho estava lá, e outro **distraiu** o gerador.
- **Coluna “erra até com ideal”**: falha de **geração**. Nem a página certa resolveu.

## Passo 4: um exemplo de cada

```py diagnostico.py
vistos = set()
for p, onde, ideal, real in linhas:
    chave = (onde, ideal, real)
    if real or chave in vistos:
        continue
    vistos.add(chave)
    print(f"[{onde} | ideal {'ok' if ideal else 'erra'}] {p['pergunta']}")
    print(
        "    com a ideal: ",
        gerar(p["pergunta"], [i for i, n in p["evidencias"].items() if n == 2])[:75],
    )
    print(
        "    com a real:  ",
        gerar(p["pergunta"], buscar(p["pergunta"])[:NO_CONTEXTO])[:75] or "(contexto vazio)",
    )
```

```text
[não achada | ideal ok] esqueci como entro no sistema, e agora?
    com a ideal:  Em Minha conta, escolha Segurança e depois Trocar senha.
    com a real:   Se a sua URL falhar, tentamos de novo por 24 horas.
[não achada | ideal erra] como baixo a lista das minhas cartas numa planilha?
    com a ideal:  O arquivo traz código, edição, estado, quantidade e preço de cada carta.
    com a real:   Linhas com erro vão para um relatório, e o resto entra.
[só candidata | ideal erra] dá para deixar a tela preta?
    com a ideal:  A opção vale só para o aparelho em que você está.
    com a real:   Aponte a câmera para a frente da carta.
[só candidata | ideal ok] quem pode abaixar o preço para o freguês?
    com a ideal:  O balconista pode dar até 5% de desconto.
    com a real:   Em Acervo, Exportar, escolha CSV.
[no contexto | ideal erra] como ligo o SSO?
    com a ideal:  O SSO usa SAML 2.0 e existe só no plano Harpia.
    com a real:   O SSO usa SAML 2.0 e existe só no plano Harpia.
[no contexto | ideal ok] guardar uma carta para um freguês buscar depois
    com a ideal:  A reserva segura a carta por 48 horas no nome do cliente.
    com a real:   Depois de 5 tentativas erradas, a conta fica travada por 15 minutos.
```

## O que concluir

- Com a página certa na mão, o gerador acerta 23 de 30. Com a que o sistema achou, 14. Os **9** de diferença são da busca, da seleção e da distração.
- A maior perda está em **“não achada”**: sete perguntas, quase todas paráfrases ou em inglês. É o ponto fraco esperado de uma busca por palavras. Conserto: a busca densa.
- Outras **sete** falham até com a evidência ideal. Trocar a busca não recupera nenhuma delas. Conserto: outro gerador, ou outro formato de contexto.
- “Só candidata” soma três. Conserto: mais espaço no contexto, ou uma ordem melhor.
- Sem a matriz, o relatório diria “acertamos 47%”, e cada pessoa da equipe apontaria para um lado.

## Limitação

O gerador é uma peça simples, que copia uma frase. Um modelo de linguagem erraria **menos** nas mesmas perguntas e de outros jeitos: misturando trechos, inventando. O `ESPERADO` confere palavras, e não sentido. O desenho da matriz continua valendo com qualquer gerador.

## Vá além

1. Troque a busca lexical pela [densa](/conceitos/pratica-quatro-buscas). Que linha esvazia? A última coluna muda?
2. Aumente `NO_CONTEXTO` para 6. A linha “só candidata” diminui. E a distração?
3. Acrescente as seis perguntas sem resposta e uma quarta linha: “não havia evidência, e respondeu mesmo assim”.
