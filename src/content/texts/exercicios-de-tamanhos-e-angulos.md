> [!analogia] O gosto parecido
>
> Dois amigos dão notas a cem filmes. Cada lista é uma seta em **cem dimensões**, que ninguém desenha. Mesmo assim dá para medir o ângulo entre elas: pequeno, gostos parecidos; reto, um gosto não diz nada do outro. As contas são as mesmas do plano, só mais compridas.

## Um exercício feito do começo ao fim

Um ângulo que não está na lista: **que ângulo fazem $\vec{u} = (1, 1, 1, 1)$ e $\vec{v} = (2, 0, 0, 0)$?** São quatro dimensões, e a conta é a mesma do plano.

```conta
Do produto interno ao ângulo
\langle \vec{u}, \vec{v} \rangle = 1 \cdot 2 + 0 + 0 + 0 = 2 | produto interno: casa com casa, e some
\lVert \vec{u} \rVert = \sqrt{1 + 1 + 1 + 1} = 2 | tamanho: raiz da soma dos quadrados
\lVert \vec{v} \rVert = \sqrt{4 + 0 + 0 + 0} = 2 | o mesmo com a outra seta
\cos\theta = \frac{2}{2 \cdot 2} = \frac{1}{2} | produto interno dividido pelos dois tamanhos
\theta = 60° | o ângulo cujo cosseno é meio
```

## Fácil

**1.** Calcule $\langle (1, 2, 3, 1), (2, 0, 1, -1) \rangle$.

> [!resposta] Ver a resolução
>
> Multiplique casa com casa e some os quatro produtos:
>
> $$
> 1 \cdot 2 + 2 \cdot 0 + 3 \cdot 1 + 1 \cdot (-1)
> $$
>
> $$
> = 2 + 0 + 3 - 1 = 4
> $$

**2.** Qual é o tamanho de $(2, 1, 2, 4)$?

> [!resposta] Ver a resolução
>
> O tamanho é a raiz da soma dos quadrados, como em Pitágoras:
>
> $$
> \sqrt{2^2 + 1^2 + 2^2 + 4^2} = \sqrt{4 + 1 + 4 + 16}
> $$
>
> Dentro da raiz fica 25, e $\sqrt{25} = 5$.

**3.** Ache as normas 1, 2 e infinito de $(3, -4, 0)$.

> [!resposta] Ver a resolução
>
> **Norma 1**, a soma dos módulos: $3 + 4 + 0 = 7$.
>
> **Norma 2**, a raiz dos quadrados: $\sqrt{9 + 16 + 0} = \sqrt{25} = 5$.
>
> **Norma infinito**, o maior módulo: entre 3, 4 e 0, é 4.
>
> O sinal do $-4$ some nas três. E repare na ordem: $4 \le 5 \le 7$.

**4.** $(1, 1, 1, 1)$ e $(1, -1, 1, -1)$ são ortogonais?

> [!resposta] Ver a resolução
>
> Ortogonais são os que têm produto interno zero:
>
> $$
> 1 \cdot 1 + 1 \cdot (-1) + 1 \cdot 1 + 1 \cdot (-1) = 0
> $$
>
> **Sim.** Os dois produtos positivos cancelam os dois negativos.

**5.** Qual é o complemento ortogonal do eixo $x$, no plano?

> [!resposta] Ver a resolução
>
> Procure todos os $(x, y)$ perpendiculares ao eixo $x$. Para isso vale testar com $(1, 0)$, que gera o eixo:
>
> $$
> x \cdot 1 + y \cdot 0 = x = 0
> $$
>
> Sobram os pontos $(0, y)$: o **eixo $y$**. As dimensões fecham: $1 + 1 = 2$, a do plano.

## Médio

**6.** Qual é a similaridade do cosseno entre $(1, 2, 2)$ e $(2, 1, 2)$?

> [!resposta] Ver a resolução
>
> É o cosseno do ângulo: produto interno dividido pelos tamanhos.
>
> Produto: $1 \cdot 2 + 2 \cdot 1 + 2 \cdot 2 = 8$. Tamanhos: $\sqrt{1 + 4 + 4} = 3$ e $\sqrt{4 + 1 + 4} = 3$.
>
> $$
> \frac{8}{3 \cdot 3} = \frac{8}{9} \approx 0,89
> $$
>
> Está perto de 1: bem parecidos.

**7.** Com $\langle f, g \rangle = \displaystyle\int_0^1 fg\, dx$, calcule $\langle x, x^2 \rangle$ e o tamanho de $x$.

