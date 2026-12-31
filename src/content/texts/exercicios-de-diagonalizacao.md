> [!analogia] A fechadura de segredo
>
> Mexer com uma matriz cheia é como abrir um cofre girando tudo junto. Diagonalizar é achar o ângulo em que cada disco gira **sozinho**. Aí cada número segue a própria vida: elevar a 100 é elevar cada um a 100. O trabalho é entrar na base certa, fazer o fácil e voltar.

## Fácil

**1.** $\begin{pmatrix} 2 & 5 \\ 0 & 3 \end{pmatrix}$ é diagonalizável?

> [!resposta] Ver a resolução
>
> Autovalores 2 e 3, diferentes: **sim**.

**2.** E $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Só o autovalor 2, com um autovetor, $(1, 0)$. **Não**: falta outro para formar base.

**3.** $A = PDP^{-1}$, com autovalores 4 e 1. Quem é $D$?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 4 & 0 \\ 0 & 1 \end{pmatrix}$, na mesma ordem em que os autovetores estão em $P$.

**4.** Calcule $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}^4$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 16 & 0 \\ 0 & 81 \end{pmatrix}$

**5.** $\begin{pmatrix} 1 & 7 \\ 7 & -5 \end{pmatrix}$ é diagonalizável? Responda sem contas.

> [!resposta] Ver a resolução
>
> É **simétrica**: sempre é, e com autovetores perpendiculares.

## Médio

**6.** Diagonalize $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Autovalores 5, com $(1, 1)$, e 2, com $(1, -2)$.
>
> $P = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}$ e $D = \begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}$

**7.** Com ela, ache $A^n(1, 0)$.

> [!resposta] Ver a resolução
>
> $(1, 0) = \frac{2}{3}(1, 1) + \frac{1}{3}(1, -2)$.
>
> $A^n(1, 0) = \frac{2 \cdot 5^n}{3}(1, 1) + \frac{2^n}{3}(1, -2)$.
>
> Confira com $n = 1$: $\left(\frac{12}{3}, \frac{6}{3}\right) = (4, 2)$.

**8.** Escreva $\begin{pmatrix} 2 & 2 \\ 2 & 5 \end{pmatrix}$ com autovetores ortonormais.

> [!resposta] Ver a resolução
>
> Traço 7 e determinante 6: autovalores 6 e 1.
>
> $\frac{(1, 2)}{\sqrt{5}}$ e $\frac{(-2, 1)}{\sqrt{5}}$. Perpendiculares, como o teorema promete.

**9.** Calcule $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}^5$.

> [!resposta] Ver a resolução
>
> É $2I + N$, com $N^2 = 0$: no binômio sobram dois termos.
>
> $2^5I + 5 \cdot 2^4N = \begin{pmatrix} 32 & 80 \\ 0 & 32 \end{pmatrix}$

**10.** $\begin{pmatrix} 2 & i \\ -i & 2 \end{pmatrix}$ é hermitiana? Ache os autovalores.

> [!resposta] Ver a resolução
>
> A conjugada da transposta é ela mesma: **sim**.
>
> Traço 4, determinante $4 - (i)(-i) = 4 - 1 = 3$.
>
> $3$ e $1$: reais, embora a matriz seja complexa.

## Difícil

**11.** Calcule $e^A$ para $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $A^2 = 0$: a série para logo.
>
> $I + A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$

**12.** Calcule $e^{tA}$ para $A = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $A^2 = -I$, $A^3 = -A$, $A^4 = I$: a série se parte em cosseno e seno.
>
> $\cos t\, I + \operatorname{sen} t\, A = \begin{pmatrix} \cos t & -\operatorname{sen} t \\ \operatorname{sen} t & \cos t \end{pmatrix}$
>
> Girar sem parar: é a versão matricial de $e^{it}$.

**13.** Resolva $x' = 4x + y$, $\ y' = 2x + 3y$, com $x(0) = 3$ e $y(0) = 0$.

> [!resposta] Ver a resolução
>
> É a matriz do exercício 6. $(3, 0) = 2(1, 1) + 1(1, -2)$.
>
> $x = 2e^{5t} + e^{2t}$ e $y = 2e^{5t} - 2e^{2t}$.
>
> Com o tempo, tudo segue a direção $(1, 1)$.

**14.** Para que $k$ são diagonalizáveis $\begin{pmatrix} 1 & k \\ 0 & 1 \end{pmatrix}$ e $\begin{pmatrix} 1 & k \\ 0 & 2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> A primeira: só com $k = 0$.
>
> A segunda: **sempre**, porque 1 e 2 são diferentes.

