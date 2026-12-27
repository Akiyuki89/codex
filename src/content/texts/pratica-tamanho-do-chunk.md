> [!definicao]
>
> Nesta prática, quatro jeitos de cortar disputam com **o mesmo orçamento de contexto**: janelas de 256 tokens, de 512, de 256 com sobra e divisão por seção. Ganha quem levar mais **passagens originais** até o contexto.

> [!analogia] O baú do caminhão
>
> O caminhão é o mesmo. Caixas grandes: cabem duas, e sobra um vão onde a terceira não entra. Caixas pequenas: enchem o baú até o teto, mas a mesa desmontada vai em quatro caixas, e uma pode ficar para trás. O que importa não é o tamanho da caixa. É **o que chegou** na casa nova.

```animacao
bau-do-caminhao-ml
```

## O desafio

Teste janelas de 256 e 512 tokens contra a divisão por seção. Mantenha fixo o orçamento final e avalie pelas passagens originais.

Você precisa de [`vetores.py`](/conceitos/codificar-textos-em-lote), que carrega um modelo multilíngue pequeno, o `multilingual-e5-small`.

## Passo 1: um acervo com a resposta marcada

Seis manuais de lojas fictícias, cada um com seis seções. Em cada seção, **uma** frase traz o fato, no meio de frases de rotina. A posição do fato é anotada **no documento**, na hora em que ele é escrito.

```py acervo_chunks.py
import random

LOJAS = ["Centro", "Praia", "Serra", "Norte", "Lagoa", "Estação"]
TEMAS = {  # seção: (frase com o fato, pergunta, faixa do número)
    "Troca": (
        "O prazo de troca é de {n} dias.",
        "em quantos dias dá para trocar uma carta",
        (5, 40),
    ),
    "Reserva": (
        "Uma carta reservada fica separada por {n} horas.",
        "por quanto tempo seguram uma carta para mim",
        (12, 90),
    ),
    "Desconto": (
        "O desconto máximo no balcão é de {n} por cento.",
        "qual o maior desconto que o vendedor dá",
        (3, 30),
    ),
    "Entrega": (
        "O motoboy cobre até {n} quilômetros.",
        "até que distância vocês entregam",
        (2, 40),
    ),
    "Torneios": (
        "Cada torneio aceita {n} jogadores.",
        "quantas pessoas cabem no campeonato",
        (8, 64),
    ),
    "Avaliação": (
        "O laudo da carta fica pronto em {n} dias úteis.",
        "quanto demora para avaliarem minha carta",
        (2, 20),
    ),
}
ROTINA = [
    f + "."
    for f in (
        "O balcão deve manter a ficha do cliente atualizada|Dúvidas simples podem ser resolvidas na hora|"
        "O gerente revisa os registros no fim da semana|Anote tudo no sistema, mesmo quando parecer óbvio|"
        "A equipe usa o mesmo formulário em todos os turnos|Se o cliente insistir, chame o responsável do turno|"
        "O recibo impresso facilita qualquer conferência posterior|Fotos ajudam quando há divergência de estado|"
        "Combine o retorno por mensagem e registre o horário|Evite prometer o que não está escrito aqui|"
        "O caso só é encerrado depois da confirmação do cliente|Mantenha as cartas em capas limpas no atendimento|"
        "Em dias de movimento, organize a fila por senha|Casos fora do comum vão para a reunião de segunda-feira"
    ).split("|")
]

def criar(semente):
    r = random.Random(semente)
    docs, casos = {}, []
    for loja in LOJAS:
        texto = f"# Manual da loja {loja}\n"
        for tema in r.sample(list(TEMAS), len(TEMAS)):
            fato, pergunta, faixa = TEMAS[tema]
            fato = fato.format(n=r.randint(*faixa))
            antes = [r.choice(ROTINA) for _ in range(r.randint(0, 14))]
            depois = [r.choice(ROTINA) for _ in range(r.randint(2, 14))]
            texto += f"\n## {tema}\n" + " ".join(antes + [""])
            casos.append(
                (f"Na loja {loja}, {pergunta}?", loja, len(texto), len(texto) + len(fato))
            )
            texto += " ".join([fato] + depois) + "\n"
        docs[loja] = texto
    return docs, casos

docs, casos = criar(1)
pergunta, loja, a, b = casos[0]
print(len(docs), "manuais,", len(casos), "perguntas")
print(pergunta, "->", docs[loja][a:b])
```

```text
6 manuais, 36 perguntas
Na loja Centro, por quanto tempo seguram uma carta para mim? -> Uma carta reservada fica separada por 69 horas.
```

## Passo 2: os quatro cortes

