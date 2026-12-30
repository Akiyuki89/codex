> [!definicao]
>
> **Mutuamente exclusivos:** $P(A \cap B) = 0$, nunca ocorrem juntos. **Independentes:** $P(A \cap B) = P(A)P(B)$, um não informa nada sobre o outro.

> [!analogia] O elevador e o vizinho
>
> “O elevador está subindo” e “o elevador está descendo” são **exclusivos**: se um é verdade, o outro é impossível. Saber um conta **tudo** sobre o outro. Já “o elevador está subindo” e “hoje é terça” são **independentes**: saber um não conta **nada** sobre o outro. Tudo e nada: quase opostos.

```figura
titulo: Mesmos tamanhos, encontros diferentes
plano: 0 10 -1 6
altura: 280
eixos: nenhum
passo: Exclusivos: os pedaços não se tocam. A interseção é zero.
retangulo neutro: 0.3 0.3 9.4 5
retangulo verde: 0.3 0.3 3.8 5 | A: 40% @ 2.2 2.8
retangulo lilas: 6.9 0.3 2.8 5 | B: 30% @ 8.3 2.8
texto ambar: 5 -0.4 | A e B: 0%
passo: Independentes: B ocupa os mesmos 30% dentro e fora de A.
retangulo neutro: 0.3 0.3 9.4 5
retangulo verde: 0.3 0.3 3.8 5 | A: 40% @ 2.2 4.5
retangulo lilas: 0.3 0.3 9.4 1.5 | B: 30% @ 7 1.1
texto ambar: 2.2 1.1 | os dois
texto ambar: 5 -0.4 | A e B: 40% de 30% = 12%
```

## Lado a lado

| | Exclusivos | Independentes |
| --- | --- | --- |
| Juntos? | nunca | pode |
| $P(A \cap B)$ | $0$ | $P(A)P(B)$ |
| $P(A \mid B)$ | $0$ | $P(A)$ |
| Vê-se no desenho? | sim | não, só na conta |

## Por que um exclui o outro

Se $P(A) > 0$ e $P(B) > 0$, então $P(A)P(B) > 0$. Para serem independentes, a interseção teria de ser esse número. Para serem exclusivos, teria de ser zero. **Não dá para ser os dois.**

## Passo a passo: qual é o caso?

**Um dado. A: saiu par. B: saiu 1 ou 2.**

### 1. Juntos?

saiu 2: sim, então não são exclusivos

### 2. Produto

$\frac{3}{6} \cdot \frac{2}{6} = \frac{1}{6}$

### 3. Interseção de verdade

$\{2\}$: $\frac{1}{6}$

### 4. Conclua

iguais: **independentes**

Repare: os dois falam do **mesmo dado** e são independentes. Independência é uma igualdade de números, e não uma questão de estarem em lugares separados.

## A conta de cada um

| Pergunta | Exclusivos | Independentes |
| --- | --- | --- |
| A **e** B | $0$ | multiplique |
| A **ou** B | some | some e tire o produto |

> [!atencao] O erro na prova
>
> “São independentes, então a interseção é zero.” Trocou os nomes. Se a interseção é zero, eles são **exclusivos**, e portanto bem dependentes: um proíbe o outro.

## Treine

Diga se são exclusivos, independentes ou nenhum dos dois.

**1.** Uma carta: “é copas” e “é ás”.

> [!resposta] Ver a resposta
>
> Independentes: $\frac{1}{4} \cdot \frac{1}{13} = \frac{1}{52}$ ✓.

**2.** Uma carta: “é copas” e “é preta”.

> [!resposta] Ver a resposta
>
> Exclusivos.

**3.** Uma pessoa: “tem mais de 1,80 m” e “joga basquete na liga profissional”.

> [!resposta] Ver a resposta
>
> Nenhum dos dois: acontecem juntos, e um aumenta muito a chance do outro.
