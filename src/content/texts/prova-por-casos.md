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

**Caso $n$ par.** $n = 2k$: $n^2 + n = 4k^2 + 2k = 2(2k^2 + k)$. Par.

**Caso $n$ ímpar.** $n = 2k + 1$: $n(n + 1) = (2k + 1)(2k + 2) = 2(2k + 1)(k + 1)$. Par.

Todo inteiro é par ou ímpar: não sobrou ninguém. $\blacksquare$

## Exemplo 2: quadrados e o resto por 3

**Nenhum quadrado deixa resto 2 na divisão por 3.**

| $n$ deixa resto | $n^2$ deixa resto |
| --- | --- |
| 0 | 0 |
| 1 | 1 |
| 2 | $4 \to 1$ |

Só aparecem 0 e 1. $\blacksquare$ Então $3k + 2$ nunca é quadrado: 5, 8, 11, 302… pode riscar todos.

## Exemplo 3: o valor absoluto

**$|xy| = |x| \cdot |y|$.** Casos pelos sinais: os dois positivos, um de cada, os dois negativos. Em cada um, tire as barras e confira.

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
> Par: $(2k)^2 = 4k^2$, resto 0. Ímpar: $(2k + 1)^2 = 4(k^2 + k) + 1$, resto 1.

**3.** O que há de errado? “Caso $x > 0$: vale. Caso $x < 0$: vale. Logo, vale para todo $x$.”

> [!resposta] Ver a resposta
>
> Faltou $x = 0$.