**15.** Ache uma matriz $B$ com $B^2 = \begin{pmatrix} 5 & 4 \\ 4 & 5 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Autovalores 9, em $(1, 1)$, e 1, em $(1, -1)$. Tire a raiz de cada um: 3 e 1.
>
> $B = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$. Trocando os sinais das raízes, há outras três.

## Muito difícil

**16.** $\lambda = 2$ é o único autovalor de $A$, que é $5 \times 5$. Os postos de $A - 2I$, $(A - 2I)^2$ e $(A - 2I)^3$ são 3, 1 e 0. Ache os blocos de Jordan.

> [!resposta] Ver a resolução
>
> Nulidades: 2, 4 e 5.
>
> A primeira diz: **2** blocos. O salto de 2 para 4: os dois têm tamanho pelo menos 2. O salto de 4 para 5: só um chega a 3.
>
> Blocos de tamanhos **3 e 2**.

**17.** Mostre que $\det(e^A) = e^{\operatorname{tr}(A)}$ quando $A$ é diagonalizável. O que diz sobre $\vec{x}\,' = A\vec{x}$ com traço zero?

> [!resposta] Ver a resolução
>
> $e^A = Pe^DP^{-1}$, e o determinante é $e^{\lambda_1}e^{\lambda_2}\cdots = e^{\lambda_1 + \lambda_2 + \cdots}$.
>
> Com traço zero, $\det(e^{tA}) = 1$: a nuvem de pontos muda de forma, mas **não de volume**, como um fluido que não se comprime.

**18.** $e^{A+B} = e^Ae^B$ vale sempre? Teste $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ e $B = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $e^Ae^B = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$.
>
> $A + B$ tem autovalores $\pm 1$: $e^{A+B} = \begin{pmatrix} \cosh 1 & \operatorname{senh} 1 \\ \operatorname{senh} 1 & \cosh 1 \end{pmatrix} \approx \begin{pmatrix} 1,54 & 1,18 \\ 1,18 & 1,54 \end{pmatrix}$.
>
> **Não.** Só quando $AB = BA$. A ordem das ações deixa marca.

**19.** Prove que autovetores de uma simétrica, com autovalores diferentes, são perpendiculares.

> [!resposta] Ver a resolução
>
> $A\vec{u} = \lambda\vec{u}$ e $A\vec{v} = \mu\vec{v}$.
>
> $\lambda(\vec{u} \cdot \vec{v}) = A\vec{u} \cdot \vec{v} = \vec{u} \cdot A\vec{v} = \mu(\vec{u} \cdot \vec{v})$. O $A$ pulou de lado porque é simétrica.
>
> $(\lambda - \mu)(\vec{u} \cdot \vec{v}) = 0$, com $\lambda \ne \mu$: o produto é zero.

**20.** Escreva a matriz do exercício 8 como soma de projeções e use para achar $A^n$.

> [!resposta] Ver a resolução
>
> $P_1 = \frac{1}{5}\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$ e $P_2 = \frac{1}{5}\begin{pmatrix} 4 & -2 \\ -2 & 1 \end{pmatrix}$. $A = 6P_1 + P_2$.
>
> $P_1P_2 = 0$ e $P_i^2 = P_i$: tudo que se cruza some. $A^n = 6^nP_1 + P_2$.
>
> Vale para qualquer função: $\sqrt{A} = \sqrt{6}P_1 + P_2$. Uma simétrica é uma lista de **sombras** com pesos.

## Errou algum? Volte aqui

- **1, 2 e 14:** [Quando dá para diagonalizar](/conceitos/quando-da-para-diagonalizar)
- **3 e 6:** [Diagonalizar uma matriz, passo a passo](/conceitos/diagonalizar-uma-matriz)
- **4, 7 e 15:** [Potências de matrizes](/conceitos/potencias-de-matrizes)
- **5, 8, 19 e 20:** [Matrizes simétricas e o teorema espectral](/conceitos/teorema-espectral)
- **10:** [Matrizes hermitianas e unitárias](/conceitos/matrizes-hermitianas-e-unitarias)
- **9 e 16:** [Forma de Jordan](/conceitos/forma-de-jordan)
- **11, 12, 13, 17 e 18:** [Exponencial de uma matriz](/conceitos/exponencial-de-uma-matriz)
