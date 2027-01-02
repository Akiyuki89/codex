> [!analogia] De quem é a culpa
>
> O bolo saiu ruim. Você volta passo a passo: foi o forno? O tempo? O fermento? Cada etapa recebe a sua **parte da culpa** da etapa seguinte e passa adiante. A retropropagação é essa conversa, com números. No fim, cada ingrediente sabe quanto mudar.

## Um exercício feito do começo ao fim

Um gradiente que não está na lista: **ache o gradiente de $f(\vec{x}) = \vec{x}^{\,T}A\vec{x}$ com $A = \begin{pmatrix} 2 & 1 \\ 1 & 4 \end{pmatrix}$, no ponto $(1, 2)$.**

```conta
Abrir com letras e depois confirmar com a fórmula
f = 2x^2 + 2xy + 4y^2 | abra a forma: a diagonal dá os quadrados, e os dois 1 se juntam em $2xy$
\frac{\partial f}{\partial x} = 4x + 2y | derive em $x$, com $y$ parado
\frac{\partial f}{\partial y} = 2x + 8y | derive em $y$, com $x$ parado
\nabla f = \begin{pmatrix} 4 & 2 \\ 2 & 8 \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} = 2A\vec{x} | as duas linhas juntas: é a fórmula para matriz simétrica
\nabla f(1, 2) = (4 + 4,\ 2 + 16) = (8, 18) | troque o ponto
f(1,01;\ 2) - f(1, 2) \approx 0,08 | prova real: mexer $0,01$ em $x$ muda $f$ em cerca de $8 \cdot 0,01$
```

## Fácil

**1.** Qual é o gradiente de $3x - y + 4z$?

> [!resposta] Ver a resolução
>
> O gradiente junta as derivadas em cada letra.
>
> Em $x$, com as outras paradas: $3$. Em $y$: $-1$. Em $z$: $4$.
>
> $(3, -1, 4)$, o mesmo em todo ponto, porque a função é uma rampa.

**2.** E o de $x^2 + y^2 + z^2$?

> [!resposta] Ver a resolução
>
> Em cada letra, só um termo muda: a derivada de $x^2$ é $2x$, e as outras parcelas ficam paradas.
>
> Juntando: $(2x, 2y, 2z) = 2\vec{x}$. Ele aponta para longe da origem, que é para onde a soma mais cresce.

**3.** $f$ vai de $\mathbb{R}^3$ a $\mathbb{R}^2$. De que tamanho é a jacobiana?

> [!resposta] Ver a resolução
>
> Cada linha da jacobiana é uma saída, e cada coluna é uma entrada.
>
> São 2 saídas e 3 entradas: $2 \times 3$. Serve para multiplicar uma mudança de 3 casas e dar uma de 2.

**4.** Qual é a jacobiana de $f(\vec{x}) = A\vec{x}$?

> [!resposta] Ver a resolução
>
> A saída $i$ é $f_i = a_{i1}x_1 + a_{i2}x_2 + \cdots$. A derivada em $x_j$ é o número que o multiplica, $a_{ij}$.
>
> A casa $(i, j)$ da jacobiana é $a_{ij}$: é a própria **$A$**. É a versão de “a derivada de $ax$ é $a$”.

**5.** Qual é o gradiente de $\vec{a} \cdot \vec{x}$?

> [!resposta] Ver a resolução
>
> Abra: $\vec{a} \cdot \vec{x} = a_1x_1 + a_2x_2 + \cdots$. A derivada em $x_1$ é $a_1$, em $x_2$ é $a_2$, e assim por diante.
>
> Juntando em lista, dá **$\vec{a}$**. É o exercício 1 com letras.

## Médio

**6.** Ache o gradiente de $\vec{x}^{\,T}A\vec{x}$ em $(1, 1)$, com $A = \begin{pmatrix} 1 & 2 \\ 0 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Para matriz que não é simétrica, a fórmula é $(A + A^T)\vec{x}$.
>
> $A + A^T = \begin{pmatrix} 1+1 & 2+0 \\ 0+2 & 3+3 \end{pmatrix} = \begin{pmatrix} 2 & 2 \\ 2 & 6 \end{pmatrix}$.
>
> Em $(1, 1)$: $(2 + 2,\ 2 + 6) = (4, 8)$.
>
> **Confira abrindo:** $f = x^2 + 2xy + 3y^2$. As derivadas são $2x + 2y = 4$ e $2x + 6y = 8$.

