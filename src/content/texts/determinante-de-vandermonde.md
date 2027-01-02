> [!definicao]
>
> Na **matriz de Vandermonde**, cada linha são as potências de um número. O determinante é o produto de **todas as diferenças**:

$$
\begin{vmatrix} 1 & a & a^2 \\ 1 & b & b^2 \\ 1 & c & c^2 \end{vmatrix} = (b - a)(c - a)(c - b)
$$

> [!analogia] Quem está sentado no lugar de quem
>
> Em uma fila de cadeiras numeradas, a festa só dá errado se **duas pessoas** têm o mesmo número. O determinante confere todos os pares: um só par repetido, um fator zero, e tudo zera.

```figura
titulo: Zera quando c encontra a ou b
plano: -0.6 5.6 -4.4 13
altura: 300
controle: c 0 5 4 0.25
leitura: a = 1, b = 3, c = {c}: determinante = {2*(c-1)*(c-3)}
curva verde: 2*(x-1)*(x-3)
ponto lilas: 1 0
ponto lilas: 3 0
ponto ambar: c 2*(c-1)*(c-3)
```

## Calcular sem calcular

**$\begin{vmatrix} 1 & 2 & 4 \\ 1 & 5 & 25 \\ 1 & 7 & 49 \end{vmatrix}$**

### 1. Reconheça

$2, 5, 7$ e os quadrados

### 2. Diferenças

$5 - 2 = 3$, $7 - 2 = 5$, $7 - 5 = 2$

### 3. Multiplique

$30$

---

```conta
Conferir abrindo por linhas
\begin{vmatrix} 1 & 2 & 4 \\ 1 & 5 & 25 \\ 1 & 7 & 49 \end{vmatrix} | o determinante do enunciado
= \begin{vmatrix} 1 & 2 & 4 \\ 0 & 3 & 21 \\ 0 & 5 & 45 \end{vmatrix} | $L_2 \to L_2 - L_1$ e $L_3 \to L_3 - L_1$: o valor não muda
= 3 \cdot 45 - 21 \cdot 5 | só a coluna 1 importa: sobra um $2 \times 2$
= 135 - 105 = 30 | o mesmo que $3 \cdot 5 \cdot 2$
```

## De onde vem

Pense em $c$ como letra. O determinante é um polinômio de grau 2 em $c$. Se $c = a$, duas linhas são iguais: dá **zero**. Se $c = b$, também. Então $a$ e $b$ são as raízes, e ele é $k(c - a)(c - b)$. O $k$ é o coeficiente de $c^2$, que é o menor $\begin{vmatrix} 1 & a \\ 1 & b \end{vmatrix} = b - a$. Pronto, sem abrir nada.

Quem prefere contas chega ao mesmo lugar por linhas:

```conta
Com letras, por escalonamento
\begin{vmatrix} 1 & a & a^2 \\ 1 & b & b^2 \\ 1 & c & c^2 \end{vmatrix} = \begin{vmatrix} 1 & a & a^2 \\ 0 & b-a & b^2-a^2 \\ 0 & c-a & c^2-a^2 \end{vmatrix} | tire a linha 1 das outras duas
= \begin{vmatrix} b-a & b^2-a^2 \\ c-a & c^2-a^2 \end{vmatrix} | abra pela coluna 1: só o primeiro 1 trabalha
b^2 - a^2 = (b - a)(b + a) | diferença de quadrados; o mesmo com $c$
= (b - a)(c - a)\begin{vmatrix} 1 & b+a \\ 1 & c+a \end{vmatrix} | tire o fator comum de cada linha
= (b - a)(c - a)(c + a - b - a) | o xis do que sobrou
= (b - a)(c - a)(c - b) | $a$ e $-a$ se cancelam
```

O mesmo argumento sobe para qualquer tamanho. Com $n$ números, são $\frac{n(n - 1)}{2}$ fatores:

$$
\prod_{i < j} (x_j - x_i)
$$

> [!nao] A ordem dá o sinal
>
> É sempre o de **baixo** menos o de **cima**. Trocar duas linhas troca o sinal, como em todo [determinante](/conceitos/propriedades-dos-determinantes).

## Para que serve

**[Interpolar](/conceitos/interpolacao-polinomial).** O polinômio por $(x_1, y_1), \dots$ tem coeficientes que resolvem um sistema com essa matriz. Se os $x$ são diferentes, o determinante não é zero: solução **única**. É a prova inteira.

**Provar independência.** As funções $e^{x}, e^{2x}, e^{3x}$ são [independentes](/conceitos/dependencia-linear)?

```conta
Aparece Vandermonde
ae^x + be^{2x} + ce^{3x} = 0 | suponha uma mistura que dá a função zero
ae^x + 2be^{2x} + 3ce^{3x} = 0 | derive: desce o número do expoente
ae^x + 4be^{2x} + 9ce^{3x} = 0 | derive de novo
a + b + c = 0, \; a + 2b + 3c = 0, \; \ldots | ponha $x = 0$ nas três: toda exponencial vale 1
\begin{vmatrix} 1 & 1 & 1 \\ 1 & 2 & 3 \\ 1 & 4 & 9 \end{vmatrix} = (2-1)(3-1)(3-2) = 2 | a transposta da matriz de $1, 2, 3$: o determinante é o mesmo
a = b = c = 0 | não é zero, então só há a solução nula: **independentes**
```

**Autovetores de Fibonacci e parentes.** Matrizes de [recorrências](/conceitos/fibonacci-com-matrizes) têm autovetores $(\lambda^2, \lambda, 1)$: a matriz deles é Vandermonde, e é inversível quando os $\lambda$ são distintos.

> [!nao] Boa na teoria, péssima na conta
>
> Com números de 0 a 1, as colunas de potências altas ficam quase iguais: $0,9^{10}$ e $0,9^{11}$ são vizinhos. O [número de condição](/conceitos/numero-de-condicao) explode. Para calcular de verdade, use Lagrange ou Newton.

> [!sim] Um caso perfeito
>
> Se os números são os cantos do círculo complexo, $1, \omega, \omega^2, \dots$, Vandermonde vira a [matriz de Fourier](/conceitos/transformada-discreta-de-fourier), que é a mais bem condicionada de todas. A escolha dos pontos muda tudo.

## Treine

**1.** $\begin{vmatrix} 1 & 3 \\ 1 & 10 \end{vmatrix}$.

> [!resposta] Ver a resposta
>
> O xis: $1 \cdot 10 - 3 \cdot 1 = 7$.
>
> É a diferença dos dois números: $10 - 3 =$ **7**.

**2.** Vandermonde de $1, 2, 3, 4$.

> [!resposta] Ver a resposta
>
> Todos os pares, maior menos menor. Com o 1: $2 - 1 = 1$, $3 - 1 = 2$ e $4 - 1 = 3$.
>
> Com o 2: $3 - 2 = 1$ e $4 - 2 = 2$. Com o 3: $4 - 3 = 1$.
>
> $1 \cdot 2 \cdot 3 \cdot 1 \cdot 2 \cdot 1 =$ **12**.

**3.** Para que $x$ se anula $\begin{vmatrix} 1 & x & x^2 \\ 1 & 2 & 4 \\ 1 & 6 & 36 \end{vmatrix}$?

> [!resposta] Ver a resposta
>
> O determinante é $(2 - x)(6 - x)(6 - 2)$, ou seja, $4(2 - x)(6 - x)$.
>
> Ele zera quando um dos parênteses zera: **$x = 2$ ou $x = 6$**.
>
> Nesses valores, duas linhas ficam iguais.
