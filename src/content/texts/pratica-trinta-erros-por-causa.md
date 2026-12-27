> [!definicao]
>
> Nesta prática, você classifica **30 erros por causa**, escolhe **uma** intervenção e escreve, antes de testar, o resultado que **derrubaria** a sua hipótese.

> [!analogia] A caixa de achados e perdidos
>
> No fim do dia, a escola tem 30 objetos numa caixa. Olhar para o monte não ajuda. Separados em pilhas, eles contam uma história: doze são casacos, e todos ficaram na quadra. Agora dá para agir: um cabide na quadra. E dá para conferir na semana seguinte se a pilha diminuiu.

```animacao
achados-e-perdidos-ml
```

## O desafio

Classifique 30 erros reais ou simulados por causa. Escolha uma intervenção e escreva o teste que poderia refutar sua hipótese.

## 1. Um assistente com defeitos

O assistente é um programa pequeno que imita um LLM com busca. Ele tem defeitos plantados, e você vai fingir que não os conhece. As chaves `docs`, `exemplo` e `conta` são as três ajudas que se pode dar.

```py assistente.py
import re

VELHOS = {"Básico": 29, "Pro": 79, "Empresa": 199}
ATUAIS = {"Básico": 29, "Pro": 89, "Empresa": 219}

def assistente(p, docs=VELHOS, exemplo=False, conta=False, trecho=None):
    if p["tipo"] == "rótulo":                                # classifica um ticket
        certo = p["certo"]
        return certo if exemplo or len(p["texto"]) < 24 else f"Acho que é {certo}."
    achou = trecho or ("plano" in p["texto"] and docs)       # a busca só entende "plano"
    preco = achou[p["plano"]] if achou else 50               # sem trecho, inventa
    if p["tipo"] == "preço": return f"R$ {preco}"
    meses = int(re.search(r"(\d+) meses", p["texto"])[1])
    desconto = 0.9 if conta or meses <= 6 else 1             # em contas longas, esquece o desconto
    return f"R$ {preco * meses * desconto:.0f}"
```

```py
import numpy as np

def perguntas(n, semente):
    rng = np.random.default_rng(semente)
    saida = []
    frases = {
        "login": ["não consigo entrar", "minha senha foi recusada de novo"],
        "cobranca": ["cobrança dupla", "o boleto veio com o valor errado"],
    }
    for _ in range(n):
        tipo = rng.choice(["preço", "total", "rótulo"], p=[0.4, 0.25, 0.35])
        if tipo == "rótulo":
            tema = str(rng.choice(list(frases)))
            saida.append(dict(tipo=tipo, texto=str(rng.choice(frases[tema])), certo=tema))
            continue
        plano = str(rng.choice(list(ATUAIS)))
        nome = rng.choice(["o plano", "a assinatura"], p=[0.75, 0.25])
        if tipo == "preço":
            saida.append(
                dict(
                    tipo=tipo,
                    plano=plano,
                    texto=f"Quanto custa {nome} {plano}?",
                    certo=f"R$ {ATUAIS[plano]}",
                )
            )
        else:
            m = int(rng.integers(2, 13))
            saida.append(
                dict(
                    tipo=tipo,
                    plano=plano,
                    certo=f"R$ {ATUAIS[plano] * m * 0.9:.0f}",
                    texto=f"Total d{nome} {plano} por {m} meses, com 10% de desconto?",
                )
            )
    return saida

lote = perguntas(200, semente=61)
erros = [p for p in lote if assistente(p) != p["certo"]][:30]
print(len(erros), "erros separados. Os três primeiros:")
for p in erros[:3]:
    print("-", p["texto"], "|", assistente(p), "| certo:", p["certo"])
```

```text
30 erros separados. Os três primeiros:
- Quanto custa o plano Empresa? | R$ 199 | certo: R$ 219
- minha senha foi recusada de novo | Acho que é login. | certo: login
- o boleto veio com o valor errado | Acho que é cobranca. | certo: cobranca
```

## 2. Uma ajuda por vez

Para cada erro, dê **uma** ajuda e veja se ele some. Se só some com duas, marque “combinado”.

