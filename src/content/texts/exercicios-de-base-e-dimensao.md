> [!analogia] O kit de temperos
>
> Uma base é o **menor** kit de temperos que faz todos os pratos. Se dá para tirar um frasco e continuar fazendo tudo, ele sobrava: o kit era dependente. Se falta um sabor, o kit não gera. Kits diferentes servem, mas todos têm o mesmo número de frascos. Esse número é a dimensão.

## Fácil

**1.** $(1, 3)$ e $(2, 6)$ são independentes?

> [!resposta] Ver a resolução
>
> O segundo é o dobro do primeiro: **dependentes**.

**2.** E $(1, 0)$ e $(1, 1)$?

> [!resposta] Ver a resolução
>
> Nenhum é múltiplo do outro: **independentes**.

**3.** Qual é a dimensão de $P_3$, os polinômios de grau até 3?

> [!resposta] Ver a resolução
>
> Base $1, x, x^2, x^3$: dimensão **4**. Conte o 1!

**4.** Três vetores do plano podem ser independentes?

> [!resposta] Ver a resolução
>
> **Não.** A dimensão é 2: o terceiro é sempre mistura dos outros (ou eles já eram dependentes).

**5.** Ache as coordenadas de $(5, 3)$ na base $(1, 0)$, $(1, 1)$.

> [!resposta] Ver a resolução
>
> A segunda casa diz $b = 3$. Então $a = 2$: $(2, 3)$.

## Médio

**6.** $(1, 1, 0)$, $(0, 1, 1)$ e $(1, 0, 1)$ formam base do espaço?

> [!resposta] Ver a resolução
>
> $\begin{vmatrix} 1 & 1 & 0 \\ 0 & 1 & 1 \\ 1 & 0 & 1 \end{vmatrix} = 1 + 1 = 2 \ne 0$. **Sim.**

**7.** Ache uma base do plano $x - 2y + z = 0$.

> [!resposta] Ver a resolução
>
> $x = 2y - z$, com $y$ e $z$ livres.
>
> $(2, 1, 0)$ e $(-1, 0, 1)$. Dimensão 2.

**8.** Qual é a dimensão das matrizes simétricas $3 \times 3$?

> [!resposta] Ver a resolução
>
> Três na diagonal e três acima dela: **6**.

**9.** Escreva a matriz da base $B = \{(2, 1), (1, 1)\}$ e ache as coordenadas de $(5, 3)$ nela.

> [!resposta] Ver a resolução
>
> $P = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$, com $P^{-1} = \begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}$.
>
> $P^{-1}(5, 3) = (2, 1)$. Confira: $2(2, 1) + (1, 1) = (5, 3)$.

**10.** Para que $k$ os vetores $(1, k)$ e $(k, 9)$ formam base do plano?

> [!resposta] Ver a resolução
>
> $9 - k^2 \ne 0$: todo $k$ diferente de 3 e de $-3$.

## Difícil

**11.** Ache a matriz que traduz da base $B = \{(1, 0), (1, 1)\}$ para $C = \{(2, 1), (1, 1)\}$.

> [!resposta] Ver a resolução
>
> Primeiro para a comum, depois para $C$: $\begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ -1 & 1 \end{pmatrix}$.
>
> Confira: $(1, 0) = 1(2, 1) - 1(1, 1)$.

**12.** Complete $(1, 1, 1)$ e $(0, 1, 2)$ para formar uma base do espaço.

