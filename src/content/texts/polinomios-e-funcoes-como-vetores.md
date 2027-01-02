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

```conta
Somar de dois jeitos
(5x^2 - 3x + 2) + (x^2 + 4) | os dois primeiros polinômios da tabela
= 6x^2 - 3x + 6 | junte os termos de mesmo grau
(2, -3, 5) + (4, 0, 1) | agora as fichas: constante, $x$, $x^2$
= (6, -3, 6) | some posição com posição
6 - 3x + 6x^2 | leia a ficha de volta: o mesmo polinômio
```

É a mesma conta. Por isso $P_2$ se comporta **exatamente** como $\mathbb{R}^3$.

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

---

```conta
De onde veio o sistema, e a solução
a(x^2 + x) + b(x^2 - x) | a mistura, com medidas desconhecidas
= (a + b)x^2 + (a - b)x | junte os $x^2$ e os $x$
a + b = 1 \quad a - b = 5 | tem de ser igual a $1x^2 + 5x$: compare os coeficientes
2a = 6 \;\Rightarrow\; a = 3 | some as duas equações
b = 1 - 3 = -2 | volte à primeira
```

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

```conta
Por que $f(0) = 0$ passa e $f(0) = 1$ não
(f + g)(0) = f(0) + g(0) | somar funções é somar os valores em cada ponto
0 + 0 = 0 | com a condição $f(0) = 0$: a soma continua no conjunto
k \cdot f(0) = k \cdot 0 = 0 | e o múltiplo também
1 + 1 = 2 \neq 1 | com a condição $f(0) = 1$: a soma vale 2 em zero, e escapou
```

## Derivar é linear

$(f + g)' = f' + g'$ e $(kf)' = kf'$. Logo, a [derivada](/conceitos/propriedades-das-derivadas) é uma [transformação linear](/conceitos/o-que-e-uma-transformacao-linear), e em $P_2$ ela tem uma **matriz**:

$$
\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix}\begin{pmatrix} 2 \\ -3 \\ 5 \end{pmatrix} = \begin{pmatrix} -3 \\ 10 \\ 0 \end{pmatrix}
$$

```conta
De onde vem essa matriz
p(x) = c_0 + c_1x + c_2x^2 | um polinômio qualquer, de ficha $(c_0, c_1, c_2)$
p'(x) = c_1 + 2c_2x | derive cada termo; a constante some
(c_0, c_1, c_2) \to (c_1,\; 2c_2,\; 0) | as fichas de antes e de depois
\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \\ 0 & 0 & 0 \end{pmatrix} \begin{pmatrix} c_0 \\ c_1 \\ c_2 \end{pmatrix} = \begin{pmatrix} c_1 \\ 2c_2 \\ 0 \end{pmatrix} | cada linha pega o que precisa: a 1 pega $c_1$, a 2 pega o dobro de $c_2$
```

Lendo a ficha de volta: $-3 + 10x$, que é a derivada de $5x^2 - 3x + 2$. Derivar virou multiplicar matriz.

> [!atencao] Por que isso importa
>
> As soluções de uma [equação diferencial linear](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem) homogênea formam um espaço vetorial. É por isso que se acham duas soluções e se escreve $c_1y_1 + c_2y_2$: são as **misturas** de duas funções.

## Treine

**1.** Ficha de $4 - x^2$ em $P_2$.

> [!resposta] Ver a resposta
>
> Constante: 4. Termo em $x$: não há, então 0. Termo em $x^2$: $-1$.
>
> Ficha: **$(4, 0, -1)$**.

**2.** Quantos números tem a ficha de um polinômio de grau até 5?

> [!resposta] Ver a resposta
>
> Constante, $x$, $x^2$, $x^3$, $x^4$ e $x^5$: $5 + 1 =$ **6** números. Não esqueça a constante.

**3.** As funções com $f(1) = f(2)$ formam espaço vetorial?

> [!resposta] Ver a resposta
>
> Zero: a função nula vale 0 nos dois pontos, $0 = 0$.
>
> Soma: $f(1) + g(1) = f(2) + g(2)$, porque cada parte é igual. Múltiplo: $kf(1) = kf(2)$.
>
> **Sim.**