**7.** Ache a jacobiana de $f(x, y) = (x^2y,\ x + y)$ em $(1, 2)$.

> [!resposta] Ver a resolução
>
> Linha 1, a saída $x^2y$: a derivada em $x$ é $2xy$, e em $y$ é $x^2$. Linha 2, a saída $x + y$: $1$ e $1$.
>
> $$
> \begin{pmatrix} 2xy & x^2 \\ 1 & 1 \end{pmatrix}
> $$
>
> Em $(1, 2)$: $2 \cdot 1 \cdot 2 = 4$ e $1^2 = 1$. Fica $\begin{pmatrix} 4 & 1 \\ 1 & 1 \end{pmatrix}$.

**8.** Depois de $f$ vem $g$, com jacobiana $\begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix}$. Qual é a jacobiana de $g(f(\vec{x}))$?

> [!resposta] Ver a resolução
>
> A regra da cadeia multiplica as jacobianas, com a de fora à **esquerda**, porque a entrada passa primeiro por $f$:
>
> $$
> \begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix}\begin{pmatrix} 4 & 1 \\ 1 & 1 \end{pmatrix}
> $$
>
> Linha 1: $4$ e $1$. Linha 2: $2 \cdot 4 + 1 = 9$ e $2 \cdot 1 + 1 = 3$.
>
> $$
> \begin{pmatrix} 4 & 1 \\ 9 & 3 \end{pmatrix}
> $$

**9.** Ache o gradiente de $\lVert A\vec{x} - \vec{b} \rVert^2$ na origem, com $A = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}$ e $\vec{b} = (2, 3)$.

> [!resposta] Ver a resolução
>
> **De onde vem a fórmula.** Abra o quadrado: $\vec{x}^{\,T}A^TA\vec{x} - 2\vec{b}^{\,T}A\vec{x} + \vec{b} \cdot \vec{b}$. O gradiente é $2A^TA\vec{x} - 2A^T\vec{b} = 2A^T(A\vec{x} - \vec{b})$.
>
> **Na origem**, $A\vec{0} = \vec{0}$, e sobra $-2A^T\vec{b}$.
>
> $$
> A^T\vec{b} = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 2 \\ 3 \end{pmatrix} = \begin{pmatrix} 5 \\ 3 \end{pmatrix}
> $$
>
> Gradiente: $(-10, -6)$.
>
> Prova real: $f = (x - 2)^2 + (x + y - 3)^2$. Em $x$: $-4 - 6 = -10$. Em $y$: $-6$.

**10.** Ache a hessiana de $x^2 + 3xy + 2y^2$. O que ela diz?

> [!resposta] Ver a resolução
>
> Derive duas vezes. Primeiras: $2x + 3y$ e $3x + 4y$.
>
> Segundas: em $x$ e $x$, $2$; em $x$ e $y$, $3$; em $y$ e $y$, $4$.
>
> $$
> H = \begin{pmatrix} 2 & 3 \\ 3 & 4 \end{pmatrix}
> $$
>
> Determinante: $8 - 9 = -1$. O produto dos autovalores é negativo: um de cada sinal. É uma **sela**.
>
> Confira: em $(1, 0)$ a função dá 1, e em $(3, -2)$ dá $9 - 18 + 8 = -1$.

## Difícil

**11.** Ache a derivada de $\operatorname{tr}(AX)$ em relação a $X$.

> [!resposta] Ver a resolução
>
> A casa $(i, i)$ de $AX$ é $\sum_j a_{ij}x_{ji}$. Some as diagonais: $\operatorname{tr}(AX) = \sum_{i,j} a_{ij}x_{ji}$.
>
> Cada $x_{ji}$ aparece uma vez, multiplicado por $a_{ij}$: essa é a derivada.
>
> Na casa $(j, i)$ fica $a_{ij}$, com os índices trocados: a matriz é **$A^T$**.
>
> Exemplo: $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$. A derivada em $x_{12}$ é $a_{21} = 3$, a casa $(1, 2)$ de $A^T$.

**12.** $\vec{y} = W\vec{x}$ e $L = \frac{1}{2}\lVert \vec{y} - \vec{t} \rVert^2$. Ache $\dfrac{\partial L}{\partial W}$ com $W = I$, $\vec{x} = (1, 2)$ e $\vec{t} = \vec{0}$.