> [!resposta] Ver a resolução
>
> Já estão em escada nas duas primeiras casas. Falta um pivô na terceira: $(0, 0, 1)$.
>
> $\begin{vmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{vmatrix} = 1$. Há muitas outras respostas.

**13.** Ache as coordenadas de $x^2$ na base $1$, $x - 1$, $(x - 1)^2$.

> [!resposta] Ver a resolução
>
> $x^2 = \big((x - 1) + 1\big)^2 = (x - 1)^2 + 2(x - 1) + 1$.
>
> $(1, 2, 1)$: são os coeficientes de Taylor em 1.

**14.** $\vec{u}$, $\vec{v}$, $\vec{w}$ são independentes. E $\vec{u} + \vec{v}$, $\vec{v} + \vec{w}$, $\vec{w} + \vec{u}$? E $\vec{u} - \vec{v}$, $\vec{v} - \vec{w}$, $\vec{w} - \vec{u}$?

> [!resposta] Ver a resolução
>
> Os primeiros: $a + c = 0$, $a + b = 0$, $b + c = 0$ só tem a solução nula. **Independentes.**
>
> Os segundos somam zero: **dependentes**.

**15.** Tire uma base do gerado por $(1, 2, 0)$, $(2, 4, 0)$, $(0, 1, 1)$, $(1, 3, 1)$.

> [!resposta] Ver a resolução
>
> O segundo é o dobro do primeiro. O quarto é o primeiro mais o terceiro.
>
> Base: $(1, 2, 0)$ e $(0, 1, 1)$. Dimensão 2: um plano.

## Muito difícil

**16.** $e^x$, $e^{2x}$ e $e^{3x}$ são independentes? E $1$, $\operatorname{sen}^2 x$ e $\cos^2 x$?

> [!resposta] Ver a resolução
>
> $ae^x + be^{2x} + ce^{3x} = 0$ para todo $x$: divida por $e^{3x}$ e leve $x \to \infty$: $c = 0$. Repita: $b = 0$ e $a = 0$. **Independentes.**
>
> Os outros: $\operatorname{sen}^2 x + \cos^2 x - 1 = 0$. **Dependentes.**

**17.** Quadrados mágicos $3 \times 3$ (linhas, colunas e diagonais com a mesma soma) formam um espaço. De que dimensão?

> [!resposta] Ver a resolução
>
> Somar dois dá outro mágico: é espaço. O centro $e$ é um terço da soma.
>
> Escolha $e$ e os dois cantos de cima, $a$ e $c$. Tudo o mais sai: cantos opostos $2e - a$ e $2e - c$, meio de cima $3e - a - c$, e assim por diante.
>
> Três escolhas livres: dimensão **3**.

**18.** Por que o espaço de **todos** os polinômios não tem base finita?

> [!resposta] Ver a resolução
>
> Suponha uma base finita e seja $n$ o maior grau nela.
>
> Misturas nunca passam do grau $n$.
>
> Então $x^{n+1}$ ficaria de fora. Contradição: a dimensão é infinita.

**19.** $U$ e $W$ são subespaços de $\mathbb{R}^7$, com dimensões 5 e 4. Entre que valores está a dimensão da interseção?

> [!resposta] Ver a resolução
>
> $\dim(U \cap W) = 5 + 4 - \dim(U + W)$.
>
> $U + W$ tem dimensão entre 5 e 7.
>
> A interseção vai de **2** a **4**.

**20.** As sequências com $a_{n+2} = a_{n+1} + a_n$ formam um espaço. Ache a dimensão, uma base de potências, e escreva Fibonacci nela.

> [!resposta] Ver a resolução
>
> Os dois primeiros números decidem o resto: dimensão **2**.
>
> Potências $r^n$ servem se $r^2 = r + 1$: $\varphi = \frac{1 + \sqrt{5}}{2}$ e $\psi = \frac{1 - \sqrt{5}}{2}$.
>
> $F_0 = 0$ e $F_1 = 1$: $F_n = \frac{\varphi^n - \psi^n}{\sqrt{5}}$. Uma fórmula com raiz de 5 que só dá inteiros.

## Errou algum? Volte aqui

- **1, 4, 14 e 16:** [Dependência linear: vetores que sobram](/conceitos/dependencia-linear)
- **2 e 6:** [Como testar a independência linear](/conceitos/como-testar-independencia-linear)
- **7, 10, 15 e 20:** [Base de um espaço vetorial](/conceitos/base-de-um-espaco-vetorial)
- **3, 8, 17, 18 e 19:** [Dimensão](/conceitos/dimensao-de-um-espaco-vetorial)
- **5 e 13:** [Coordenadas em uma base](/conceitos/coordenadas-em-uma-base)
- **9 e 11:** [Mudança de base](/conceitos/mudanca-de-base)
- **12:** [Completar e extrair uma base](/conceitos/completar-uma-base)
