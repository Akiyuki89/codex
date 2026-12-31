> [!analogia] O gosto parecido
>
> Dois amigos dão notas a cem filmes. Cada lista é uma seta em **cem dimensões**, que ninguém desenha. Mesmo assim dá para medir o ângulo entre elas: pequeno, gostos parecidos; reto, um gosto não diz nada do outro. As contas são as mesmas do plano, só mais compridas.

## Fácil

**1.** Calcule $\langle (1, 2, 3, 1), (2, 0, 1, -1) \rangle$.

> [!resposta] Ver a resolução
>
> $2 + 0 + 3 - 1 = 4$

**2.** Qual é o tamanho de $(2, 1, 2, 4)$?

> [!resposta] Ver a resolução
>
> $\sqrt{4 + 1 + 4 + 16} = 5$

**3.** Ache as normas 1, 2 e infinito de $(3, -4, 0)$.

> [!resposta] Ver a resolução
>
> Soma dos módulos: 7. Raiz dos quadrados: 5. Maior módulo: 4.

**4.** $(1, 1, 1, 1)$ e $(1, -1, 1, -1)$ são ortogonais?

> [!resposta] Ver a resolução
>
> $1 - 1 + 1 - 1 = 0$. **Sim.**

**5.** Qual é o complemento ortogonal do eixo $x$, no plano?

> [!resposta] Ver a resolução
>
> O **eixo $y$**. Dimensões $1 + 1 = 2$.

## Médio

**6.** Qual é a similaridade do cosseno entre $(1, 2, 2)$ e $(2, 1, 2)$?

> [!resposta] Ver a resolução
>
> $\frac{2 + 2 + 4}{3 \cdot 3} = \frac{8}{9} \approx 0,89$: bem parecidos.

**7.** Com $\langle f, g \rangle = \displaystyle\int_0^1 fg\, dx$, calcule $\langle x, x^2 \rangle$ e o tamanho de $x$.

> [!resposta] Ver a resolução
>
> $\int_0^1 x^3\, dx = \frac{1}{4}$.
>
> $\sqrt{\int_0^1 x^2\, dx} = \frac{1}{\sqrt{3}} \approx 0,58$

**8.** $\lVert \vec{u} \rVert = 3$, $\lVert \vec{v} \rVert = 2$ e $\langle \vec{u}, \vec{v} \rangle = 1$. Quanto mede $\vec{u} - 2\vec{v}$?

> [!resposta] Ver a resolução
>
> $9 - 4 \cdot 1 + 4 \cdot 4 = 21$.
>
> $\sqrt{21} \approx 4,58$

**9.** Ache o complemento ortogonal do plano gerado por $(1, 0, 1)$ e $(0, 1, 1)$.

> [!resposta] Ver a resolução
>
> $x + z = 0$ e $y + z = 0$.
>
> A reta de $(-1, -1, 1)$.

**10.** Escreva a matriz de Gram de $(1, 2)$ e $(3, 1)$. O que o determinante dela diz?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 5 & 5 \\ 5 & 10 \end{pmatrix}$, com determinante 25.
>
> É o quadrado da **área** do paralelogramo: 5.

## Difícil

**11.** Que $a$ faz $x - a$ ser ortogonal à constante 1, em $[0, 1]$?

> [!resposta] Ver a resolução
>
> $\int_0^1 (x - a)\, dx = \frac{1}{2} - a = 0$.
>
> $a = \frac{1}{2}$: tirar a **média** deixa ortogonal às constantes.

**12.** Qual destes é um produto interno: $u_1v_1 + 2u_1v_2 + 2u_2v_1 + 5u_2v_2$, ou o mesmo com 3 no lugar do 5?

> [!resposta] Ver a resolução
>
> Falta saber se $\langle \vec{u}, \vec{u} \rangle$ é sempre positivo.
>
> Com 5: $(u_1 + 2u_2)^2 + u_2^2 > 0$. **Sim.**
>
> Com 3: $(u_1 + 2u_2)^2 - u_2^2$, que em $(2, -1)$ dá $-1$. **Não.**

**13.** Desenhe os pontos de tamanho até 1 nas normas 1, 2 e infinito. Que áreas têm?

> [!resposta] Ver a resolução
>
> Norma 1: quadrado em pé, área **2**. Norma 2: círculo, área $\pi$. Norma infinito: quadrado deitado, área **4**.
>
> Um cabe dentro do outro, porque $\lVert \vec{v} \rVert_{\infty} \le \lVert \vec{v} \rVert_2 \le \lVert \vec{v} \rVert_1$.

**14.** Mostre que $\big\lvert \lVert \vec{u} \rVert - \lVert \vec{v} \rVert \big\rvert \le \lVert \vec{u} - \vec{v} \rVert$.

