> [!definicao]
>
> **Prova por casos:** divida as possibilidades em $C_1, C_2, \dots, C_n$ que, **juntas, cobrem tudo**, e prove a afirmação em cada uma.

> [!analogia] A mala de viagem
>
> “Serve para qualquer clima.” Como garantir? Se fizer **frio**, há um casaco. Se fizer **calor**, há uma camiseta. Se **chover**, há uma capa. Você não sabe qual vai ser, e não importa: pensou em todos. Só não pode esquecer um. Nevou? Ih.

```figura
titulo: Todo caminho chega
plano: 0 10 0 5.6
altura: 240
eixos: nenhum
segmento ambar: 1.4 2.89 4.8 4.51
segmento ambar: 1.42 2.8 4.78 2.8
segmento ambar: 1.4 2.71 4.8 1.09
segmento verde: 5.2 4.51 8.6 2.89
segmento verde: 5.22 2.8 8.58 2.8
segmento verde: 5.2 1.09 8.6 2.71
disco ambar: 1.2 2.8 0.22
disco neutro: 5 4.6 0.22
disco neutro: 5 2.8 0.22
disco neutro: 5 1 0.22
disco verde: 8.8 2.8 0.22
texto neutro: 5 5.2 | caso 1
texto neutro: 5 3.4 | caso 2
texto neutro: 5 1.6 | caso 3
texto verde: 8.8 3.9 | provado
```

## Exemplo 1: $n^2 + n$ é sempre par

```conta
Caso $n$ par: $n = 2k$
n^2 + n = (2k)^2 + 2k | troque $n$ por $2k$
= 4k^2 + 2k | $(2k)^2 = 4k^2$
= 2(2k^2 + k) | ponha 2 em evidência: **par**
```

```conta
Caso $n$ ímpar: $n = 2k + 1$
n^2 + n = n(n + 1) | ponha $n$ em evidência
= (2k + 1)(2k + 2) | troque $n$ por $2k + 1$
= 2(2k + 1)(k + 1) | $2k + 2 = 2(k + 1)$: **par**
```

Todo inteiro é par ou ímpar: não sobrou ninguém. $\blacksquare$

## Exemplo 2: quadrados e o resto por 3

**Nenhum quadrado deixa resto 2 na divisão por 3.**

| $n$ deixa resto | $n^2$ deixa resto |
| --- | --- |
| 0 | 0 |
| 1 | 1 |
| 2 | $4 \to 1$ |

```conta
De onde vem a tabela
(3k)^2 = 9k^2 = 3(3k^2) | resto 0: o quadrado também é múltiplo de 3
(3k + 1)^2 = 9k^2 + 6k + 1 | resto 1: abra o quadrado
= 3(3k^2 + 2k) + 1 | sobra 1
(3k + 2)^2 = 9k^2 + 12k + 4 | resto 2
= 3(3k^2 + 4k + 1) + 1 | $4 = 3 + 1$: um 3 entra no parêntese, e sobra **1**
```

Só aparecem 0 e 1. $\blacksquare$ Então $3k + 2$ nunca é quadrado: 5, 8, 11, 302… pode riscar todos.

## Exemplo 3: o valor absoluto

**$|xy| = |x| \cdot |y|$.** Casos pelos sinais. Lembre que $|x|$ é $x$ se $x \ge 0$, e $-x$ se $x < 0$.

```conta
Os quatro casos
x, y \ge 0:\; |xy| = xy = |x| \cdot |y| | ninguém muda de sinal
x < 0,\; y > 0:\; |xy| = -(xy) | o produto é negativo: a barra troca o sinal
= (-x) \cdot y = |x| \cdot |y| | o sinal de menos fica com o $x$
x < 0,\; y < 0:\; |xy| = xy | menos com menos dá mais
= (-x)(-y) = |x| \cdot |y| | os dois sinais se cancelam
x > 0,\; y < 0 | igual ao segundo caso, trocando os nomes
```

Com números: $|(-3) \cdot 5| = |-15| = 15 = 3 \cdot 5$ ✓.

## “Sem perda de generalidade”

“Sejam $x$ e $y$ números diferentes. **Sem perda de generalidade**, $x < y$.” Quer dizer: o outro caso é igualzinho, trocando os nomes. Economiza metade do trabalho.

> [!atencao] Só quando for igualzinho mesmo
>
> “Sem perda de generalidade, $x > 0$” costuma **perder**: o negativo pode se comportar de outro jeito.

> [!atencao] O caso esquecido
>
> O zero, o vazio, os dois iguais, o último da fila. Ao terminar, pergunte: “se eu não estiver em nenhum destes casos, onde estou?”. A resposta tem de ser “em lugar nenhum”.

> [!sim] Até onde vai
>
> O [teorema das quatro cores](/conceitos/teorema-das-quatro-cores) foi provado com mais de mil casos, conferidos por computador. É uma prova por casos, só que gigante.

## Treine

**1.** Para provar algo sobre todo inteiro $n$ olhando o resto por 4, quantos casos há?

> [!resposta] Ver a resposta
>
> **Quatro**: restos 0, 1, 2 e 3.

**2.** Prove que $n^2$ deixa resto 0 ou 1 na divisão por 4.

> [!resposta] Ver a resposta
>
> Par: $(2k)^2 = 4k^2$, resto **0**.
>
> Ímpar: $(2k + 1)^2 = 4k^2 + 4k + 1 = 4(k^2 + k) + 1$, resto **1**.
>
> Não há outro caso. $\blacksquare$

**3.** O que há de errado? “Caso $x > 0$: vale. Caso $x < 0$: vale. Logo, vale para todo $x$.”

> [!resposta] Ver a resposta
>
> Faltou $x = 0$.
>
> Exemplo de estrago: “$x^2 > 0$” vale para $x > 0$ e para $x < 0$, e falha em $0$.
