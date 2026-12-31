> [!analogia] O carimbo de borracha
>
> Desenhe um quadradinho em uma folha de borracha e puxe a folha com a matriz. O quadradinho vira um paralelogramo. O determinante é a **área nova**. Se deu 3, tudo triplicou. Se deu negativo, a folha também virou do avesso. Se deu zero, a borracha foi amassada em uma linha.

```figura
titulo: A área é o determinante
plano: -1 7 -0.6 4.6
altura: igual
controle: a -1 3 1 0.5
leitura: colunas (3, {a}) e (1, 2): determinante {6-a}
poligono verde: 0 0 3 a 4 a+2 1 2
seta ambar: 0 0 3 a
seta lilas: 0 0 1 2
```

## Fácil

**1.** Calcule $\begin{vmatrix} 5 & 2 \\ 3 & 4 \end{vmatrix}$.

> [!resposta] Ver a resolução
>
> $20 - 6 = 14$

**2.** Calcule $\begin{vmatrix} 2 & 7 & 1 \\ 0 & -3 & 5 \\ 0 & 0 & 4 \end{vmatrix}$ de cabeça.

> [!resposta] Ver a resolução
>
> Triangular: $2 \cdot (-3) \cdot 4 = -24$.

**3.** Uma matriz tem duas linhas iguais. Qual é o determinante?

> [!resposta] Ver a resolução
>
> Trocar as duas não muda a matriz, mas troca o sinal. Só o **zero** é igual ao próprio oposto.

**4.** Qual é a área do paralelogramo de $(3, 1)$ e $(1, 2)$?

> [!resposta] Ver a resolução
>
> $\begin{vmatrix} 3 & 1 \\ 1 & 2 \end{vmatrix} = 6 - 1 = 5$

**5.** $\det A = 4$. Quanto valem $\det A^{-1}$, $\det A^T$ e $\det A^2$?

> [!resposta] Ver a resolução
>
> $\frac{1}{4}$, $4$ e $16$.

## Médio

**6.** Calcule $\begin{vmatrix} 2 & 1 & 3 \\ 0 & -1 & 4 \\ 1 & 2 & 1 \end{vmatrix}$.

> [!resposta] Ver a resolução
>
> Pela primeira linha: $2(-1 - 8) - 1(0 - 4) + 3(0 + 1) = -18 + 4 + 3 = -11$

**7.** Calcule $\begin{vmatrix} 2 & 0 & 0 & 1 \\ 0 & 3 & 0 & 0 \\ 1 & 0 & 4 & 2 \\ 0 & 0 & 0 & 5 \end{vmatrix}$.

> [!resposta] Ver a resolução
>
> Abra pela última linha, que só tem o 5 (sinal $+$): $5\begin{vmatrix} 2 & 0 & 0 \\ 0 & 3 & 0 \\ 1 & 0 & 4 \end{vmatrix}$.
>
> $5 \cdot 24 = 120$

**8.** Resolva $3x + 2y = 7$ e $x - 4y = -7$ por Cramer.

> [!resposta] Ver a resolução
>
> $D = -12 - 2 = -14$.
>
> $D_x = \begin{vmatrix} 7 & 2 \\ -7 & -4 \end{vmatrix} = -14$ e $D_y = \begin{vmatrix} 3 & 7 \\ 1 & -7 \end{vmatrix} = -28$.
>
> $x = 1$ e $y = 2$

**9.** Calcule $\begin{vmatrix} 1 & 2 & 3 \\ 2 & 5 & 3 \\ 1 & 0 & 8 \end{vmatrix}$ escalonando.

> [!resposta] Ver a resolução
>
> $L_2 - 2L_1 = (0, 1, -3)$ e $L_3 - L_1 = (0, -2, 5)$.
>
> $L_3 + 2L_2 = (0, 0, -1)$.
>
> $1 \cdot 1 \cdot (-1) = -1$

**10.** Para que $x$ se anula $\begin{vmatrix} x & 2 \\ 8 & x \end{vmatrix}$?

> [!resposta] Ver a resolução
>
> $x^2 = 16$: $x = \pm 4$.

## Difícil

**11.** Que figura é $\begin{vmatrix} x & y & 1 \\ 1 & 2 & 1 \\ 4 & 3 & 1 \end{vmatrix} = 0$?

> [!resposta] Ver a resolução
>
> $x(2 - 3) - y(1 - 4) + (3 - 8) = -x + 3y - 5 = 0$.
>
> É a **reta** por $(1, 2)$ e $(4, 3)$: colocar um dos dois faz duas linhas iguais.

**12.** Um triângulo de área 6 passa por uma matriz de determinante $-3$. Que área tem depois?

> [!resposta] Ver a resolução
>
> As áreas são multiplicadas por $\lvert -3 \rvert$: **18**. O sinal diz só que ele virou do avesso.

