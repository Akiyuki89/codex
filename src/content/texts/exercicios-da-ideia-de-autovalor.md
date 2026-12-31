> [!analogia] O elástico e os alfinetes
>
> Estique um pano com desenhos. Quase toda seta muda de direção, mas algumas só ficam **mais compridas ou mais curtas**, sem virar. São os autovetores, e o quanto esticaram é o autovalor. Quem conhece essas direções entende o puxão inteiro.

```figura
titulo: Gire a seta até ela não virar
plano: -4.4 4.4 -4.4 4.4
altura: igual
controle: g 0 180 20 5
leitura: seta a {g}°
seta verde: 0 0 cos(g*pi/180) sen(g*pi/180)
seta ambar: 0 0 3*cos(g*pi/180)+sen(g*pi/180) cos(g*pi/180)+3*sen(g*pi/180)
```

## Fácil

**1.** $(1, 1)$ é autovetor de $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Vira $(4, 4)$, que é 4 vezes ele. **Sim**, com autovalor 4.

**2.** Quais são os autovalores de $\begin{pmatrix} 5 & 0 \\ 0 & -1 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> $5$ e $-1$, na própria diagonal.

**3.** E os de $\begin{pmatrix} 2 & 9 \\ 0 & 7 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Triangular: a diagonal, $2$ e $7$.

**4.** $A\vec{v} = -2\vec{v}$. Quanto é $A(3\vec{v})$? E $A^3\vec{v}$?

> [!resposta] Ver a resolução
>
> $-6\vec{v}$.
>
> $(-2)^3\vec{v} = -8\vec{v}$.

**5.** Uma matriz tem autovalor 0. Ela tem inversa?

> [!resposta] Ver a resolução
>
> Algum vetor não nulo vira zero, e o determinante é zero. **Não.**

## Médio

**6.** Ache os autovalores de $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Traço 7 e determinante 10: $\lambda^2 - 7\lambda + 10 = 0$.
>
> $5$ e $2$.

**7.** Ache os autovetores dela.

> [!resposta] Ver a resolução
>
> $\lambda = 5$: $-x + y = 0$, então $(1, 1)$.
>
> $\lambda = 2$: $2x + y = 0$, então $(1, -2)$. Confira: vira $(2, -4)$.

**8.** Quais são os autovalores de $A - 3I$, $A^2$ e $A^{-1}$, com essa mesma $A$?

> [!resposta] Ver a resolução
>
> $2$ e $-1$; $\ 25$ e $4$; $\ \frac{1}{5}$ e $\frac{1}{2}$.
>
> Os autovetores são os mesmos.

**9.** Ache os autovalores de $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$. O que isso diz?

> [!resposta] Ver a resolução
>
> $\lambda^2 + 1 = 0$: $\pm i$.
>
> Nenhuma direção real fica no lugar: é o giro de $90°$.

**10.** Ache os autovalores e autoespaços de $\begin{pmatrix} 2 & 0 & 0 \\ 0 & 3 & 1 \\ 0 & 1 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> O bloco $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$ dá 4 e 2; o 2 sozinho dá outro 2.
>
> $\lambda = 4$: $(0, 1, 1)$.
>
> $\lambda = 2$: o plano de $(1, 0, 0)$ e $(0, 1, -1)$.

## Difícil

**11.** Para que $k$ a matriz $\begin{pmatrix} 1 & k \\ 1 & 1 \end{pmatrix}$ tem autovalores reais e diferentes?

> [!resposta] Ver a resolução
>
> $(1 - \lambda)^2 = k$: $\lambda = 1 \pm \sqrt{k}$.
>
> $k > 0$. Com $k = 0$, um repetido; com $k < 0$, complexos.

**12.** Monte a matriz com autovalor 1 em $(1, 1)$ e 3 em $(1, -1)$.

> [!resposta] Ver a resolução
>
> $(1, 0) = \frac{(1, 1) + (1, -1)}{2} \to \frac{(1, 1) + (3, -3)}{2} = (2, -1)$. O outro sai por diferença: $(-1, 2)$.
>
> $\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$

**13.** Com Cayley-Hamilton, escreva $A^2$ e $A^{-1}$ para $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $\lambda^2 - 5\lambda - 2$: então $A^2 = 5A + 2I$.
>
> Divida por $A$: $A = 5I + 2A^{-1}$, e $A^{-1} = \frac{A - 5I}{2}$.