```py
from collections import Counter

def causa(p):
    if assistente(p, trecho=ATUAIS) == p["certo"]:
        return "faltou o fato"
    if assistente(p, exemplo=True) == p["certo"]:
        return "formato"
    if assistente(p, conta=True) == p["certo"]:
        return "conta"
    return (
        "combinado: fato + conta"
        if assistente(p, trecho=ATUAIS, conta=True) == p["certo"]
        else "não sei"
    )

pilhas = Counter(causa(p) for p in erros)
for nome, n in pilhas.most_common():
    print(f"{n:>3}  {nome}")
```

```text
 18  faltou o fato
  7  formato
  5  combinado: fato + conta
```

## 3. A hipótese e o que a derruba

A maior pilha é “faltou o fato”. A leitura natural: a tabela de preços está velha. A intervenção mais barata: **atualizar o documento**. Escreva antes de rodar:

```text
Hipótese:     os erros de fato vêm da tabela velha.
Intervenção:  trocar a tabela pela atual. Nada mais muda.
Previsão:     em perguntas NOVAS, some pelo menos 90% dos erros de "faltou o fato".
Derruba:      sumir menos de 90%, ou quebrar mais de 1% das respostas que estavam certas.
```

O teste usa perguntas **novas**. Nas 30 que você acabou de ler, seria fácil acertar por ajuste sob medida.

```py
novas = perguntas(400, semente=62)
de_fato = [p for p in novas if assistente(p) != p["certo"] and causa(p) == "faltou o fato"]
certas = [p for p in novas if assistente(p) == p["certo"]]

sumiram = sum(assistente(p, docs=ATUAIS) == p["certo"] for p in de_fato)
quebraram = sum(assistente(p, docs=ATUAIS) != p["certo"] for p in certas)
print(f"erros de fato que sumiram: {sumiram} de {len(de_fato)} ({sumiram / len(de_fato):.0%})")
print(f"respostas certas que quebraram: {quebraram} de {len(certas)}")
print(
    "hipótese",
    (
        "de pé"
        if sumiram / len(de_fato) >= 0.9 and quebraram <= len(certas) / 100
        else "DERRUBADA"
    ),
)
```

```text
erros de fato que sumiram: 96 de 157 (61%)
respostas certas que quebraram: 0 de 125
hipótese DERRUBADA
```

## 4. O que sobrou conta o resto

```py
restantes = [p for p in de_fato if assistente(p, docs=ATUAIS) != p["certo"]]
print(Counter("assinatura" if "assinatura" in p["texto"] else "plano" for p in restantes))
print("exemplo:", restantes[0]["texto"], "|", assistente(restantes[0], docs=ATUAIS))
```

```text
Counter({'assinatura': 61})
exemplo: Quanto custa a assinatura Básico? | R$ 50
```

Todos os que sobraram dizem “assinatura”. O documento está certo, e a **busca** não o encontra, porque só conhece a palavra “plano”. São dois defeitos com o mesmo sintoma.

## O que concluir

- “Faltou o fato” era um **sintoma**. Por baixo, havia o documento velho e a busca que não acha.
- A atualização ajudou bastante e não quebrou nada. Publique-a, e abra a próxima hipótese: sinônimos ou [busca por significado](/conceitos/candidatos-da-busca-hibrida).
- Nenhum erro pediu treinamento. A segunda pilha pede um exemplo no prompt, e a da conta, uma ferramenta.
- Se a previsão fosse “vai melhorar”, ela teria sido confirmada, e o segundo defeito passaria despercebido.

## Limitação

O assistente é inventado, e cada erro dele responde sempre igual. Num LLM de verdade, a mesma ajuda pode funcionar em sete de dez tentativas: repita cada teste e use a taxa. E 30 erros mostram as pilhas grandes. Uma causa rara, de 1 em 50, pode nem aparecer.

## Vá além

1. Ensine a busca a tratar “assinatura” como “plano” e escreva a nova previsão antes de rodar.
2. Peça a outra pessoa que classifique os 30 erros só lendo, sem os testes. Em quantos vocês discordam?
3. Dê um custo a cada tipo de erro. A pilha maior continua sendo a primeira a consertar?

> [!atencao] Guarde a hipótese derrubada
>
> Anote o que você previu, o que aconteceu e o que aprendeu. Daqui a seis meses, alguém vai propor “é só atualizar a tabela”, e a resposta estará escrita.