**13.** Calcule $\begin{vmatrix} 1 & 2 & 4 \\ 1 & 3 & 9 \\ 1 & 5 & 25 \end{vmatrix}$ sem abrir.

> [!resposta] Ver a resolução
>
> É Vandermonde de 2, 3 e 5: $(3 - 2)(5 - 2)(5 - 3) = 6$.

**14.** Mostre que toda matriz antissimétrica ($A^T = -A$) de tamanho 3 tem determinante zero. E de tamanho 2?

> [!resposta] Ver a resolução
>
> $\det A = \det A^T = \det(-A) = (-1)^3\det A = -\det A$. Então é zero.
>
> No tamanho 2, $(-1)^2 = 1$ e nada obriga: $\begin{vmatrix} 0 & 1 \\ -1 & 0 \end{vmatrix} = 1$.

**15.** $A$ e $B$ são $3 \times 3$, com $\det A = 2$ e $\det B = -3$. Quanto é $\det(2A^{-1}B^T)$?

> [!resposta] Ver a resolução
>
> O 2 multiplica as três linhas: $2^3 = 8$.
>
> $8 \cdot \frac{1}{2} \cdot (-3) = -12$

## Muito difícil

**16.** Uma matriz $n \times n$ tem $a$ na diagonal e $b$ no resto. Ache o determinante. Teste com $a = 5$, $b = 2$, $n = 3$.

> [!resposta] Ver a resolução
>
> Some todas as linhas na primeira: ela vira toda $a + (n - 1)b$. Ponha em evidência: sobra uma linha de 1.
>
> Tire $b$ vezes ela das outras: ficam com $a - b$ na diagonal e zero no resto.
>
> $(a - b)^{n-1}\big(a + (n - 1)b\big)$. No teste: $3^2 \cdot 9 = 81$.

**17.** $D_n$ é o determinante com 2 na diagonal e $-1$ logo ao lado dela, dos dois lados. Ache $D_n$.

> [!resposta] Ver a resolução
>
> Abra pela primeira linha: $D_n = 2D_{n-1} - D_{n-2}$.
>
> $D_1 = 2$ e $D_2 = 3$. Então $D_3 = 4$, $D_4 = 5$…
>
> $D_n = n + 1$. Essa matriz descreve molas em fila e barras quentes.

**18.** $A$ só tem números inteiros. Quando $A^{-1}$ também só tem inteiros?

> [!resposta] Ver a resolução
>
> Se as duas são inteiras, os determinantes são inteiros com produto 1: $\det A = \pm 1$.
>
> Ao contrário: $A^{-1}$ é a matriz dos cofatores (inteiros) dividida pelo determinante. Com $\pm 1$, continua inteira.
>
> Só com $\det A = \pm 1$.

**19.** Qual é o maior determinante de uma $3 \times 3$ só com $1$ e $-1$?

> [!resposta] Ver a resolução
>
> As linhas têm tamanho $\sqrt{3}$, e o volume não passa de $(\sqrt{3})^3 \approx 5,2$.
>
> Somando a primeira linha às outras, elas ficam só com 0 e $\pm 2$: o determinante é múltiplo de **4**.
>
> O maior é 4, como em $\begin{vmatrix} 1 & 1 & 1 \\ 1 & -1 & 1 \\ 1 & 1 & -1 \end{vmatrix}$.

**20.** 204, 527 e 255 são múltiplos de 17. Sem calcular, mostre que $\begin{vmatrix} 2 & 0 & 4 \\ 5 & 2 & 7 \\ 2 & 5 & 5 \end{vmatrix}$ também é.

> [!resposta] Ver a resolução
>
> Some à última coluna 100 vezes a primeira e 10 vezes a segunda: o determinante não muda.
>
> A última coluna vira 204, 527 e 255: ponha 17 em evidência.
>
> O que sobra é inteiro. De fato, dá $34 = 2 \cdot 17$.

## Errou algum? Volte aqui

- **4 e 12:** [O que o determinante mede](/conceitos/o-que-o-determinante-mede)
- **1, 6 e 10:** [Calcular determinantes 2×2 e 3×3](/conceitos/calcular-determinantes)
- **7, 17 e 18:** [Cofatores e teorema de Laplace](/conceitos/cofatores-e-teorema-de-laplace)
- **3, 5, 11, 14, 15, 19 e 20:** [Propriedades dos determinantes](/conceitos/propriedades-dos-determinantes)
- **2, 9 e 16:** [Determinante por escalonamento](/conceitos/determinante-por-escalonamento)
- **8:** [Regra de Cramer](/conceitos/regra-de-cramer)
- **13:** [Determinante de Vandermonde](/conceitos/determinante-de-vandermonde)
