> [!definicao]
>
> Os **polinômios** de grau até $n$ formam um espaço vetorial, escrito $P_n$. As **funções** também: soma-se ponto a ponto, $(f + g)(x) = f(x) + g(x)$, e estica-se do mesmo jeito.

> [!analogia] A ficha e a pessoa
>
> O sistema do banco não guarda você. Guarda a sua **ficha**: uma lista de números em ordem combinada. Para as contas do banco, a ficha basta. O polinômio $5x^2 - 3x + 2$ tem uma ficha, $(2, -3, 5)$. Para somar e esticar, a ficha **é** o polinômio.

```figura
titulo: Duas funções somadas, ponto a ponto
plano: -3 3 -4 6
altura: 280
controle: a -2 2 1 0.25
controle: b -2 2 1 0.25
leitura: f(x) = {a}·x² + {b}·x   ficha: (0, {b}, {a})
curva neutro: x^2
curva neutro: x
curva verde: a*x^2+b*x
```

## A ficha de um polinômio

Combine a ordem: constante, $x$, $x^2$. Então, em $P_2$:

| Polinômio | Ficha |
| --- | --- |
| $5x^2 - 3x + 2$ | $(2, -3, 5)$ |
| $x^2 + 4$ | $(4, 0, 1)$ |
| $7x$ | $(0, 7, 0)$ |

Some os dois primeiros: $6x^2 - 3x + 6$. Some as fichas: $(6, -3, 6)$. É a mesma conta. Por isso $P_2$ se comporta **exatamente** como $\mathbb{R}^3$.

> [!nao] O zero que falta conta
>
> $x^2 + 4$ tem ficha com três números, e o do meio é 0. Pular o zero muda o polinômio.

## Combinar polinômios

**$x^2 + 5x$ é mistura de $x^2 + x$ e $x^2 - x$?**

### 1. Fichas

$(0, 5, 1)$ a partir de $(0, 1, 1)$ e $(0, -1, 1)$

### 2. O sistema

$a - b = 5$ e $a + b = 1$

### 3. Resolva

$a = 3$, $b = -2$

### 4. Confira

$3x^2 + 3x - 2x^2 + 2x = x^2 + 5x$ ✓

Problema de polinômio, resolvido com um sistema linear.

## Funções: fichas sem fim

Para guardar uma função qualquer, seria preciso anotar o valor em **cada** $x$. É uma ficha infinita. O computador anota em alguns: medir uma onda sonora 44.100 vezes por segundo é transformar o som em uma lista. Um segundo de música é um vetor de $\mathbb{R}^{44100}$.

E se podem escolher “tijolos” para montar funções:

- com $1, x, x^2, x^3, \dots$, tem-se a [série de Taylor](/conceitos/series-de-taylor-e-maclaurin);
- com senos e cossenos, a [série de Fourier](/conceitos/series-de-fourier).

As duas são **combinações lineares** com infinitos ingredientes.

## Quem é espaço e quem não é

| Conjunto | É? |
| --- | --- |
| grau **até** 2 | sim |
| grau **exatamente** 2 | não |
| funções com $f(0) = 0$ | sim |
| funções com $f(0) = 1$ | não |
| funções contínuas | sim |

A segunda linha pega muita gente: $x^2 + (-x^2) = 0$, que não tem grau 2. A soma **escapou**.

## Derivar é linear

$(f + g)' = f' + g'$ e $(kf)' = kf'$. Logo, a [derivada](/conceitos/propriedades-das-derivadas) é uma [transformação linear](/conceitos/o-que-e-uma-transformacao-linear), e em $P_2$ ela tem uma **matriz**:

$$
\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}\begin{pmatrix} 2 \\ -3 \\ 5 \end{pmatrix} = \begin{pmatrix} -3 \\ 10 \\ 0 \end{pmatrix}
$$

Lendo a ficha de volta: $-3 + 10x$, que é a derivada de $5x^2 - 3x + 2$. Derivar virou multiplicar matriz.

> [!atencao] Por que isso importa
>
> As soluções de uma [equação diferencial linear](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem) homogênea formam um espaço vetorial. É por isso que se acham duas soluções e se escreve $c_1y_1 + c_2y_2$: são as **misturas** de duas funções.

## Treine

**1.** Ficha de $4 - x^2$ em $P_2$.

> [!resposta] Ver a resposta
>
> $(4, 0, -1)$.

**2.** Quantos números tem a ficha de um polinômio de grau até 5?

> [!resposta] Ver a resposta
>
> **Seis**: não esqueça a constante.

**3.** As funções com $f(1) = f(2)$ formam espaço vetorial?

> [!resposta] Ver a resposta
>
> **Sim**: a soma e os múltiplos mantêm a igualdade, e a função zero também serve.
