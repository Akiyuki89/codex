> [!definicao]
>
> $A^k$ é $A$ multiplicada por si mesma $k$ vezes. Se $A = PDP^{-1}$:

$$
A^k = PD^kP^{-1}
$$

e $D^k$ é só elevar cada número da diagonal.

> [!analogia] Dobrar o papel
>
> Dobre uma folha uma vez: 2 camadas. Dez vezes: $2^{10}$. Você não abre e conta: usa a potência. Uma matriz bagunça várias direções ao mesmo tempo, mas, nas [direções próprias](/conceitos/autovalores-e-autovetores), cada uma é só um papel sendo dobrado.

```figura
titulo: Depois de muitas vezes, todas apontam igual
plano: -1.6 6 -3.2 3.6
altura: igual
controle: k 0 8 0 1
leitura: depois de {k} passos (tamanho ajustado). A direção (1, 1) ganhou
segmento neutro: -0.6 -0.6 4.4 4.4
seta verde: 0 0 4*(2*5^k+2^k)/raiz((2*5^k+2^k)^2+(2*5^k-2*2^k)^2) 4*(2*5^k-2*2^k)/raiz((2*5^k+2^k)^2+(2*5^k-2*2^k)^2)
seta lilas: 0 0 4*(5^k+5*2^k)/raiz((5^k+5*2^k)^2+(5^k-10*2^k)^2)*0.8 4*(5^k-10*2^k)/raiz((5^k+5*2^k)^2+(5^k-10*2^k)^2)*0.8
```

## Por que o meio some

$$
(PDP^{-1})(PDP^{-1}) = PD\underbrace{P^{-1}P}_{I}DP^{-1} = PD^2P^{-1}
$$

Em cada emenda, $P^{-1}$ encontra $P$ e os dois somem.

```conta
E por que a diagonal é tão dócil
\begin{pmatrix} a & 0 \\ 0 & b \end{pmatrix}\begin{pmatrix} a & 0 \\ 0 & b \end{pmatrix} = \begin{pmatrix} a^2 & 0 \\ 0 & b^2 \end{pmatrix} | os zeros impedem qualquer mistura
D^k = \begin{pmatrix} a^k & 0 \\ 0 & b^k \end{pmatrix} | repetindo, cada número só encontra a si mesmo
```

## Passo a passo

**$A^{10}$ para $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$, aplicada em $(3, 0)$.** Não precisa nem de $P^{-1}$: parta o vetor.

### 1. Nas direções próprias

$(3, 0) = 2(1, 1) + 1(1, -2)$

### 2. Cada uma no seu ritmo

$2 \cdot 5^{10}(1, 1) + 2^{10}(1, -2)$

### 3. Some

$(19.532.274,\; 19.529.202)$

---

```conta
As contas
a + b = 3 \quad a - 2b = 0 | a receita de $(3, 0)$ em $(1, 1)$ e $(1, -2)$
b = 1 \quad a = 2 | subtraia: $3b = 3$
5^{10} = 9.765.625 \quad 2^{10} = 1.024 | os dois autovalores, à décima
2 \cdot 9.765.625 + 1.024 = 19.532.274 | primeira coordenada
2 \cdot 9.765.625 - 2 \cdot 1.024 = 19.529.202 | segunda coordenada
```

Quase iguais as duas coordenadas: a direção $(1, 1)$ tomou conta.

**E a matriz inteira, para qualquer $k$?** Aí entra o $P^{-1}$:

```conta
Uma fórmula para $A^k$
P = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix} \quad P^{-1} = \frac{1}{3}\begin{pmatrix} 2 & 1 \\ 1 & -1 \end{pmatrix} | $\det P = -3$
PD^k = \begin{pmatrix} 5^k & 2^k \\ 5^k & -2\cdot2^k \end{pmatrix} | cada coluna vezes a sua potência
A^k = \frac{1}{3}\begin{pmatrix} 2\cdot5^k+2^k & 5^k-2^k \\ 2\cdot5^k-2\cdot2^k & 5^k+2\cdot2^k \end{pmatrix} | multiplique pela inversa
k = 1: \; \frac{1}{3}\begin{pmatrix} 12 & 3 \\ 6 & 9 \end{pmatrix} = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix} | o teste: voltou a própria $A$
k = 2: \; \frac{1}{3}\begin{pmatrix} 54 & 21 \\ 42 & 33 \end{pmatrix} = \begin{pmatrix} 18 & 7 \\ 14 & 11 \end{pmatrix} | com $5^2 = 25$ e $2^2 = 4$
```

Confira a primeira casa de $A^2$ direto: $4 \cdot 4 + 1 \cdot 2 = 18$ ✓.

## Quem manda no longo prazo

O maior autovalor em módulo, o **dominante**, cresce mais que todos. Depois de muitos passos:

$$
A^k\vec{v} \approx c_1\lambda_1^k\vec{v}_1
$$