Cada corte devolve pares `(início, fim)` no documento original. Todos os pedaços recebem o nome do manual na frente, para a disputa ser justa.

```py comparar.py
import re
import numpy as np
from vetores import Codificador

codificar = Codificador("e5")

def fichas(texto):
    codificar.tok.no_truncation()
    codificar.tok.no_padding()
    return codificar.tok.encode(texto, add_special_tokens=False)

def janela(texto, tamanho, sobra=0):
    pos = fichas(texto).offsets
    return [
        (pos[a][0], pos[min(a + tamanho, len(pos)) - 1][1])
        for a in range(0, max(1, len(pos) - sobra), tamanho - sobra)
    ]

def secao(texto):
    p = [m.start() for m in re.finditer(r"^## ", texto, re.M)] + [len(texto)]
    return list(zip(p, p[1:]))

CORTES = {
    "256": lambda t: janela(t, 256),
    "512": lambda t: janela(t, 512),
    "256 com sobra 64": lambda t: janela(t, 256, 64),
    "por seção": secao,
}
```

## Passo 3: o mesmo orçamento para todos

Os pedaços entram do mais parecido para o menos, até o próximo **não caber** em 1024 tokens. A pergunta conta como acerto se a frase com o fato chegou **inteira** ao contexto.

```py comparar.py
ORCAMENTO = 1024

def medir(corta, docs, casos):
    pedacos = [(l, a, b) for l, t in docs.items() for a, b in corta(t)]
    textos = [f"Manual da loja {l}\n{docs[l][a:b]}" for l, a, b in pedacos]
    tamanho = [len(fichas(t).ids) for t in textos]
    codificar.tok.enable_padding(pad_id=1, pad_token="<pad>")
    codificar.tok.enable_truncation(512)
    V, Q = codificar(textos), codificar([c[0] for c in casos], pergunta=True)
    acertos, usados = 0, []
    for q, (_, loja, a, b) in zip(Q, casos):
        gasto, letras = 0, set()
        for j in np.argsort(-(V @ q)):
            if gasto + tamanho[j] > ORCAMENTO:
                break
            gasto += tamanho[j]
            l, x, y = pedacos[j]
            if l == loja:
                letras |= set(range(max(a, x), min(b, y)))
        acertos += len(letras) == b - a
        usados.append(gasto)
    return acertos, len(pedacos), max(tamanho), np.mean(usados)

total = {n: [] for n in CORTES}
for semente in (1, 2, 3):
    docs, casos = criar(semente)
    for nome, corta in CORTES.items():
        total[nome].append(medir(corta, docs, casos))
for nome, r in total.items():
    print(
        f"{nome:<17} acertos {[x[0] for x in r]} de 36 | pedaços {r[0][1]:>2} | "
        f"maior {max(x[2] for x in r)} | contexto usado {np.mean([x[3] for x in r]):.0f}"
    )
```

```text
256               acertos [32, 33, 34] de 36 | pedaços 31 | maior 262 | contexto usado 874
512               acertos [22, 31, 28] de 36 | pedaços 18 | maior 517 | contexto usado 676
256 com sobra 64  acertos [32, 31, 34] de 36 | pedaços 38 | maior 262 | contexto usado 903
por seção         acertos [36, 35, 36] de 36 | pedaços 36 | maior 339 | contexto usado 926
```

## O que concluir

- **Por seção** acertou 107 das 108 perguntas. Aqui a estrutura do texto combina com a pergunta: uma seção, um fato.
- As janelas de **256**, com sobra ou sem, ficaram perto uma da outra: 97 e 99 em 108. Uma diferença de duas perguntas não diz qual é melhor.
- As de **512** acertaram 81. Dois motivos aparecem na tabela. O contexto usado ficou em 676, porque duas caixas grandes entram e a terceira não cabe. E o pedaço misto, com três seções dentro, se parece um pouco com tudo.
- O maior pedaço de 512 tem **517** tokens, por causa do título na frente. O modelo aceita 512, contando as marcas de início e fim. O final foi **cortado em silêncio**.

## Limitação

O acervo é sintético e **regular demais**: títulos perfeitos, um fato por seção, frases de rotina sorteadas de uma lista curta. Num acervo real, os títulos mentem, e a resposta às vezes mora em duas seções. O resultado vale para este modelo, este orçamento e este tipo de texto.

## Vá além

1. Baixe o orçamento para 512 tokens. Quem sofre mais?
2. Tire o `Manual da loja X` da frente dos pedaços e veja quais cortes desabam.
3. Troque a regra “para no primeiro que não cabe” por “pula e tenta o próximo”. O vão do baú diminui?