> [!resposta] Ver a resolução
>
> Com $W = I$, $\vec{y} = \vec{x} = (1, 2)$. O erro na saída é $\vec{y} - \vec{t} = (1, 2)$.
>
> Mude $W_{ij}$: só a saída $y_i$ muda, e muda na razão $x_j$. Pela cadeia, $\frac{\partial L}{\partial W_{ij}} = (y_i - t_i)x_j$.
>
> Todas as casas juntas são coluna vezes linha:
>
> $$
> \begin{pmatrix} 1 \\ 2 \end{pmatrix}\begin{pmatrix} 1 & 2 \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}
> $$
>
> Erro de quem recebe vezes sinal de quem manda.

**13.** $L = \big(\sigma(wx) - 1\big)^2$, com $\sigma' = \sigma(1 - \sigma)$. Ache $\dfrac{dL}{dw}$ em $w = 0$, $x = 2$.

> [!resposta] Ver a resolução
>
> São três camadas: quadrado, $\sigma$ e $wx$. Calcule para a frente: $wx = 0$ e $\sigma(0) = \frac{1}{1 + 1} = \frac{1}{2}$.
>
> Agora derive de fora para dentro.
>
> Quadrado: $2(\sigma - 1) = 2 \cdot \left(-\frac{1}{2}\right) = -1$. Sigma: $\sigma(1 - \sigma) = \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{4}$. Dentro: a derivada de $wx$ em $w$ é $x = 2$.
>
> $$
> -1 \cdot \frac{1}{4} \cdot 2 = -\frac{1}{2}
> $$
>
> Negativa: aumentar $w$ diminui o erro.

**14.** Ache o mínimo de $\lVert A\vec{x} - \vec{b} \rVert^2 + \lambda\lVert \vec{x} \rVert^2$.

> [!resposta] Ver a resolução
>
> Some os gradientes das duas partes. A primeira dá $2A^T(A\vec{x} - \vec{b})$, e a segunda, $2\lambda\vec{x}$. Iguale a zero e divida por 2:
>
> $$
> A^TA\vec{x} - A^T\vec{b} + \lambda\vec{x} = \vec{0}
> $$
>
> Junte os termos em $\vec{x}$, com $\lambda\vec{x} = \lambda I\vec{x}$:
>
> $$
> (A^TA + \lambda I)\vec{x} = A^T\vec{b}
> $$
>
> **Sempre resolve?** $A^TA$ não tem autovalor negativo, e somar $\lambda > 0$ deixa todos positivos. Não há zero: tem sempre uma só solução.

**15.** Mostre que, onde o gradiente do quociente de Rayleigh é zero, há um autovetor ($A$ simétrica).

> [!resposta] Ver a resolução
>
> Seja $R = \frac{N}{D}$, com $N = \vec{x}^{\,T}A\vec{x}$ e $D = \vec{x}^{\,T}\vec{x}$. Os gradientes são $\nabla N = 2A\vec{x}$ e $\nabla D = 2\vec{x}$.
>
> Regra do quociente:
>
> $$
> \nabla R = \frac{D \cdot 2A\vec{x} - N \cdot 2\vec{x}}{D^2}
> $$
>
> Divida em cima e embaixo por $D$, e use $\frac{N}{D} = R$:
>
> $$
> \nabla R = \frac{2}{D}(A\vec{x} - R\,\vec{x})
> $$
>
> Zero só quando $A\vec{x} = R\,\vec{x}$. É **autovetor**, e o autovalor é o próprio $R$.

## Muito difícil

**16.** Mostre que a derivada de $\ln \det X$ é $(X^{-1})^T$. Confira em $2 \times 2$.

> [!resposta] Ver a resolução
>
> Abra o determinante pela linha $i$: $\det X = \sum_j x_{ij}C_{ij}$. Os cofatores $C_{ij}$ não usam a linha $i$, então a derivada em $x_{ij}$ é $C_{ij}$.
>
> A derivada do logaritmo é a derivada de dentro dividida pelo que está dentro: $\frac{C_{ij}}{\det X}$.
>
> E a inversa é a matriz dos cofatores **transposta** sobre o determinante: $\frac{C_{ij}}{\det X}$ é a casa $(j, i)$ dela. Logo a derivada é $(X^{-1})^T$.
>
> **Confira** com $\ln(ad - bc)$: em $a$, $\frac{d}{ad - bc}$. Em $b$, $\frac{-c}{ad - bc}$.
>
> A inversa é $\frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$, e a transposta tem $d$ e $-c$ na primeira linha. Bateu.

