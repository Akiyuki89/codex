> [!analogia] Tigela, sela ou calha
>
> Ponha uma bolinha no centro da superfície. Se ela fica, é uma **tigela** (positiva definida). Se cai para um lado, mas não para outro, é uma **sela** (indefinida). Se pode rolar em uma linha sem subir nem descer, é uma **calha** (semidefinida). Os sinais dos autovalores dizem qual é.

```figura
titulo: Mude o termo cruzado: tigela, calha, sela
plano: -3.4 3.4 -2.6 3.4
altura: igual
eixos: nenhum
controle: k 0 3 0 0.25
leitura: x² + {k}xy + y², autovalores {1+k/2} e {1-k/2}
superficie3 verde: u v (u^2+k*u*v+v^2)*0.35 -1.8 1.8 -1.8 1.8
```

## Fácil

**1.** Escreva a matriz de $3x^2 + 4xy + y^2$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 3 & 2 \\ 2 & 1 \end{pmatrix}$. O 4 se dividiu em 2 e 2.

**2.** Quanto vale a forma de $\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$ em $(1, -1)$?

> [!resposta] Ver a resolução
>
> $2x^2 + 2xy + 3y^2 = 2 - 2 + 3 = 3$

**3.** $\begin{pmatrix} 1 & 0 \\ 0 & -2 \end{pmatrix}$ é positiva definida?

> [!resposta] Ver a resolução
>
> Em $(0, 1)$ dá $-2$; em $(1, 0)$, 1. **Não**: é indefinida, uma sela.

**4.** E $\begin{pmatrix} 4 & 0 \\ 0 & 7 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> $4x^2 + 7y^2 > 0$ fora da origem: **sim**.

**5.** Ache a Cholesky de $\begin{pmatrix} 4 & 0 \\ 0 & 9 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $L = \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}$: a raiz de cada um.

## Médio

**6.** $\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$ é positiva definida? Teste sem autovalores.

> [!resposta] Ver a resolução
>
> Primeiro canto: $2 > 0$. Determinante: $5 > 0$. **Sim.**

**7.** Escreva $x^2 + 4xy + 7y^2$ como soma de quadrados.

> [!resposta] Ver a resolução
>
> $(x + 2y)^2 = x^2 + 4xy + 4y^2$. Faltam $3y^2$.
>
> $(x + 2y)^2 + 3y^2$: positiva definida.

**8.** Ache a Cholesky de $\begin{pmatrix} 4 & 2 \\ 2 & 10 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $l_{11} = 2$, $\ l_{21} = \frac{2}{2} = 1$, $\ l_{22} = \sqrt{10 - 1} = 3$.
>
> $L = \begin{pmatrix} 2 & 0 \\ 1 & 3 \end{pmatrix}$

**9.** $\begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}$ é positiva definida?

> [!resposta] Ver a resolução
>
> Cantos: $2$, $\ 4 - 1 = 3$ e o determinante, 4. Todos positivos: **sim**.

**10.** Ache os semieixos de $x^2 + xy + y^2 = 3$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 0,5 \\ 0,5 & 1 \end{pmatrix}$: autovalores $1,5$ e $0,5$.
>
> $1,5u^2 + 0,5v^2 = 3$: semieixos $\sqrt{2}$ e $\sqrt{6}$, nas diagonais.

## Difícil

**11.** Ache o maior e o menor valor de $3x^2 + 2xy + 3y^2$ no círculo $x^2 + y^2 = 1$.

> [!resposta] Ver a resolução
>
> São os autovalores de $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$: **4** e **2**.
>
> Acontecem nas direções $(1, 1)$ e $(1, -1)$.

**12.** Em um ponto crítico, a hessiana é $\begin{pmatrix} 2 & 3 \\ 3 & 2 \end{pmatrix}$. O que há ali?

> [!resposta] Ver a resolução
>
> Autovalores 5 e $-1$: **sela**.
>
> A diagonal positiva engana: na direção $(1, -1)$ a função desce.

**13.** Use a Cholesky do exercício 8 para resolver $A\vec{x} = (8, 22)$.

> [!resposta] Ver a resolução
>
> $L\vec{y} = \vec{b}$: $y_1 = 4$ e $4 + 3y_2 = 22$, então $y_2 = 6$.
>
> $L^T\vec{x} = \vec{y}$: $3x_2 = 6$ e $2x_1 + 2 = 4$.
>
> $\vec{x} = (1, 2)$