> [!resposta] Ver a resolução
>
> Aqui o produto interno é uma integral. Multiplique as funções e integre:
>
> $$
> \int_0^1 x \cdot x^2\, dx = \int_0^1 x^3\, dx = \left[\frac{x^4}{4}\right]_0^1 = \frac{1}{4}
> $$
>
> O tamanho é a raiz do produto da função com ela mesma:
>
> $$
> \int_0^1 x \cdot x\, dx = \left[\frac{x^3}{3}\right]_0^1 = \frac{1}{3}
> $$
>
> Tamanho de $x$: $\sqrt{\frac{1}{3}} = \frac{1}{\sqrt{3}} \approx 0,58$.

**8.** $\lVert \vec{u} \rVert = 3$, $\lVert \vec{v} \rVert = 2$ e $\langle \vec{u}, \vec{v} \rangle = 1$. Quanto mede $\vec{u} - 2\vec{v}$?

> [!resposta] Ver a resolução
>
> Comece pelo tamanho ao quadrado e distribua, como em $(a - 2b)^2$:
>
> $$
> \lVert \vec{u} - 2\vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 - 4\langle \vec{u}, \vec{v} \rangle + 4\lVert \vec{v} \rVert^2
> $$
>
> Troque os valores: $3^2 - 4 \cdot 1 + 4 \cdot 2^2 = 9 - 4 + 16 = 21$.
>
> Tire a raiz: $\sqrt{21} \approx 4,58$.

**9.** Ache o complemento ortogonal do plano gerado por $(1, 0, 1)$ e $(0, 1, 1)$.

> [!resposta] Ver a resolução
>
> Procure $(x, y, z)$ com produto zero com os **dois** geradores.
>
> Com $(1, 0, 1)$: $x + z = 0$, então $x = -z$. Com $(0, 1, 1)$: $y + z = 0$, então $y = -z$.
>
> O $z$ fica livre: $(-z, -z, z) = z(-1, -1, 1)$. É a **reta** de $(-1, -1, 1)$.
>
> Dimensões: $2 + 1 = 3$. Confira: $-1 + 0 + 1 = 0$ e $0 - 1 + 1 = 0$.

**10.** Escreva a matriz de Gram de $(1, 2)$ e $(3, 1)$. O que o determinante dela diz?

> [!resposta] Ver a resolução
>
> A matriz de Gram guarda todos os produtos internos entre os vetores.
>
> $(1, 2) \cdot (1, 2) = 5$, $\ (1, 2) \cdot (3, 1) = 3 + 2 = 5$ e $(3, 1) \cdot (3, 1) = 10$.
>
> $$
> \begin{pmatrix} 5 & 5 \\ 5 & 10 \end{pmatrix}
> $$
>
> Determinante: $5 \cdot 10 - 5 \cdot 5 = 25$.
>
> Compare com a área do paralelogramo: $\lvert 1 \cdot 1 - 2 \cdot 3 \rvert = 5$. O determinante de Gram é o **quadrado da área**: $5^2 = 25$.

## Difícil

**11.** Que $a$ faz $x - a$ ser ortogonal à constante 1, em $[0, 1]$?

> [!resposta] Ver a resolução
>
> Ortogonal é produto interno zero. Multiplique por 1 e integre:
>
> $$
> \int_0^1 (x - a)\, dx = \left[\frac{x^2}{2} - ax\right]_0^1 = \frac{1}{2} - a
> $$
>
> Iguale a zero: $a = \frac{1}{2}$.
>
> Esse é o valor médio de $x$ no intervalo. Tirar a **média** de uma função a deixa ortogonal às constantes.

**12.** Qual destes é um produto interno: $u_1v_1 + 2u_1v_2 + 2u_2v_1 + 5u_2v_2$, ou o mesmo com 3 no lugar do 5?

> [!resposta] Ver a resolução
>
> As duas são simétricas e lineares em cada letra. Falta a última regra: $\langle \vec{u}, \vec{u} \rangle$ positivo para todo $\vec{u} \ne \vec{0}$. Troque $\vec{v}$ por $\vec{u}$:
>
> $$
> u_1^2 + 4u_1u_2 + 5u_2^2
> $$
>
> Complete o quadrado, com $(u_1 + 2u_2)^2 = u_1^2 + 4u_1u_2 + 4u_2^2$. Falta um $u_2^2$:
>
> $$
> (u_1 + 2u_2)^2 + u_2^2
> $$
>
> Soma de quadrados, que só zera se $u_2 = 0$ e $u_1 = 0$. **Sim**, é produto interno.
>
> Com 3 no lugar do 5, sobra $(u_1 + 2u_2)^2 - u_2^2$. Zere o quadrado com $(2, -1)$: dá $0 - 1 = -1$. Um tamanho ao quadrado negativo: **não**.