> [!resposta] Ver a resolução
>
> $\vec{u} = (\vec{u} - \vec{v}) + \vec{v}$, então $\lVert \vec{u} \rVert \le \lVert \vec{u} - \vec{v} \rVert + \lVert \vec{v} \rVert$.
>
> Passe $\lVert \vec{v} \rVert$: metade pronta. Troque os papéis para a outra.
>
> Se a mudança foi pequena, o tamanho também mudou pouco.

**15.** Mostre que $(x_1 + \cdots + x_n)^2 \le n(x_1^2 + \cdots + x_n^2)$. Quando empata?

> [!resposta] Ver a resolução
>
> Cauchy-Schwarz entre $(x_1, \ldots, x_n)$ e $(1, \ldots, 1)$, que mede $\sqrt{n}$.
>
> Empata se são paralelos: todos os $x$ **iguais**.
>
> Ou seja, o quadrado da média nunca passa da média dos quadrados. A folga é a variância.

## Muito difícil

**16.** Recupere o produto interno só com tamanhos. Depois mostre que a norma 1 não vem de nenhum produto interno.

> [!resposta] Ver a resolução
>
> $\langle \vec{u}, \vec{v} \rangle = \frac{\lVert \vec{u} + \vec{v} \rVert^2 - \lVert \vec{u} - \vec{v} \rVert^2}{4}$.
>
> Todo produto interno cumpre a lei do paralelogramo: $\lVert \vec{u} + \vec{v} \rVert^2 + \lVert \vec{u} - \vec{v} \rVert^2 = 2\lVert \vec{u} \rVert^2 + 2\lVert \vec{v} \rVert^2$.
>
> Na norma 1, com $(1, 0)$ e $(0, 1)$: $4 + 4 = 8$ contra $2 + 2 = 4$. Falhou: nessa geometria não há ângulo.

**17.** Ache um polinômio $x^2 + bx + c$ ortogonal a $1$ e a $x$ em $[-1, 1]$.

> [!resposta] Ver a resolução
>
> Com $x$: $\int (x^3 + bx^2 + cx)\, dx = \frac{2b}{3} = 0$, então $b = 0$.
>
> Com 1: $\frac{2}{3} + 2c = 0$, então $c = -\frac{1}{3}$.
>
> $x^2 - \frac{1}{3}$, um polinômio de **Legendre**.

**18.** Que ângulo a diagonal do cubo de $n$ dimensões faz com uma aresta, quando $n$ cresce? E dois vetores sorteados?

> [!resposta] Ver a resolução
>
> $\cos\theta = \frac{1}{\sqrt{n}} \to 0$: vai para $90°$.
>
> Com casas $\pm 1$ sorteadas, o produto interno fica perto de $\sqrt{n}$, e os tamanhos multiplicados dão $n$: cosseno perto de $\frac{1}{\sqrt{n}}$.
>
> Em mil dimensões, quase tudo é **perpendicular** a quase tudo. Por isso cosseno 0,7 entre dois textos é muito.

**19.** Mostre que $(U + W)^\perp = U^\perp \cap W^\perp$.

> [!resposta] Ver a resolução
>
> Se $\vec{x}$ é perpendicular a toda soma $\vec{u} + \vec{w}$, com $\vec{w} = \vec{0}$ é perpendicular a $U$, e com $\vec{u} = \vec{0}$, a $W$.
>
> Se é perpendicular aos dois, $\langle \vec{x}, \vec{u} + \vec{w} \rangle = 0 + 0$.
>
> Mais vetores para agradar, menos lugares para ficar.

**20.** Nos polinômios de grau até 1, com a integral de 0 a 1, ache $q$ tal que $\langle p, q \rangle = p(0)$ para todo $p$.

> [!resposta] Ver a resolução
>
> $q = a + bx$. Teste na base. $p = 1$: $a + \frac{b}{2} = 1$. $p = x$: $\frac{a}{2} + \frac{b}{3} = 0$.
>
> $a = 4$ e $b = -6$: $q = 4 - 6x$.
>
> Em dimensão finita, **todo** funcional linear é “fazer produto interno com alguém”. É o teorema de Riesz.

## Errou algum? Volte aqui

- **1, 12 e 20:** [Produto interno](/conceitos/produto-interno)
- **8, 14, 15 e 16:** [Propriedades do produto interno](/conceitos/propriedades-do-produto-interno)
- **7, 11 e 17:** [Produto interno de funções](/conceitos/produto-interno-de-funcoes)
- **2, 3 e 13:** [Normas](/conceitos/normas-de-vetores)
- **6 e 18:** [Similaridade do cosseno](/conceitos/similaridade-do-cosseno)
- **10:** [Matriz de Gram](/conceitos/matriz-de-gram)
- **4:** [Vetores ortogonais](/conceitos/vetores-ortogonais)
- **5, 9 e 19:** [Complemento ortogonal](/conceitos/complemento-ortogonal)
