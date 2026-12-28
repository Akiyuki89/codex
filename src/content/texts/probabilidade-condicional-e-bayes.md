> [!definicao]
>
> **Probabilidade** é um número de 0 a 1 que diz o quanto algo é esperado. A **condicional**, escrita P(A | B), é a chance de A **sabendo que** B aconteceu. O **teorema de Bayes** troca a ordem da pergunta.

> [!analogia] O detector de metais na praia
>
> O aparelho apita em **9 de cada 10** moedas de ouro. Parece ótimo. Você anda pela areia, ele apita, e é uma tampinha. Apita de novo: outra tampinha. O aparelho não mentiu. É que a praia tem **muita** tampinha e **quase nenhum** ouro.

```animacao
detector-na-praia-ml
```

## Espaço amostral e conjuntos

O **espaço amostral** é a lista de tudo o que **pode** acontecer. Num dado, são seis faces. Um **evento** é um pedaço dessa lista: “sair par” é {2, 4, 6}.

Quando todos os resultados têm a mesma chance, probabilidade é uma **contagem**:

```text
P(evento) = casos do evento ÷ total de casos
```

Eventos se combinam como conjuntos. Vamos a 1.000 chamados:

| | Urgente | Normal | Total |
| --- | --- | --- | --- |
| **Tem “parou”** | 60 | 90 | 150 |
| **Não tem** | 40 | 810 | 850 |
| **Total** | 100 | 900 | 1000 |

```py
urgente, parou, os_dois, total = 100, 150, 60, 1000
print("P(urgente):          ", urgente / total)
print("P(urgente E parou):  ", os_dois / total)
print("P(urgente OU parou): ", (urgente + parou - os_dois) / total)
print("P(não urgente):      ", 1 - urgente / total)
```

```text
P(urgente):           0.1
P(urgente E parou):   0.06
P(urgente OU parou):  0.19
P(não urgente):       0.9
```

No “ou”, é preciso tirar os 60 que estão nos dois grupos. Senão, eles contam duas vezes.

## Probabilidade condicional e independência

“Sabendo que o texto tem *parou*” quer dizer: **olhe só para aquela linha**. O total deixa de ser 1.000 e passa a ser 150.

```py
print("P(urgente | parou):", os_dois / parou)
print("P(parou | urgente):", os_dois / urgente)
```

```text
P(urgente | parou): 0.4
P(parou | urgente): 0.6
```

A barra se lê “sabendo que”. Os dois números são diferentes, porque dividem por grupos diferentes. Confundi-los é o erro mais comum da probabilidade.

Dois eventos são **independentes** quando saber de um **não muda** a chance do outro. A chance geral de urgência é 0,1. Com “parou”, ela sobe para 0,4. Mudou, então **não** são independentes. E é por isso que a palavra serve como atributo.

## Bayes e taxa-base

Você quase sempre conhece um lado e precisa do outro:

- **O que se mede no detector**: P(apita | ouro).
- **O que você quer saber na praia**: P(ouro | apitou).

Para trocar, faltava uma informação, a **taxa-base**: quanto ouro existe na praia. Vamos contar com 10.000 objetos enterrados, dos quais 1% é ouro:

```text
100 são ouro      → apita em 90%  →  90 acertos
9.900 são lixo    → apita em 5%   → 495 alarmes falsos
apitou ao todo: 585 vezes. Ouro de verdade: 90 ÷ 585 = 15%
```

Essa contagem **é** o teorema de Bayes. Em fórmula:

```text
P(ouro | apitou) = P(apita | ouro) × P(ouro) ÷ P(apitou)
```

```py
def bayes(sensibilidade, falso_alarme, base):
    certos = sensibilidade * base
    falsos = falso_alarme * (1 - base)
    return certos / (certos + falsos)

for base in (0.001, 0.01, 0.1, 0.5):
    print(f"taxa-base {base:>5}: apitou, é ouro em {bayes(0.90, 0.05, base):.0%}")
```

```text
taxa-base 0.001: apitou, é ouro em 2%
taxa-base  0.01: apitou, é ouro em 15%
taxa-base   0.1: apitou, é ouro em 67%
taxa-base   0.5: apitou, é ouro em 95%
```

O detector é **o mesmo** nas quatro linhas. Só mudou a praia.

Os nomes que você verá: a taxa-base é a ***prior***, o que se achava **antes** da pista. O resultado é a ***posterior***, o que se acha **depois**. Uma segunda pista usa a posterior da primeira como nova prior, desde que as duas pistas sejam independentes dentro de cada grupo.

> [!sim] Troque porcentagens por pessoas
>
> “1% de 10.000” é mais claro que “0,01 × 0,9”. Desenhe a contagem antes de usar a fórmula.

> [!nao] Ignorar a taxa-base
>
> “Acerta 90% das fraudes” não diz quantos dos avisos são fraude. Pergunte sempre: qual é a proporção no mundo real?

> [!atencao] O teste foi feito em outra praia
>
> Se o detector foi avaliado numa caixa com metade ouro e metade lixo, ele parece excelente ali. Na praia de verdade, o desempenho dos avisos desaba. O mesmo acontece com modelos treinados em dados equilibrados à força. Há um artigo sobre essa [mudança de prevalência](/conceitos/mudanca-de-prevalencia).
