> [!definicao]
>
> A **decomposição LU** escreve $A = LU$, em que $L$ é triangular **inferior** (*lower*), com 1 na diagonal, e $U$ é triangular **superior** (*upper*), a escada do [escalonamento](/conceitos/escalonamento).

> [!analogia] Abrir a trilha uma vez só
>
> Na primeira ida à cachoeira, você corta mato e marca o caminho: três horas. Se as marcas ficam, a segunda ida leva vinte minutos. O escalonamento é abrir a trilha. $L$ são as **marcas**. Quem joga as marcas fora abre a mesma trilha toda vez que muda o lado direito.

```figura
titulo: Duas metades
plano: -0.4 11.4 -0.4 4
altura: igual
eixos: nenhum
passo: A matriz A, cheia.
retangulo neutro: 0 2.2 1 1 | 2
retangulo neutro: 1 2.2 1 1 | 1
retangulo neutro: 2 2.2 1 1 | 1
retangulo neutro: 0 1.2 1 1 | 4
retangulo neutro: 1 1.2 1 1 | 5
retangulo neutro: 2 1.2 1 1 | 3
retangulo neutro: 0 0.2 1 1 | 6
retangulo neutro: 1 0.2 1 1 | 9
retangulo neutro: 2 0.2 1 1 | 8
passo: Em U, a escada. Em L, os números usados para limpar: 2, 3 e 2.
retangulo neutro: 0 2.2 1 1 | 2
retangulo neutro: 1 2.2 1 1 | 1
retangulo neutro: 2 2.2 1 1 | 1
retangulo neutro: 0 1.2 1 1 | 4
retangulo neutro: 1 1.2 1 1 | 5
retangulo neutro: 2 1.2 1 1 | 3
retangulo neutro: 0 0.2 1 1 | 6
retangulo neutro: 1 0.2 1 1 | 9
retangulo neutro: 2 0.2 1 1 | 8
texto neutro: 3.5 1.7 | =
retangulo neutro: 4 2.2 1 1 | 1
retangulo neutro: 5 2.2 1 1 | 0
retangulo neutro: 6 2.2 1 1 | 0
retangulo verde: 4 1.2 1 1 | 2
retangulo neutro: 5 1.2 1 1 | 1
retangulo neutro: 6 1.2 1 1 | 0
retangulo verde: 4 0.2 1 1 | 3
retangulo verde: 5 0.2 1 1 | 2
retangulo neutro: 6 0.2 1 1 | 1
retangulo lilas: 8 2.2 1 1 | 2
retangulo lilas: 9 2.2 1 1 | 1
retangulo lilas: 10 2.2 1 1 | 1
retangulo neutro: 8 1.2 1 1 | 0
retangulo lilas: 9 1.2 1 1 | 3
retangulo lilas: 10 1.2 1 1 | 1
retangulo neutro: 8 0.2 1 1 | 0
retangulo neutro: 9 0.2 1 1 | 0
retangulo lilas: 10 0.2 1 1 | 3
texto verde: 5.5 3.6 | L
texto lilas: 9.5 3.6 | U
```

## Como achar

Escalone como sempre, **sem trocar linhas nem multiplicar linhas**, só com $L_i - m L_j$. E anote cada $m$ na casa que ele zerou.

### 1. Coluna 1

$L_2 - \verde{2}L_1$ e $L_3 - \verde{3}L_1$

### 2. O que ficou

$0\;3\;1$ e $0\;6\;5$

### 3. Coluna 2

$L_3 - \verde{2}L_2$: $0\;0\;3$

### 4. Monte

Os verdes em $L$, a escada em $U$

> [!nao] O sinal em L
>
> A jogada foi $L_2 - 2L_1$, e em $L$ entra **$+2$**. $L$ é o caminho de **volta**, de $U$ para $A$, e na volta se soma o que se tirou.

## Resolver com ela

**$A\vec{x} = (5, 12, 20)$.** Troque por dois sistemas fáceis:

$$
L\vec{y} = \vec{b} \qquad\text{e depois}\qquad U\vec{x} = \vec{y}
$$

**Descendo**, com $L$:

- $y_1 = 5$;
- $2 \cdot 5 + y_2 = 12$, então $y_2 = 2$;
- $3 \cdot 5 + 2 \cdot 2 + y_3 = 20$, então $y_3 = 1$.

**Subindo**, com $U$:

- $3x_3 = 1$, então $x_3 = \frac{1}{3}$;
- $3x_2 + \frac{1}{3} = 2$, então $x_2 = \frac{5}{9}$;
- $2x_1 + \frac{5}{9} + \frac{1}{3} = 5$, então $x_1 = \frac{37}{18}$.

Mudou o $\vec{b}$? Só repita as duas listas. A parte cara, achar $L$ e $U$, **não se repete**.

## Quanto se economiza

| Tarefa, com $n = 1000$ | Contas |
| --- | --- |
| achar $L$ e $U$ | cerca de 670 milhões |
| cada $\vec{b}$ | cerca de 2 milhões |

Cem lados direitos, sem LU: 67 bilhões. Com LU: menos de 1 bilhão.

## Quando o pivô é zero

$\begin{pmatrix} 0 & 1 \\ 2 & 3 \end{pmatrix}$ é inversível e **não tem** LU: o primeiro pivô é zero. A saída é trocar linhas antes, com uma matriz de [permutação](/conceitos/matrizes-elementares) $P$:

$$
PA = LU
$$

Com trocas, **toda** matriz quadrada tem. É a versão que os programas usam sempre, também para fugir de pivôs pequenos demais.

> [!sim] De brinde, o determinante
>
> O determinante de $A$ é o produto da diagonal de $U$, com o sinal trocado a cada troca de linhas. No exemplo, $2 \cdot 3 \cdot 3 = 18$. É assim que os computadores calculam [determinantes](/conceitos/determinante-por-escalonamento).

## Treine

**1.** LU de $\begin{pmatrix} 2 & 3 \\ 8 & 17 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $m = 4$: $L = \begin{pmatrix} 1 & 0 \\ 4 & 1 \end{pmatrix}$, $U = \begin{pmatrix} 2 & 3 \\ 0 & 5 \end{pmatrix}$.

**2.** Com ela, resolva para $\vec{b} = (5, 25)$.

> [!resposta] Ver a resposta
>
> $y = (5, 5)$; depois $x_2 = 1$ e $x_1 = 1$.

**3.** Determinante dessa matriz.

> [!resposta] Ver a resposta
>
> $2 \cdot 5 = 10$.
