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

## Passo a passo

**$A^{10}$ para $A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$, aplicada em $(3, 0)$.** Não precisa nem de $P^{-1}$: parta o vetor.

### 1. Nas direções próprias

$(3, 0) = 2(1, 1) + 1(1, -2)$

### 2. Cada uma no seu ritmo

$2 \cdot 5^{10}(1, 1) + 2^{10}(1, -2)$

### 3. Some

$(19.532.274,\; 19.529.202)$

Quase iguais as duas coordenadas: a direção $(1, 1)$ tomou conta.

## Quem manda no longo prazo

O maior autovalor em módulo, o **dominante**, cresce mais que todos. Depois de muitos passos:

$$
A^k\vec{v} \approx c_1\lambda_1^k\vec{v}_1
$$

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

## Sem diagonalizar: dobrar

Para $A^{16}$, faça $A^2$, $A^4$, $A^8$, $A^{16}$: 4 multiplicações, e não 15. Para $A^{13}$, use $13 = 8 + 4 + 1$. É como o computador faz com números inteiros gigantes, em criptografia.

## Potências que não são inteiras

Com $D$ de números positivos, $A^{1/2} = PD^{1/2}P^{-1}$. É uma matriz que, aplicada duas vezes, dá $A$. Se $A$ é “um ano de investimento”, $A^{1/12}$ é um mês.

> [!sim] E o padrão das que não diagonalizam?
>
> $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}^k = \begin{pmatrix} 1 & k \\ 0 & 1 \end{pmatrix}$. Não explode nem estabiliza: cresce **em linha reta**. É a marca das [defeituosas](/conceitos/forma-de-jordan).

## Treine

**1.** $\begin{pmatrix} 2 & 0 \\ 0 & -1 \end{pmatrix}^5$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 32 & 0 \\ 0 & -1 \end{pmatrix}$.

**2.** $A = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$: quanto é $A^4(1, 1)$?

> [!resposta] Ver a resposta
>
> $3^4(1, 1) = (81, 81)$.

**3.** Autovalores $0,9$ e $-0,5$. Para onde vai $A^k\vec{v}$?

> [!resposta] Ver a resposta
>
> Para **zero**, na direção do $0,9$.