**14.** Mostre que $A^TA$ nunca dá valor negativo. Quando é positiva definida?

> [!resposta] Ver a resolução
>
> $\vec{x}^{\,T}A^TA\vec{x} = \lVert A\vec{x} \rVert^2 \ge 0$.
>
> Dá zero só se $A\vec{x} = \vec{0}$. Então é positiva definida quando as colunas de $A$ são **independentes**.

**15.** $x^2 + y^2 + z^2 - xy - yz - zx$ pode ser negativo?

> [!resposta] Ver a resolução
>
> Dobre e agrupe: $\frac{(x - y)^2 + (y - z)^2 + (z - x)^2}{2} \ge 0$. **Não.**
>
> É zero em toda a reta $x = y = z$: semidefinida, uma calha.

## Muito difícil

**16.** Para que $k$ a forma $x^2 + y^2 + z^2 + 2k(xy + yz + zx)$ é positiva definida?

> [!resposta] Ver a resolução
>
> A matriz é $(1 - k)I + kJ$. Autovalores: $1 + 2k$ em $(1, 1, 1)$ e $1 - k$, duas vezes.
>
> $-\frac{1}{2} < k < 1$.
>
> Por isso três variáveis não podem ter, todas entre si, correlação menor que $-\frac{1}{2}$.

**17.** Você tem dois sorteios independentes $z_1$ e $z_2$ de variância 1 e quer dois números com correlação $0,8$. Use Cholesky.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 0,8 \\ 0,8 & 1 \end{pmatrix} = LL^T$, com $L = \begin{pmatrix} 1 & 0 \\ 0,8 & 0,6 \end{pmatrix}$.
>
> $x = z_1$ e $y = 0,8z_1 + 0,6z_2$.
>
> Variância de $y$: $0,64 + 0,36 = 1$. Covariância: $0,8$. É assim que simuladores criam dados com relação entre si.

**18.** Sem achar autovalores, diga quantos são positivos e quantos negativos em $\begin{pmatrix} 1 & 2 & 0 \\ 2 & 1 & 2 \\ 0 & 2 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Os **pivôs** têm os mesmos sinais dos autovalores (lei da inércia).
>
> $1$; $\ 1 - 4 = -3$; $\ 1 + \frac{4}{3} = \frac{7}{3}$.
>
> Dois positivos e um negativo. Trocar de letras estica a figura, mas não transforma subida em descida.

**19.** Ache o maior valor de $\dfrac{x^2 + 4xy + 4y^2}{x^2 + 4y^2}$.

> [!resposta] Ver a resolução
>
> Troque $v = 2y$: $\frac{x^2 + 2xv + v^2}{x^2 + v^2}$, a forma de $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.
>
> Autovalores 2 e 0. O máximo é **2**, em $x = v = 2y$.
>
> Confira em $(2, 1)$: $\frac{4 + 8 + 4}{8} = 2$.

**20.** Mostre que a área de $\vec{x}^{\,T}A\vec{x} \le 1$ é $\frac{\pi}{\sqrt{\det A}}$. Use em $\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Nos eixos certos: $\lambda_1u^2 + \lambda_2v^2 \le 1$, com semieixos $\frac{1}{\sqrt{\lambda_1}}$ e $\frac{1}{\sqrt{\lambda_2}}$.
>
> Área: $\frac{\pi}{\sqrt{\lambda_1\lambda_2}} = \frac{\pi}{\sqrt{\det A}}$.
>
> $\frac{\pi}{\sqrt{5}} \approx 1,40$, sem achar nenhum autovalor.

## Errou algum? Volte aqui

- **1, 2, 7, 11 e 19:** [Formas quadráticas](/conceitos/formas-quadraticas)
- **3, 4, 6, 9, 12, 14, 15, 16 e 18:** [Matrizes positivas definidas](/conceitos/matrizes-positivas-definidas)
- **10 e 20:** [Cônicas e quádricas com autovalores](/conceitos/conicas-com-autovalores)
- **5, 8, 13 e 17:** [Decomposição de Cholesky](/conceitos/decomposicao-de-cholesky)