**17.** Uma rede tem 10 camadas de $1000 \times 1000$ e uma saída só. Compare multiplicar as jacobianas da entrada para a saída e da saída para a entrada.

> [!resposta] Ver a resolução
>
> A jacobiana total é o produto $J_{10}J_9 \cdots J_1$, com a saída à esquerda. Dá para pôr os parênteses onde quiser.
>
> **Da entrada:** $J_2J_1$ é matriz vezes matriz, $1000 \cdot 1000 \cdot 1000 = 10^9$ contas. Repita em cada passo.
>
> **Da saída:** o começo é uma linha, $1 \times 1000$. Linha vezes matriz custa $1 \cdot 1000 \cdot 1000 = 10^6$, e dá outra linha. Repita.
>
> $\frac{10^9}{10^6} = 1000$: **mil vezes** mais barato, com o mesmo resultado. É o que tornou possível treinar redes grandes.

**18.** As notas $\vec{z}$ viram probabilidades $p_i = \dfrac{e^{z_i}}{\sum e^{z_j}}$, e o erro é $L = -\ln p_c$, com $c$ a classe certa. Ache o gradiente em $\vec{z}$.

> [!resposta] Ver a resolução
>
> Abra o logaritmo do quociente: $\ln p_c = z_c - \ln \sum_j e^{z_j}$. Então
>
> $$
> L = -z_c + \ln \sum_j e^{z_j}
> $$
>
> Derive em $z_i$. O primeiro termo dá $-1$ se $i = c$, e 0 se não. O segundo dá $\frac{e^{z_i}}{\sum e^{z_j}} = p_i$.
>
> $$
> \frac{\partial L}{\partial z_i} = p_i - [i = c]
> $$
>
> Exemplo: probabilidades $(0,7;\ 0,2;\ 0,1)$ e classe certa 1. Gradiente: $(-0,3;\ 0,2;\ 0,1)$. Ele soma zero.
>
> “O que eu disse menos a verdade”: tanta conta termina em uma **subtração**.

**19.** Ache a derivada de $X^{-1}$ quando $X$ muda um pouquinho, $dX$.

> [!resposta] Ver a resolução
>
> Parta de $XX^{-1} = I$. O lado direito não muda, então a derivada é zero. Pela regra do produto, sem trocar a ordem:
>
> $$
> dX\,X^{-1} + X\,d(X^{-1}) = 0
> $$
>
> Passe o primeiro termo: $X\,d(X^{-1}) = -dX\,X^{-1}$. Multiplique à esquerda por $X^{-1}$:
>
> $$
> d(X^{-1}) = -X^{-1}\,dX\,X^{-1}
> $$
>
> Com números, é $-\frac{1}{x} \cdot dx \cdot \frac{1}{x} = -\frac{dx}{x^2}$, a derivada conhecida de $\frac{1}{x}$. Com matrizes, fica um $X^{-1}$ de cada lado, porque a ordem importa.

**20.** Dada a matriz de covariâncias $S$ dos dados, ache a $P$ que maximiza $\ln \det P - \operatorname{tr}(PS)$.

> [!resposta] Ver a resolução
>
> Derive cada termo em $P$.
>
> Exercício 16: a derivada de $\ln \det P$ é $(P^{-1})^T = P^{-1}$, porque $P$ é simétrica.
>
> Exercício 11: a de $\operatorname{tr}(PS) = \operatorname{tr}(SP)$ é $S^T = S$.
>
> Iguale a zero:
>
> $$
> P^{-1} - S = 0 \Rightarrow P = S^{-1}
> $$
>
> Confira com um número só: $\ln p - ps$ tem derivada $\frac{1}{p} - s$, que zera em $p = \frac{1}{s}$, e a segunda derivada, $-\frac{1}{p^2}$, é negativa: máximo.
>
> É a conta de máxima verossimilhança da normal com várias variáveis: a melhor covariância é a dos próprios dados.

## Errou algum? Volte aqui

- **1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 14, 15, 16, 19 e 20:** [Derivadas com vetores e matrizes](/conceitos/derivadas-com-vetores-e-matrizes)
- **8, 12, 13, 17 e 18:** [Regra da cadeia com matrizes](/conceitos/regra-da-cadeia-com-matrizes)
