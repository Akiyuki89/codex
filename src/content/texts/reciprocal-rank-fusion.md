> [!definicao]
>
> **Fusão** é transformar duas ou mais listas ordenadas em **uma**. O jeito mais usado é o **RRF** (*Reciprocal Rank Fusion*), que olha a **posição** e ignora a nota.

> [!analogia] A gincana da escola
>
> Salto em distância se mede em **metros**. Corrida, em **segundos**, e quanto menos, melhor. Salto de 4,2 e corrida de 11,8: some e você tem um número sem sentido. A professora usa o **lugar**: segundo no salto, primeiro na corrida. Quem vai bem **nas duas provas** leva a medalha, mesmo sem ganhar nenhuma com folga.

```animacao
gincana-da-escola-ml
```

## Por que não somar as notas

O BM25 devolve números como 16,6 ou 3,4. A semelhança do nosso modelo fica entre 0,78 e 0,93. Se somar, o BM25 decide tudo sozinho.

## Reciprocal Rank Fusion

Cada lista dá pontos conforme o lugar:

```text
pontos = 1 / (60 + lugar)
```

O 60 é um amortecedor: evita que o primeiro lugar de uma lista só atropele quem foi bem nas duas. O valor vem do artigo original e quase ninguém precisa mexer nele.

```py fusao.py
def rrf(*listas, k=60):
    pontos = {}
    for lista in listas:
        for lugar, id_ in enumerate(lista, 1):
            pontos[id_] = pontos.get(id_, 0) + 1 / (k + lugar)
    return sorted(pontos.items(), key=lambda x: -x[1])

lexical = ["codigo", "troca", "frete"]
densa = ["reembolso", "troca", "senha"]
for id_, p in rrf(lexical, densa): print(f"{p:.4f} {id_}")
```

```text
0.0323 troca
0.0164 codigo
0.0164 reembolso
0.0159 frete
0.0159 senha
```

A `troca` não ganhou nenhuma das duas e ficou em primeiro: 1/62 + 1/62 é o dobro, quase, de 1/61. **Concordância vale mais que um primeiro lugar isolado.**

É também o ponto fraco. Se uma das buscas é bem pior que a outra, ela vota com a mesma força e puxa o certo para baixo.

## Notas normalizadas

Outra saída é trazer as duas escalas para 0 a 1 e somar com **pesos**:

```py fusao.py
def normalizar(notas):
    baixo, alto = min(notas.values()), max(notas.values())
    return {k: (v - baixo) / ((alto - baixo) or 1) for k, v in notas.items()}

def combinar(a, b, peso_a):
    a, b = normalizar(a), normalizar(b)
    return sorted(((round(peso_a * a.get(i, 0) + (1 - peso_a) * b.get(i, 0), 2), i)
                   for i in a.keys() | b.keys()), reverse=True)

bm25 = {"codigo": 16.6, "troca": 4.1, "frete": 3.9}
semelhanca = {"reembolso": 0.91, "troca": 0.90, "senha": 0.80}
print("peso 0.7:", combinar(bm25, semelhanca, 0.7)[:3])
print("peso 0.3:", combinar(bm25, semelhanca, 0.3)[:3])
```

```text
peso 0.7: [(0.7, 'codigo'), (0.3, 'reembolso'), (0.28, 'troca')]
peso 0.3: [(0.7, 'reembolso'), (0.64, 'troca'), (0.3, 'codigo')]
```

O peso muda o vencedor. Isso é bom quando você tem perguntas anotadas para escolher o peso, e ruim quando chuta.

Repare também no defeito da conta: o último de cada lista vira **zero**, mesmo com 0,80 de semelhança. A escala depende de quem mais apareceu naquela pergunta.

| | RRF | Notas com peso |
| --- | --- | --- |
| Precisa de exemplos para ajustar | Não | Sim |
| Usa a distância entre as notas | Não | Sim |
| Bom para | Começar | Afinar, com medida |

## Deduplicação e diversidade

Duas cópias do mesmo texto têm ids diferentes e escapam da união por `id`. Compare o [hash do conteúdo](/conceitos/identidade-e-origem-dos-trechos) e fique com uma.

E há os **quase iguais**. O **MMR** (*Maximal Marginal Relevance*) escolhe um por vez, pesando duas coisas: o quanto o trecho serve à pergunta e o quanto **repete** o que já foi escolhido.

```py fusao.py
import numpy as np
from vetores import Codificador

textos = [
    "A troca vale por 7 dias.",
    "Você tem 7 dias para trocar.",
    "O prazo de troca é 7 dias.",
    "Para trocar, leve o recibo.",
    "Cartas autografadas não têm troca.",
]
codificar = Codificador("e5")
V = codificar(textos)
q = codificar(["quais são as regras de troca?"], pergunta=True)[0]

def mmr(q, V, quantos, equilibrio):
    escolhidos, resto = [], list(range(len(V)))
    while resto and len(escolhidos) < quantos:

        def valor(i):
            repete = max((V[i] @ V[j] for j in escolhidos), default=0)
            return equilibrio * (V[i] @ q) - (1 - equilibrio) * repete

        melhor = max(resto, key=valor)
        escolhidos.append(melhor)
        resto.remove(melhor)
    return escolhidos

for equilibrio in (1.0, 0.5):
    print("equilíbrio", equilibrio)
    for i in mmr(q, V, 3, equilibrio):
        print("   ", textos[i])
```

```text
equilíbrio 1.0
    O prazo de troca é 7 dias.
    A troca vale por 7 dias.
    Você tem 7 dias para trocar.
equilíbrio 0.5
    O prazo de troca é 7 dias.
    Para trocar, leve o recibo.
    Cartas autografadas não têm troca.
```

Com 1,0, só a relevância conta, e as três vagas repetem **o mesmo fato**. Com 0,5, a resposta ganha mais duas regras.

> [!sim] Meça a fusão contra cada parte
>
> A híbrida precisa vencer a **melhor** das duas buscas sozinhas. Às vezes, não vence.

> [!nao] MMR forte demais
>
> Com o equilíbrio perto de 0, a lista fica variada e **fora do assunto**. Comece perto de 0,7.

> [!atencao] Quem não apareceu também conta
>
> No RRF, um trecho que está em 1º numa lista e **ausente** da outra ganha só metade dos pontos possíveis. Se você pega apenas 3 de cada lado, muita coisa boa fica ausente por pouco. Pegue mais candidatos antes de fundir.
