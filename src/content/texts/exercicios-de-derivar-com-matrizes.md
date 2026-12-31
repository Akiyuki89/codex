> [!analogia] De quem é a culpa
>
> O bolo saiu ruim. Você volta passo a passo: foi o forno? O tempo? O fermento? Cada etapa recebe a sua **parte da culpa** da etapa seguinte e passa adiante. A retropropagação é essa conversa, com números. No fim, cada ingrediente sabe quanto mudar.

## Fácil

**1.** Qual é o gradiente de $3x - y + 4z$?

> [!resposta] Ver a resolução
>
> $(3, -1, 4)$, em todo ponto.

**2.** E o de $x^2 + y^2 + z^2$?

> [!resposta] Ver a resolução
>
> $(2x, 2y, 2z) = 2\vec{x}$

**3.** $f$ vai de $\mathbb{R}^3$ a $\mathbb{R}^2$. De que tamanho é a jacobiana?

> [!resposta] Ver a resolução
>
> 2 saídas por 3 entradas: $2 \times 3$.

**4.** Qual é a jacobiana de $f(\vec{x}) = A\vec{x}$?

> [!resposta] Ver a resolução
>
> A própria $A$. É a versão de “a derivada de $ax$ é $a$”.

**5.** Qual é o gradiente de $\vec{a} \cdot \vec{x}$?

> [!resposta] Ver a resolução
>
> $\vec{a}$

## Médio

**6.** Ache o gradiente de $\vec{x}^{\,T}A\vec{x}$ em $(1, 1)$, com $A = \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $(A + A^T)\vec{x} = \begin{pmatrix} 2 & 2 \\ 2 & 6 \end{pmatrix}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = (4, 8)$.
>
> Confira: $x^2 + 2xy + 3y^2$ tem gradiente $(2x + 2y,\ 2x + 6y)$.

**7.** Ache a jacobiana de $f(x, y) = (x^2y,\ x + y)$ em $(1, 2)$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 2xy & x^2 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 4 & 1 \\ 1 & 1 \end{pmatrix}$

**8.** Depois de $f$ vem $g$, com jacobiana $\begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix}$. Qual é a jacobiana de $g(f(\vec{x}))$?

> [!resposta] Ver a resolução
>
> A de fora à esquerda: $\begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix}\begin{pmatrix} 4 & 1 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 4 & 1 \\ 9 & 3 \end{pmatrix}$

**9.** Ache o gradiente de $\lVert A\vec{x} - \vec{b} \rVert^2$ na origem, com $A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}$ e $\vec{b} = (2, 3)$.

> [!resposta] Ver a resolução
>
> $2A^T(A\vec{x} - \vec{b})$, que na origem é $-2A^T\vec{b}$.
>
> $A^T\vec{b} = (5, 3)$: gradiente $(-10, -6)$.

**10.** Ache a hessiana de $x^2 + 3xy + 2y^2$. O que ela diz?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 2 & 3 \\ 3 & 4 \end{pmatrix}$, com determinante $-1$.
>
> Um autovalor de cada sinal: **sela**.

## Difícil

**11.** Ache a derivada de $\operatorname{tr}(AX)$ em relação a $X$.

> [!resposta] Ver a resolução
>
> $\operatorname{tr}(AX) = \sum a_{ij}x_{ji}$. A derivada em $x_{ji}$ é $a_{ij}$.
>
> Em matriz: $A^T$.

**12.** $\vec{y} = W\vec{x}$ e $L = \frac{1}{2}\lVert \vec{y} - \vec{t} \rVert^2$. Ache $\dfrac{\partial L}{\partial W}$ com $W = I$, $\vec{x} = (1, 2)$ e $\vec{t} = \vec{0}$.

> [!resposta] Ver a resolução
>
> Erro na saída: $\vec{y} - \vec{t} = (1, 2)$.
>
> $(\vec{y} - \vec{t})\vec{x}^{\,T} = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$: erro de quem recebe vezes sinal de quem manda.

**13.** $L = \big(\sigma(wx) - 1\big)^2$, com $\sigma' = \sigma(1 - \sigma)$. Ache $\dfrac{dL}{dw}$ em $w = 0$, $x = 2$.

