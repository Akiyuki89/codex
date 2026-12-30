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

## De onde vem

Pense em $c$ como letra. O determinante é um polinômio de grau 2 em $c$. Se $c = a$, duas linhas são iguais: dá **zero**. Se $c = b$, também. Então $a$ e $b$ são as raízes, e ele é $k(c - a)(c - b)$. O $k$ é o coeficiente de $c^2$, que é o menor $\begin{vmatrix} 1 & a \\ 1 & b \end{vmatrix} = b - a$. Pronto, sem abrir nada.

O mesmo argumento sobe para qualquer tamanho. Com $n$ números, são $\frac{n(n - 1)}{2}$ fatores:

$$
\prod_{i < j} (x_j - x_i)
$$

> [!nao] A ordem dá o sinal
>
> É sempre o de **baixo** menos o de **cima**. Trocar duas linhas troca o sinal, como em todo [determinante](/conceitos/propriedades-dos-determinantes).

## Para que serve

**[Interpolar](/conceitos/interpolacao-polinomial).** O polinômio por $(x_1, y_1), \dots$ tem coeficientes que resolvem um sistema com essa matriz. Se os $x$ são diferentes, o determinante não é zero: solução **única**. É a prova inteira.

**Provar independência.** As funções $e^{x}, e^{2x}, e^{3x}$ são [independentes](/conceitos/dependencia-linear)? Derive a combinação nula duas vezes e ponha $x = 0$: aparece Vandermonde com $1, 2, 3$. Não é zero. São.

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
> $7$.

**2.** Vandermonde de $1, 2, 3, 4$.

> [!resposta] Ver a resposta
>
> $1 \cdot 2 \cdot 3 \cdot 1 \cdot 2 \cdot 1 = 12$.

**3.** Para que $x$ se anula $\begin{vmatrix} 1 & x & x^2 \\ 1 & 2 & 4 \\ 1 & 6 & 36 \end{vmatrix}$?

> [!resposta] Ver a resposta
>
> $2$ e $6$.