**13.** Desenhe os pontos de tamanho até 1 nas normas 1, 2 e infinito. Que áreas têm?

> [!resposta] Ver a resolução
>
> **Norma 1:** $\lvert x \rvert + \lvert y \rvert \le 1$. Os cantos são $(\pm 1, 0)$ e $(0, \pm 1)$: um quadrado em pé, de diagonais 2 e 2. Área: $\frac{2 \cdot 2}{2} = 2$.
>
> **Norma 2:** $x^2 + y^2 \le 1$. Círculo de raio 1, área $\pi \approx 3,14$.
>
> **Norma infinito:** o maior entre $\lvert x \rvert$ e $\lvert y \rvert$ até 1. Um quadrado deitado, de lado 2. Área: $4$.
>
> Um cabe dentro do outro, $2 < 3,14 < 4$, porque $\lVert \vec{v} \rVert_{\infty} \le \lVert \vec{v} \rVert_2 \le \lVert \vec{v} \rVert_1$: quem dá tamanho maior deixa menos pontos passarem.

**14.** Mostre que $\big\lvert \lVert \vec{u} \rVert - \lVert \vec{v} \rVert \big\rvert \le \lVert \vec{u} - \vec{v} \rVert$.

> [!resposta] Ver a resolução
>
> Escreva $\vec{u}$ como soma: $\vec{u} = (\vec{u} - \vec{v}) + \vec{v}$. A desigualdade triangular diz que o tamanho da soma não passa da soma dos tamanhos:
>
> $$
> \lVert \vec{u} \rVert \le \lVert \vec{u} - \vec{v} \rVert + \lVert \vec{v} \rVert
> $$
>
> Passe $\lVert \vec{v} \rVert$ para a esquerda: $\lVert \vec{u} \rVert - \lVert \vec{v} \rVert \le \lVert \vec{u} - \vec{v} \rVert$.
>
> Troque os papéis de $\vec{u}$ e $\vec{v}$. O lado direito não muda, e fica $\lVert \vec{v} \rVert - \lVert \vec{u} \rVert \le \lVert \vec{u} - \vec{v} \rVert$.
>
> Uma das duas diferenças é o módulo, então ele também não passa.
>
> Exemplo: $(3, 4)$ e $(0, 1)$ dão $5 - 1 = 4$, e $\lVert (3, 3) \rVert \approx 4,24$. Se a mudança foi pequena, o tamanho também mudou pouco.

**15.** Mostre que $(x_1 + \cdots + x_n)^2 \le n(x_1^2 + \cdots + x_n^2)$. Quando empata?

> [!resposta] Ver a resolução
>
> Use Cauchy-Schwarz, $\langle \vec{x}, \vec{w} \rangle^2 \le \lVert \vec{x} \rVert^2 \lVert \vec{w} \rVert^2$, com $\vec{w} = (1, 1, \ldots, 1)$.
>
> À esquerda: $\langle \vec{x}, \vec{w} \rangle = x_1 + \cdots + x_n$. À direita: $\lVert \vec{w} \rVert^2 = 1 + \cdots + 1 = n$. Saiu a desigualdade pedida.
>
> **Empate:** só quando $\vec{x}$ é paralelo a $(1, \ldots, 1)$, isto é, com todos os $x$ **iguais**.
>
> Divida por $n^2$: o quadrado da média nunca passa da média dos quadrados. A folga é a variância.
>
> Exemplo com 1, 2 e 3: $6^2 = 36$ e $3(1 + 4 + 9) = 42$.

## Muito difícil

**16.** Recupere o produto interno só com tamanhos. Depois mostre que a norma 1 não vem de nenhum produto interno.

> [!resposta] Ver a resolução
>
> Abra os dois quadrados:
>
> $$
> \lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2
> $$
>
> $$
> \lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 - 2\langle \vec{u}, \vec{v} \rangle + \lVert \vec{v} \rVert^2
> $$
>
> **Subtraia:** só sobram $4\langle \vec{u}, \vec{v} \rangle$. Então o produto interno é a diferença dividida por 4.
>
> **Some:** os produtos internos cancelam, e sobra $2\lVert \vec{u} \rVert^2 + 2\lVert \vec{v} \rVert^2$. É a lei do paralelogramo, que toda norma vinda de produto interno cumpre.
>
> **Norma 1** com $(1, 0)$ e $(0, 1)$: a soma $(1, 1)$ mede 2, e a diferença $(1, -1)$ também mede 2. À esquerda, $2^2 + 2^2 = 8$. À direita, $2 \cdot 1 + 2 \cdot 1 = 4$.
>
> $8 \ne 4$: a lei falhou, e a norma 1 não vem de nenhum produto interno. Nessa geometria não há ângulo.