> [!resposta] Ver a resolução
>
> $\sigma(0) = \frac{1}{2}$. De fora para dentro: $2\left(\frac{1}{2} - 1\right) = -1$; $\ \sigma' = \frac{1}{4}$; $\ x = 2$.
>
> $-1 \cdot \frac{1}{4} \cdot 2 = -\frac{1}{2}$. Aumentar $w$ diminui o erro.

**14.** Ache o mínimo de $\lVert A\vec{x} - \vec{b} \rVert^2 + \lambda\lVert \vec{x} \rVert^2$.

> [!resposta] Ver a resolução
>
> Gradiente: $2A^T(A\vec{x} - \vec{b}) + 2\lambda\vec{x} = \vec{0}$.
>
> $(A^TA + \lambda I)\vec{x} = A^T\vec{b}$. Com $\lambda > 0$, tem sempre uma só solução.

**15.** Mostre que, onde o gradiente do quociente de Rayleigh é zero, há um autovetor ($A$ simétrica).

> [!resposta] Ver a resolução
>
> $R = \frac{\vec{x}^{\,T}A\vec{x}}{\vec{x}^{\,T}\vec{x}}$. Pela regra do quociente: $\nabla R = \frac{2}{\vec{x}^{\,T}\vec{x}}(A\vec{x} - R\,\vec{x})$.
>
> Zero: $A\vec{x} = R\,\vec{x}$. É autovetor, e o autovalor é o próprio $R$.

## Muito difícil

**16.** Mostre que a derivada de $\ln \det X$ é $(X^{-1})^T$. Confira em $2 \times 2$.

> [!resposta] Ver a resolução
>
> Abrindo pela linha $i$: $\det X = \sum_j x_{ij}C_{ij}$. A derivada em $x_{ij}$ é o cofator $C_{ij}$.
>
> Divida por $\det X$: é a casa $(j, i)$ da inversa.
>
> Em $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$: a derivada em $a$ é $\frac{d}{ad - bc}$, e em $b$, $\frac{-c}{ad - bc}$. Confere.

**17.** Uma rede tem 10 camadas de $1000 \times 1000$ e uma saída só. Compare multiplicar as jacobianas da entrada para a saída e da saída para a entrada.

> [!resposta] Ver a resolução
>
> Da entrada para a saída: matriz vezes matriz, $10^9$ contas em cada passo.
>
> Da saída: começa com uma linha $1 \times 1000$. Linha vezes matriz: $10^6$.
>
> **Mil vezes** mais barato. A regra é a mesma; só mudou onde pôr os parênteses. É o que tornou possível treinar redes grandes.

**18.** As notas $\vec{z}$ viram probabilidades $p_i = \dfrac{e^{z_i}}{\sum e^{z_j}}$, e o erro é $L = -\ln p_c$, com $c$ a classe certa. Ache o gradiente em $\vec{z}$.

> [!resposta] Ver a resolução
>
> $L = -z_c + \ln \sum e^{z_j}$.
>
> $\frac{\partial L}{\partial z_i} = p_i - [i = c]$.
>
> “O que eu disse menos a verdade.” Tanta conta termina em uma **subtração**.

**19.** Ache a derivada de $X^{-1}$ quando $X$ muda um pouquinho, $dX$.

> [!resposta] Ver a resolução
>
> $XX^{-1} = I$. Derive: $dX\,X^{-1} + X\,d(X^{-1}) = 0$.
>
> $d(X^{-1}) = -X^{-1}\,dX\,X^{-1}$.
>
> Com números, é $-\frac{dx}{x^2}$. Com matrizes, o $X^{-1}$ fica um de cada lado, porque a ordem importa.

**20.** Dada a matriz de covariâncias $S$ dos dados, ache a $P$ que maximiza $\ln \det P - \operatorname{tr}(PS)$.

> [!resposta] Ver a resolução
>
> Derivadas dos exercícios 16 e 11 (tudo simétrico): $P^{-1} - S = 0$.
>
> $P = S^{-1}$.
>
> É a conta de máxima verossimilhança da normal com várias variáveis: a melhor covariância é a dos próprios dados.

## Errou algum? Volte aqui

- **1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 14, 15, 16, 19 e 20:** [Derivadas com vetores e matrizes](/conceitos/derivadas-com-vetores-e-matrizes)
- **8, 12, 13, 17 e 18:** [Regra da cadeia com matrizes](/conceitos/regra-da-cadeia-com-matrizes)