```conta
Por que os outros somem
A^k\vec{v} = c_1\lambda_1^k\vec{v}_1 + c_2\lambda_2^k\vec{v}_2 | cada pedaço no seu ritmo
= \lambda_1^k\left(c_1\vec{v}_1 + c_2\left(\frac{\lambda_2}{\lambda_1}\right)^k\vec{v}_2\right) | ponha o maior em evidência
\left(\frac{2}{5}\right)^{10} \approx 0,0001 | no exemplo, a fração é menor que 1 e some
```

| Todos os $\lvert\lambda\rvert$ | $A^k$ |
| --- | --- |
| menores que 1 | vai a zero |
| maior igual a 1, sozinho | estabiliza |
| algum maior que 1 | explode |

Essa tabela decide se uma ponte para de balançar, se uma dívida se paga, se um boato morre.

> [!nao] Elevar casa por casa
>
> $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}^2$ é $\begin{pmatrix} 7 & 10 \\ 15 & 22 \end{pmatrix}$, e **não** $\begin{pmatrix} 1 & 4 \\ 9 & 16 \end{pmatrix}$. Elevar cada casa só funciona na diagonal.

> [!nao] (A + B)² tem quatro termos
>
> $A^2 + AB + BA + B^2$. Só junte $2AB$ se as duas comutarem.

```conta
Um par que não comuta
A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix} \quad B = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix} | duas matrizes com um 1 cada
A + B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix} \;\to\; (A + B)^2 = I | troca e troca: voltou
A^2 = 0 \quad B^2 = 0 | cada uma se anula ao quadrado
AB = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix} \quad BA = \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix} | os dois produtos são diferentes
AB + BA = I | os quatro termos dão $I$, e $2AB$ daria outra coisa
```

## Sem diagonalizar: dobrar

Para $A^{16}$, faça $A^2$, $A^4$, $A^8$, $A^{16}$: 4 multiplicações, e não 15. Para $A^{13}$, use $13 = 8 + 4 + 1$. É como o computador faz com números inteiros gigantes, em criptografia.

```conta
$A^5$ em três multiplicações
A^2 = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix} = \begin{pmatrix} 18 & 7 \\ 14 & 11 \end{pmatrix} | a primeira
A^4 = A^2 \cdot A^2 = \begin{pmatrix} 422 & 203 \\ 406 & 219 \end{pmatrix} | eleve ao quadrado o que já tem: $18 \cdot 18 + 7 \cdot 14 = 422$
A^5 = A^4 \cdot A | $5 = 4 + 1$
= \begin{pmatrix} 2094 & 1031 \\ 2062 & 1063 \end{pmatrix} | $422 \cdot 4 + 203 \cdot 2 = 2.094$, e assim por diante
\frac{2 \cdot 3.125 + 32}{3} = 2.094 | confere com a fórmula: $5^5 = 3.125$ e $2^5 = 32$
```

## Potências que não são inteiras

Com $D$ de números positivos, $A^{1/2} = PD^{1/2}P^{-1}$. É uma matriz que, aplicada duas vezes, dá $A$. Se $A$ é “um ano de investimento”, $A^{1/12}$ é um mês.

```conta
Uma raiz quadrada de matriz
A = \begin{pmatrix} 5 & 4 \\ 4 & 5 \end{pmatrix} | autovalores 9, em $(1, 1)$, e 1, em $(1, -1)$
D^{1/2} = \begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix} | a raiz de cada número da diagonal
\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}\begin{pmatrix} 3 & 0 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 3 & 1 \\ 3 & -1 \end{pmatrix} | $PD^{1/2}$: coluna 1 vezes 3
\frac{1}{2}\begin{pmatrix} 3 & 1 \\ 3 & -1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} | vezes $P^{-1}$: $\frac{3 + 1}{2}$ e $\frac{3 - 1}{2}$
\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} 5 & 4 \\ 4 & 5 \end{pmatrix} | ao quadrado, volta a $A$
```

> [!sim] E o padrão das que não diagonalizam?
>
> $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}^k = \begin{pmatrix} 1 & k \\ 0 & 1 \end{pmatrix}$. Não explode nem estabiliza: cresce **em linha reta**. É a marca das [defeituosas](/conceitos/forma-de-jordan).

## Treine

**1.** $\begin{pmatrix} 2 & 0 \\ 0 & -1 \end{pmatrix}^5$.

> [!resposta] Ver a resposta
>
> Diagonal: eleve cada número. $2^5 = 32$ e $(-1)^5 = -1$.
>
> $$
> \begin{pmatrix} 32 & 0 \\ 0 & -1 \end{pmatrix}
> $$

**2.** $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$: quanto é $A^4(1, 1)$?

> [!resposta] Ver a resposta
>
> $A(1, 1) = (3, 3)$: autovetor de 3.
>
> Cada aplicação multiplica por 3: $3^4(1, 1) = (81, 81)$.

**3.** Autovalores $0,9$ e $-0,5$. Para onde vai $A^k\vec{v}$?

> [!resposta] Ver a resposta
>
> $0,9^k$ e $(-0,5)^k$ vão a zero. Com $k = 20$, $0,9^{20} \approx 0,12$ e $0,5^{20} \approx 0,000001$.
>
> Para **zero**, na direção do $0,9$: é o que demora mais a sumir.