**14.** Ache os autovalores da matriz $4 \times 4$ toda de 1. E se somar 2 na diagonal?

> [!resposta] Ver a resolução
>
> $(1, 1, 1, 1) \to (4, 4, 4, 4)$: autovalor 4. O posto é 1, então os outros são 0, 0 e 0.
>
> Somar $2I$ soma 2 a todos: $6, 2, 2, 2$.

**15.** Qual é o polinômio mínimo da diagonal $2, 2, 5$?

> [!resposta] Ver a resolução
>
> $(\lambda - 2)(\lambda - 5)$.
>
> Basta um fator para cada autovalor diferente, porque ela é diagonal.

## Muito difícil

**16.** Mostre que $AB$ e $BA$ (quadradas) têm os mesmos autovalores.

> [!resposta] Ver a resolução
>
> $AB\vec{v} = \lambda\vec{v}$, com $\lambda \ne 0$. Multiplique por $B$: $BA(B\vec{v}) = \lambda(B\vec{v})$.
>
> $B\vec{v}$ não é zero, senão $\lambda\vec{v}$ seria. Então $\lambda$ é autovalor de $BA$.
>
> Para $\lambda = 0$: $\det AB = \det BA$.

**17.** Ache os autovalores da matriz que faz a fila andar: $\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Três passos voltam ao começo: $A^3 = I$, então $\lambda^3 = 1$.
>
> $1$, $\omega$ e $\omega^2$, os três cantos de um triângulo no círculo ($\omega$ é o giro de $120°$).
>
> Os autovetores são $(1, \lambda, \lambda^2)$: a base da transformada de Fourier.

**18.** Por que toda rotação do espaço tem um eixo?

> [!resposta] Ver a resolução
>
> O polinômio característico de uma real $3 \times 3$ tem grau 3: tem pelo menos uma raiz **real**.
>
> Rotação não estica: essa raiz é 1 ou $-1$. O produto das três é o determinante, 1, e as complexas vêm em par, com produto 1.
>
> Então a real é 1: há uma direção que não se mexe. (Se as três são reais, há também um 1.) É o teorema de Euler, da bola que volta ao centro do campo.

**19.** $AB = BA$, e $A$ tem todos os autovalores diferentes. Mostre que os autovetores de $A$ também são de $B$.

> [!resposta] Ver a resolução
>
> $A(B\vec{v}) = BA\vec{v} = \lambda(B\vec{v})$: $B\vec{v}$ está no autoespaço de $\lambda$.
>
> Ele é uma reta, a de $\vec{v}$. Então $B\vec{v}$ é múltiplo de $\vec{v}$.
>
> Matrizes que comutam dividem direções. Na física quântica, é o que permite medir duas coisas ao mesmo tempo.

**20.** Ache uma matriz real $2 \times 2$, só com inteiros, que não é $I$ e cumpre $A^3 = I$.

> [!resposta] Ver a resolução
>
> Os autovalores são $\omega$ e $\omega^2$: soma $-1$ e produto 1.
>
> Basta traço $-1$ e determinante 1: $\begin{pmatrix} 0 & -1 \\ 1 & -1 \end{pmatrix}$.
>
> $A^2 = -A - I$ e $A^3 = -A^2 - A = I$. É um giro de $120°$ visto em uma malha de triângulos.

## Errou algum? Volte aqui

- **1, 2, 4, 7 e 12:** [Autovalores e autovetores, com desenho](/conceitos/autovalores-e-autovetores)
- **3, 6 e 11:** [Polinômio característico](/conceitos/polinomio-caracteristico)
- **10 e 14:** [Autoespaços e multiplicidade](/conceitos/autoespacos-e-multiplicidade)
- **5, 8 e 16:** [Propriedades dos autovalores](/conceitos/propriedades-dos-autovalores)
- **9, 17 e 20:** [Autovalores complexos](/conceitos/autovalores-complexos)
- **18 e 19:** [Subespaços invariantes](/conceitos/subespacos-invariantes)
- **13:** [Teorema de Cayley-Hamilton](/conceitos/teorema-de-cayley-hamilton)
- **15:** [Polinômio mínimo](/conceitos/polinomio-minimo)