**17.** Ache um polinômio $x^2 + bx + c$ ortogonal a $1$ e a $x$ em $[-1, 1]$.

> [!resposta] Ver a resolução
>
> São duas condições, uma integral zero para cada. Em $[-1, 1]$, as potências ímpares integram zero, porque um lado cancela o outro. E $\int_{-1}^1 x^2\, dx = \frac{2}{3}$.
>
> **Com $x$:** $\int_{-1}^1 (x^3 + bx^2 + cx)\, dx = 0 + \frac{2b}{3} + 0$. Para dar zero, $b = 0$.
>
> **Com 1:** $\int_{-1}^1 (x^2 + bx + c)\, dx = \frac{2}{3} + 0 + 2c$. Para dar zero, $c = -\frac{1}{3}$.
>
> $$
> x^2 - \frac{1}{3}
> $$
>
> É um polinômio de **Legendre**. Ele continua a fila $1$, $x$, cada um perpendicular aos anteriores.

**18.** Que ângulo a diagonal do cubo de $n$ dimensões faz com uma aresta, quando $n$ cresce? E dois vetores sorteados?

> [!resposta] Ver a resolução
>
> **Diagonal e aresta.** A diagonal é $(1, 1, \ldots, 1)$, de tamanho $\sqrt{n}$, e a aresta é $(1, 0, \ldots, 0)$, de tamanho 1. O produto interno é 1:
>
> $$
> \cos\theta = \frac{1}{\sqrt{n} \cdot 1}
> $$
>
> No plano, $\frac{1}{\sqrt{2}}$ dá $45°$. Com $n = 100$, $\frac{1}{10}$ dá $84°$. O cosseno vai a zero, e o ângulo, a $90°$.
>
> **Dois sorteados**, com casas $\pm 1$: o produto interno soma $n$ parcelas $\pm 1$, que se cancelam quase todas. Sobra algo perto de $\sqrt{n}$.
>
> Os tamanhos são $\sqrt{n}$ e $\sqrt{n}$, com produto $n$. O cosseno fica perto de $\frac{\sqrt{n}}{n} = \frac{1}{\sqrt{n}}$.
>
> Em mil dimensões, isso é perto de $0,03$: quase tudo é **perpendicular** a quase tudo. Por isso cosseno $0,7$ entre dois textos é muito.

**19.** Mostre que $(U + W)^\perp = U^\perp \cap W^\perp$.

> [!resposta] Ver a resolução
>
> Mostre as duas direções.
>
> **Da esquerda para a direita.** Seja $\vec{x}$ perpendicular a toda soma $\vec{u} + \vec{w}$. Escolha $\vec{w} = \vec{0}$: ele é perpendicular a todo $\vec{u}$ de $U$. Escolha $\vec{u} = \vec{0}$: é perpendicular a todo $\vec{w}$ de $W$. Está nos dois complementos.
>
> **Da direita para a esquerda.** Seja $\vec{x}$ perpendicular a $U$ e a $W$. Distribua:
>
> $$
> \langle \vec{x}, \vec{u} + \vec{w} \rangle = \langle \vec{x}, \vec{u} \rangle + \langle \vec{x}, \vec{w} \rangle = 0 + 0
> $$
>
> É perpendicular a toda soma.
>
> Exemplo: $U$ eixo $x$ e $W$ eixo $y$. A soma é o chão, e o complemento é o eixo $z$, que é a interseção dos planos $yz$ e $xz$.

**20.** Nos polinômios de grau até 1, com a integral de 0 a 1, ache $q$ tal que $\langle p, q \rangle = p(0)$ para todo $p$.

> [!resposta] Ver a resolução
>
> Procure $q = a + bx$. Como os dois lados são lineares em $p$, teste na base $1$, $x$.
>
> **$p = 1$**, com $p(0) = 1$: $\int_0^1 (a + bx)\, dx = a + \frac{b}{2} = 1$.
>
> **$p = x$**, com $p(0) = 0$: $\int_0^1 (ax + bx^2)\, dx = \frac{a}{2} + \frac{b}{3} = 0$.
>
> Multiplique a segunda por 6: $3a + 2b = 0$, então $b = -\frac{3a}{2}$. Na primeira: $a - \frac{3a}{4} = \frac{a}{4} = 1$.
>
> Então $a = 4$ e $b = -6$: $q = 4 - 6x$.
>
> Prova real com $p = 5 + 7x$: $\int_0^1 (20 - 2x - 42x^2)\, dx = 20 - 1 - 14 = 5 = p(0)$.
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
