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

## O truque do ponto fixo

**$a_n = 3a_{n-1} - 4$, com $a_0 = 5$.**

### 1. Ache o empate

$x = 3x - 4$, então $x = 2$

### 2. Meça a distância

chame $b_n = a_n - 2$

### 3. A distância só multiplica

$b_n = 3b_{n-1}$, com $b_0 = 3$: $b_n = 3 \cdot 3^n$

### 4. Volte

$a_n = 3^{n+1} + 2$

## Quando a sobra muda

Chute com a **mesma cara** da sobra:

| Sobra $f(n)$ | Chute |
| --- | --- |
| constante | $C$ |
| $n$ | $Cn + D$ |
| $n^2$ | $Cn^2 + Dn + E$ |
| $5^n$ | $C \cdot 5^n$ |

**$a_n = 2a_{n-1} + n$, com $a_0 = 0$.** Chute $Cn + D$:

$$
Cn + D = 2(C(n - 1) + D) + n
$$

Junte os $n$: $C = 2C + 1$, então $C = -1$. O resto: $D = -2C + 2D$, então $D = -2$. A particular é $-n - 2$. Com a homogênea, $a_n = A \cdot 2^n - n - 2$. De $a_0 = 0$, $A = 2$:

$$
a_n = 2^{n+1} - n - 2
$$

> [!atencao] O chute que some
>
> $a_n = 2a_{n-1} + 2^n$. O chute $C \cdot 2^n$ já é da homogênea, e dá $0 = 2^n$. Absurdo. Multiplique por $n$: $Cn2^n$ funciona, com $C = 1$. É a mesma manha das [equações diferenciais](/conceitos/coeficientes-a-determinar).

## Um empréstimo de verdade

Dívida de R\$ 1.000, juro de 2% ao mês, parcela de R\$ 50.

$$
d_n = 1{,}02\,d_{n-1} - 50
$$

Empate: $x = 1{,}02x - 50$, então $x = 2.500$. Como 1.000 está **abaixo**, a distância é $-1.500$, e ela cresce para baixo:

$$
d_n = 2.500 - 1.500 \cdot 1{,}02^n
$$

Zera quando $1{,}02^n = \frac{5}{3}$, ou $n \approx 25{,}8$: **26 parcelas**, a última menor.

> [!sim] Se a dívida fosse 2.500
>
> A parcela de 50 pagaria só o juro, para sempre. Acima disso, a dívida **cresce** mesmo com você pagando em dia. É a armadilha do pagamento mínimo.

## Treine

**1.** $a_n = \frac{1}{2}a_{n-1} + 5$. Qual o empate?

> [!resposta] Ver a resposta
>
> $x = 10$

**2.** $a_n = 2a_{n-1} - 3$, $a_0 = 4$. Ache a fórmula.

> [!resposta] Ver a resposta
>
> Empate 3, distância 1: $a_n = 2^n + 3$

**3.** Juro de 1% ao mês, dívida de R\$ 8.000. Que parcela nunca quita?

> [!resposta] Ver a resposta
>
> **R\$ 80** ou menos: é o juro do mês.
