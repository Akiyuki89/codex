> [!definicao]
>
> A sequência $1, 1, 2, 3, 5, 8, 13, \dots$, em que cada número é a soma dos dois anteriores, é um passo de matriz:

$$
\begin{pmatrix} F_{n+1} \\ F_n \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} F_n \\ F_{n-1} \end{pmatrix}
$$

> [!analogia] A fila que se lembra de dois
>
> Para saber o próximo, você precisa dos dois últimos. Anote os dois em um papel. A matriz recebe o papel e devolve o papel **atualizado**: soma os dois, e empurra o mais velho para fora. Repetir a sequência virou repetir a mesma operação.

```figura
titulo: Os pontos correm para a reta do número de ouro
plano: -1 14.4 -1 9.4
altura: igual
curva ambar: x/1.6180 | inclinação 1/φ @ 10.6 5
ponto verde: 1 1
ponto verde: 2 1
ponto verde: 3 2
ponto verde: 5 3
ponto verde: 8 5
ponto verde: 13 8
segmento neutro: 1 1 2 1
segmento neutro: 2 1 3 2
segmento neutro: 3 2 5 3
segmento neutro: 5 3 8 5
segmento neutro: 8 5 13 8
```

## Os autovalores

### 1. Equação

$\lambda^2 - \lambda - 1 = 0$

### 2. Raízes

$\varphi = \frac{1 + \sqrt{5}}{2} \approx 1,618$ e $\psi = \frac{1 - \sqrt{5}}{2} \approx -0,618$

### 3. Autovetores

$(\varphi, 1)$ e $(\psi, 1)$

### 4. Parta o começo

$(1, 0) = \frac{1}{\sqrt{5}}\left[(\varphi, 1) - (\psi, 1)\right]$

Cada pedaço cresce pelo próprio autovalor. Olhe a segunda coordenada:

$$
F_n = \frac{\varphi^n - \psi^n}{\sqrt{5}}
$$

É a **fórmula de Binet**. Cheia de raízes, e sempre dá inteiro.

## O que se lê nela

- $\psi^n$ encolhe rápido. Então $F_n$ é $\frac{\varphi^n}{\sqrt{5}}$ **arredondado**. $F_{20}$: $6765,00003 \to 6765$.
- A razão entre vizinhos vai para $\varphi$: $\frac{13}{8} = 1,625$; $\frac{89}{55} \approx 1,6182$. É o [autovalor dominante](/conceitos/potencias-de-matrizes).
- Os pontos da figura pulam de um lado para o outro da reta, porque $\psi$ é **negativo**.

> [!sim] De brinde
>
> O determinante da matriz é $-1$. Elevando a $n$: $F_{n+1}F_{n-1} - F_n^2 = (-1)^n$. Confira: $8 \cdot 3 - 5^2 = -1$ ✓. Uma identidade antiga, provada em uma linha.

## Outras recorrências

**$a_{n+1} = 5a_n - 6a_{n-1}$, com $a_0 = 0$, $a_1 = 1$.** Matriz $\begin{pmatrix} 5 & -6 \\ 1 & 0 \end{pmatrix}$; $\lambda^2 - 5\lambda + 6 = 0$: 3 e 2. Então $a_n = c_1 3^n + c_2 2^n$. Com $a_0$ e $a_1$: $a_n = 3^n - 2^n$.

Atalho: a equação característica se lê direto da recorrência, trocando $a_{n+1}, a_n, a_{n-1}$ por $\lambda^2, \lambda, 1$.

> [!nao] Raiz dupla muda a fórmula
>
> $a_{n+1} = 4a_n - 4a_{n-1}$ tem $\lambda = 2$ duplo. A resposta é $(c_1 + c_2n)2^n$, com um $n$ solto: é o [bloco de Jordan](/conceitos/forma-de-jordan) aparecendo.

## Para computador, some rápido

$F_{1000}$ por soma pede mil contas. Pela matriz, dobrando a potência, umas **dez** multiplicações. É a resposta favorita em entrevistas de programação.

## Treine

**1.** $F_{11}$ e $F_{12}$, sabendo $F_9 = 34$ e $F_{10} = 55$.

> [!resposta] Ver a resposta
>
> $89$ e $144$.

**2.** Resolva $a_{n+1} = 3a_n - 2a_{n-1}$, com $a_0 = 0$, $a_1 = 1$.

> [!resposta] Ver a resposta
>
> $\lambda = 2, 1$: $a_n = 2^n - 1$.

**3.** Matriz de $a_{n+1} = 2a_n + a_{n-1}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 2 & 1 \\ 1 & 0 \end{pmatrix}$.
