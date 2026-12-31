> [!analogia] O clube fechado
>
> Pense em um clube com duas regras: se dois sócios se somam, o resultado **também é sócio**; se um sócio é multiplicado por qualquer número, continua sócio. Quem cumpre as duas é um espaço vetorial. Achou um par de sócios cuja soma fica na rua? Não é clube.

## Fácil

**1.** Os pontos com $x \ge 0$ e $y \ge 0$ formam um espaço vetorial?

> [!resposta] Ver a resolução
>
> **Não.** $(1, 1)$ está lá, mas $-1 \cdot (1, 1) = (-1, -1)$ sai.

**2.** A reta $y = 4x$ é subespaço do plano?

> [!resposta] Ver a resolução
>
> **Sim.** Passa pela origem, e somar ou esticar pontos dela não sai dela.

**3.** E a reta $x + y = 1$?

> [!resposta] Ver a resolução
>
> **Não.** $(0, 0)$ não está nela.

**4.** Quem é o vetor zero em $P_2$? E nas matrizes $2 \times 2$?

> [!resposta] Ver a resolução
>
> O polinômio $0$, com todos os coeficientes zero.
>
> A matriz $\begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}$.

**5.** Escreva a ficha de $3x^2 - x + 5$ na ordem $1, x, x^2$.

> [!resposta] Ver a resolução
>
> $(5, -1, 3)$

## Médio

**6.** Os trios $(a, b, 0)$ formam subespaço? E os $(a, b, 1)$?

> [!resposta] Ver a resolução
>
> Os primeiros, **sim**: é o chão.
>
> Os segundos, **não**: somando dois, a última casa vira 2.

**7.** Calcule $3p - 2q$, com $p = 2 + x$ e $q = 1 - x + x^2$.

> [!resposta] Ver a resolução
>
> $6 + 3x - 2 + 2x - 2x^2 = 4 + 5x - 2x^2$

**8.** As matrizes $2 \times 2$ de traço zero formam subespaço? E as com $a_{11} = 1$?

> [!resposta] Ver a resolução
>
> Traço zero: **sim**, porque o traço da soma é a soma dos traços.
>
> $a_{11} = 1$: **não**, a soma teria 2 ali.

**9.** E as funções com $f(0) = 0$? E com $f(0) = 1$?

> [!resposta] Ver a resolução
>
> As primeiras, **sim**: $0 + 0 = 0$.
>
> As segundas, **não**: $1 + 1 = 2$.

**10.** Mostre que $(1, 1)$ e $(1, 2)$ geram o plano inteiro.

> [!resposta] Ver a resolução
>
> Dado $(x, y)$, resolva $a + b = x$ e $a + 2b = y$.
>
> $b = y - x$ e $a = 2x - y$. Sempre há resposta.

## Difícil

**11.** Os dois eixos, juntos, formam subespaço do plano?

> [!resposta] Ver a resolução
>
> $(1, 0)$ e $(0, 1)$ estão lá, mas a soma $(1, 1)$ não. **Não.**

**12.** Ache a interseção dos planos $x + y + z = 0$ e $x - y = 0$.

> [!resposta] Ver a resolução
>
> $y = x$ e $z = -2x$.
>
> A **reta** gerada por $(1, 1, -2)$, que também é subespaço.

**13.** $(2, 3, 4)$ está no gerado por $(1, 0, 1)$ e $(0, 1, 1)$?

> [!resposta] Ver a resolução
>
> As misturas são $(a, b, a + b)$. Com $a = 2$ e $b = 3$, a última seria 5. **Não.**

**14.** Ache geradores dos polinômios de $P_2$ com $p(1) = 0$.

> [!resposta] Ver a resolução
>
> $a + b + c = 0$, então $c = -a - b$ (com $p = ax^2 + bx + c$).
>
> $p = a(x^2 - 1) + b(x - 1)$. Geradores: $x^2 - 1$ e $x - 1$.

**15.** As soluções de $y'' + y = 0$ formam espaço vetorial? E as de $y'' + y = 1$?

> [!resposta] Ver a resolução
>
> A primeira, **sim**: a soma de soluções dá $0 + 0 = 0$. Ele é gerado por seno e cosseno.
>
> A segunda, **não**: a soma daria 2. É um espaço “fora da origem”.

## Muito difícil

**16.** Usando só as regras de espaço vetorial, prove que $0 \cdot \vec{v} = \vec{0}$.

> [!resposta] Ver a resolução
>
> $0 \cdot \vec{v} = (0 + 0) \cdot \vec{v} = 0 \cdot \vec{v} + 0 \cdot \vec{v}$.
>
> Some o oposto de $0 \cdot \vec{v}$ dos dois lados.
>
> Sobra $\vec{0} = 0 \cdot \vec{v}$. Vale para setas, matrizes, funções: uma prova para todos.

**17.** Dois planos pela origem, em $\mathbb{R}^3$, se encontram sempre em pelo menos uma reta. E em $\mathbb{R}^4$?

> [!resposta] Ver a resolução
>
> $\dim(U + W) = 2 + 2 - \dim(U \cap W)$, que não passa de 3 no espaço: a interseção tem dimensão 1 ou mais.
>
> Em $\mathbb{R}^4$ cabe $2 + 2 = 4$: podem se encontrar **só na origem**.
>
> Exemplo: $(a, b, 0, 0)$ e $(0, 0, c, d)$.

**18.** Quando a **união** de dois subespaços é um subespaço?

> [!resposta] Ver a resolução
>
> Se $\vec{u}$ está só em $U$ e $\vec{w}$ só em $W$, onde estaria $\vec{u} + \vec{w}$?
>
> Em $U$, então $\vec{w} = (\vec{u} + \vec{w}) - \vec{u}$ também estaria em $U$: contradição. Em $W$, igual.
>
> Só quando um está **dentro** do outro.

**19.** Mostre que as funções são a soma direta das pares com as ímpares.

> [!resposta] Ver a resolução
>
> Toda $f$ é $\frac{f(x) + f(-x)}{2} + \frac{f(x) - f(-x)}{2}$: uma par mais uma ímpar.
>
> Função que é par e ímpar cumpre $f(x) = -f(x)$: só o zero.
>
> Soma que cobre tudo, com interseção só no zero: **direta**. O jeito de separar é único.

**20.** Nos números positivos, invente: “somar” $x$ e $y$ é fazer $xy$, e “multiplicar por $k$” é fazer $x^k$. É espaço vetorial?

> [!resposta] Ver a resolução
>
> O “zero” é **1**, e o oposto de $x$ é $\frac{1}{x}$.
>
> $k$ distribui: $(xy)^k = x^ky^k$ e $x^{k+m} = x^kx^m$. Todas as regras valem: **sim**.
>
> O logaritmo traduz para os números comuns: $\ln(xy) = \ln x + \ln y$. É o mesmo espaço, com outra roupa.

## Errou algum? Volte aqui

- **1 e 15:** [O que é um espaço vetorial](/conceitos/o-que-e-um-espaco-vetorial)
- **4, 16 e 20:** [As regras de um espaço vetorial](/conceitos/regras-de-um-espaco-vetorial)
- **5, 7, 9 e 14:** [Polinômios e funções como vetores](/conceitos/polinomios-e-funcoes-como-vetores)
- **2, 3, 6 e 8:** [Subespaços](/conceitos/subespacos-vetoriais)
- **11, 12, 17, 18 e 19:** [Soma e interseção de subespaços](/conceitos/soma-e-intersecao-de-subespacos)
- **10 e 13:** [Conjunto gerador](/conceitos/conjunto-gerador)
