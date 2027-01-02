> [!definicao]
>
> Em $a_n = p\,a_{n-1} + f(n)$, a sobra $f(n)$ torna a recorrência **não homogênea**. A solução geral é a da parte **sem sobra** mais **uma** solução qualquer da recorrência inteira (a **particular**).

> [!analogia] A dívida com parcela
>
> O juro faz a dívida crescer **sozinha**; a parcela tira um valor fixo todo mês. São duas forças. Existe um valor de dívida em que as duas **empatam**: o juro do mês é igual à parcela, e a dívida não sai do lugar. Ache esse valor e o resto é só medir a **distância** até ele.

```figura
titulo: Todos caem no ponto de empate
plano: -0.6 8.6 0 12.6
altura: 280
eixos: xy
tracejado ambar: 0 6 8.4 6
texto ambar: 7.6 6.8 | empate 6
pontos verde: 6+6*0.5^k 0 6
pontos lilas: 6-6*0.5^k 0 6
```

A regra do desenho é $a_n = \frac12 a_{n-1} + 3$. Comece onde quiser: tudo escorrega para 6.

```conta
De onde sai o 6
x = \frac12 x + 3 | no empate, o próximo é igual ao atual
\frac12 x = 3 | tire $\frac12 x$ dos dois lados
x = 6 | dobre
12 \to 9 \to 7{,}5 \to 6{,}75 | começando em 12: metade mais 3, de novo e de novo
6 \to 3 \to 1{,}5 \to 0{,}75 | a distância até o 6 cai pela **metade** a cada passo
```

## O truque do ponto fixo

**$a_n = 3a_{n-1} - 4$, com $a_0 = 5$.**

### 1. Ache o empate

$x = 3x - 4$, então $4 = 2x$ e $x = 2$

### 2. Meça a distância

chame $b_n = a_n - 2$

### 3. A distância só multiplica

```conta
Por que a sobra some
a_n = 3a_{n-1} - 4 | a regra
2 = 3 \cdot 2 - 4 | o empate obedece à mesma regra
a_n - 2 = 3(a_{n-1} - 2) | subtraia as duas linhas: o $-4$ cancela
b_n = 3b_{n-1} | é uma progressão geométrica
b_0 = 5 - 2 = 3 | a distância no começo
b_n = 3 \cdot 3^n = 3^{n+1} | o começo vezes 3, $n$ vezes
```

### 4. Volte

$a_n = 3^{n+1} + 2$

Confira $n = 2$: pela regra, $5 \to 11 \to 29$. Pela fórmula, $3^3 + 2 = 29$.

## Quando a sobra muda

Chute com a **mesma cara** da sobra:

| Sobra $f(n)$ | Chute |
| --- | --- |
| constante | $C$ |
| $n$ | $Cn + D$ |
| $n^2$ | $Cn^2 + Dn + E$ |
| $5^n$ | $C \cdot 5^n$ |

**$a_n = 2a_{n-1} + n$, com $a_0 = 0$.** Chute $Cn + D$:

```conta
Ache $C$ e $D$
Cn + D = 2\big(C(n-1) + D\big) + n | o chute na regra
Cn + D = 2Cn - 2C + 2D + n | abra os parênteses
C = 2C + 1 | o que multiplica $n$ tem de ser igual dos dois lados
C = -1 | passe o $2C$: $-C = 1$
D = -2C + 2D | agora a parte sem $n$
D = 2C = -2 | passe o $2D$: $-D = -2C$
-n - 2 | a solução **particular**
```

```conta
Junte com a homogênea
a_n = A \cdot 2^n - n - 2 | sem a sobra, a regra só dobra: $A \cdot 2^n$
0 = A - 0 - 2 | use $a_0 = 0$
A = 2 | sobra só ele
a_n = 2^{n+1} - n - 2 | $2 \cdot 2^n = 2^{n+1}$
```

Confira $n = 3$: pela regra, $0 \to 1 \to 4 \to 11$. Pela fórmula, $16 - 3 - 2 = 11$.

> [!atencao] O chute que some
>
> $a_n = 2a_{n-1} + 2^n$. O chute $C \cdot 2^n$ já é da homogênea, e dá $0 = 2^n$. Absurdo. Multiplique por $n$: $Cn2^n$ funciona, com $C = 1$. É a mesma manha das [equações diferenciais](/conceitos/coeficientes-a-determinar).

```conta
A conta do chute com o $n$ na frente
Cn2^n = 2C(n-1)2^{n-1} + 2^n | ponha $Cn2^n$ na regra
Cn2^n = C(n-1)2^n + 2^n | $2 \cdot 2^{n-1} = 2^n$
Cn = C(n - 1) + 1 | divida tudo por $2^n$
0 = -C + 1 | tire $Cn$ dos dois lados
C = 1 | a particular é $n \cdot 2^n$
```

## Um empréstimo de verdade

Dívida de R\$ 1.000, juro de 2% ao mês, parcela de R\$ 50.

$$
d_n = 1{,}02\,d_{n-1} - 50
$$

```conta
A dívida mês a mês
x = 1{,}02x - 50 | o empate: o juro do mês é igual à parcela
0{,}02x = 50 | tire $x$ dos dois lados
x = \frac{50}{0{,}02} = 2.500 | divida
1.000 - 2.500 = -1.500 | a distância no começo: a dívida está **abaixo** do empate
d_n = 2.500 - 1.500 \cdot 1{,}02^n | a distância só multiplica por $1{,}02$
```

Confira os dois primeiros meses: $1.000 \cdot 1{,}02 - 50 = 970$ e $970 \cdot 1{,}02 - 50 = 939{,}40$. Pela fórmula, $2.500 - 1.500 \cdot 1{,}0404 = 939{,}40$.

```conta
Quando zera
2.500 - 1.500 \cdot 1{,}02^n = 0 | a dívida acabou
1{,}02^n = \frac{2.500}{1.500} = \frac53 | isole a potência
n = \frac{\log(5/3)}{\log 1{,}02} | o logaritmo desce o expoente
n \approx \frac{0{,}2218}{0{,}0086} \approx 25{,}8 | logaritmos de base 10
n = 26 | **26 parcelas**, a última menor
```

> [!sim] Se a dívida fosse 2.500
>
> A parcela de 50 pagaria só o juro, para sempre. Acima disso, a dívida **cresce** mesmo com você pagando em dia. É a armadilha do pagamento mínimo.

## Treine

**1.** $a_n = \frac{1}{2}a_{n-1} + 5$. Qual o empate?

> [!resposta] Ver a resposta
>
> $x = \frac12 x + 5$, então $\frac12 x = 5$
>
> **$x = 10$**

**2.** $a_n = 2a_{n-1} - 3$, $a_0 = 4$. Ache a fórmula.

> [!resposta] Ver a resposta
>
> Empate: $x = 2x - 3$ dá $x = 3$.
>
> Distância no começo: $4 - 3 = 1$, e ela dobra: $2^n$.
>
> **$a_n = 2^n + 3$**. Confira $n = 1$: $2 \cdot 4 - 3 = 5 = 2 + 3$.

**3.** Juro de 1% ao mês, dívida de R\$ 8.000. Que parcela nunca quita?

> [!resposta] Ver a resposta
>
> O juro do primeiro mês é $0{,}01 \cdot 8.000 = 80$.
>
> Com **R\$ 80** ou menos, a parcela não passa do juro, e a dívida não desce.
