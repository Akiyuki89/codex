> [!definicao]
>
> **Teorema mestre** (versão de bolso): seja $T(n) = a\,T(n/b) + \Theta(n^d)$, com $a \ge 1$, $b > 1$. Chame $c = \log_b a$. Então $T(n)$ é $\Theta(n^c)$ se $d < c$; $\Theta(n^d \log n)$ se $d = c$; $\Theta(n^d)$ se $d > c$.

> [!analogia] Cabo de guerra
>
> De um lado, as **folhas**: um exército de problemas minúsculos. Do outro, a **raiz**: o trabalho de juntar tudo no fim. $c$ é a força das folhas, $d$ é a força da raiz. O mais forte arrasta o total. Se empatam, **todos** os andares puxam juntos, e o log conta quantos são.

```figura
titulo: Quem puxa mais?
plano: 0 10 0 5.4
altura: 230
eixos: nenhum
passo: d < c: os andares crescem, mandam as folhas.
retangulo verde: 4 4 2 0.9 | raiz
retangulo verde: 2.6 2.7 4.8 0.9
retangulo ambar: 0.8 1.4 8.4 0.9 | folhas
passo: d = c: todos iguais, conte os andares.
retangulo ambar: 2.2 4 5.6 0.9 | raiz
retangulo ambar: 2.2 2.7 5.6 0.9
retangulo ambar: 2.2 1.4 5.6 0.9 | folhas
passo: d > c: os andares encolhem, manda a raiz.
retangulo ambar: 0.8 4 8.4 0.9 | raiz
retangulo verde: 2.6 2.7 4.8 0.9
retangulo verde: 4 1.4 2 0.9 | folhas
```

## Usar em três passos

**$T(n) = 8T(n/2) + n^2$.**

### 1. Leia $a$, $b$ e $d$

$a = 8$, $b = 2$, $d = 2$

### 2. Calcule $c = \log_b a$

$\log_2 8 = 3$

### 3. Compare

$d = 2 < 3 = c$: ganham as folhas. $T(n) = \Theta(n^3)$

```conta
Confira somando os andares, com $n = 8$
1 \cdot 8^2 = 64 | andar 0: um problema de tamanho 8
8 \cdot 4^2 = 128 | andar 1: oito de tamanho 4
64 \cdot 2^2 = 256 | andar 2: 64 de tamanho 2
512 \cdot 1^2 = 512 | andar 3: $8^3 = 512$ **folhas**
64 + 128 + 256 + 512 = 960 | as folhas são mais da metade do total
960 < 2 \cdot 8^3 = 1.024 | o total fica entre $n^3$ e $2n^3$
```

## Uma coleção

| Recorrência | $c$ e $d$ | Resposta |
| --- | --- | --- |
| $T(n/2) + 1$ | 0 e 0 | $\log n$ |
| $2T(n/2) + n$ | 1 e 1 | $n \log n$ |
| $4T(n/2) + n$ | 2 e 1 | $n^2$ |
| $3T(n/2) + n$ | 1,585 e 1 | $n^{1{,}585}$ |
| $2T(n/2) + n^2$ | 1 e 2 | $n^2$ |
| $7T(n/2) + n^2$ | 2,81 e 2 | $n^{2{,}81}$ |

A última é o truque de Strassen para multiplicar matrizes com 7 produtos em vez de 8.

## De onde vem

O andar $k$ tem $a^k$ problemas de tamanho $\frac{n}{b^k}$, cada um custando $\left(\frac{n}{b^k}\right)^d$. O andar inteiro:

```conta
O custo do andar $k$
a^k \cdot \left(\frac{n}{b^k}\right)^d | quantos problemas, vezes o custo de cada um
= a^k \cdot \frac{n^d}{(b^k)^d} | o expoente vale para cima e para baixo
= a^k \cdot \frac{n^d}{(b^d)^k} | trocar a ordem dos expoentes não muda: $b^{kd}$
= n^d \left(\frac{a}{b^d}\right)^k | junte as duas potências de $k$
```

É uma progressão geométrica de razão $\frac{a}{b^d}$. Razão **maior** que 1: cresce, ganha o último andar, com $a^{\log_b n} = n^{\log_b a}$ folhas. Razão **1**: tudo igual, vezes o número de andares. Razão **menor** que 1: ganha o primeiro. São os três casos.

```conta
A razão decide, e ela compara $c$ com $d$
\frac{a}{b^d} > 1 | os andares crescem
a > b^d | multiplique por $b^d$
\log_b a > d | tire o $\log_b$ dos dois lados
c > d | é o caso das **folhas**; com $=$ e $<$, saem os outros dois
```

```conta
Quantas são as folhas
k = \log_b n | o número de cortes até o tamanho 1
a^{\log_b n} | cada corte multiplica por $a$
\log_b\!\left(a^{\log_b n}\right) = \log_b n \cdot \log_b a | tire o $\log_b$ de uma
\log_b\!\left(n^{\log_b a}\right) = \log_b a \cdot \log_b n | e da outra: o mesmo valor
a^{\log_b n} = n^{\log_b a} = n^c | logs iguais, números iguais
```

Os outros dois casos, com $n = 8$:

```conta
Empate e raiz
2T(n/2) + n: \; 8 + 8 + 8 + 8 | razão $\frac{2}{2^1} = 1$: todos iguais
= 8 \cdot 4 = 32 | um andar vezes o número de andares
2T(n/2) + n^2: \; 64 + 32 + 16 + 8 | razão $\frac{2}{2^2} = \frac12$: encolhem
= 120 < 2 \cdot 64 | menos que **o dobro do primeiro**: a raiz manda
```

## Quando ele não serve

- Pedaços de tamanhos **diferentes**: $T(n/3) + T(2n/3) + n$.
- Tirar em vez de dividir: $T(n - 1) + n$. Aí, [desenrole](/conceitos/desenrolar-uma-recorrencia).
- $a$ que muda com $n$.
- Custo que não é potência, como $n \log n$ em um empate: precisa da versão completa.

> [!atencao] Não confunda $a$ com $b$
>
> $a$ é **quantos** pedaços; $b$ é **por quanto** se divide. Em $4T(n/2)$, são 4 pedaços, cada um com a **metade**. Eles se sobrepõem? Não importa: a conta é a mesma.

## Treine

**1.** $T(n) = 9T(n/3) + n$?

> [!resposta] Ver a resposta
>
> $a = 9$, $b = 3$, $d = 1$.
>
> $c = \log_3 9 = 2$, porque $3^2 = 9$.
>
> $d = 1 < 2$: folhas. **$\Theta(n^2)$**

**2.** $T(n) = T(n/2) + n$?

> [!resposta] Ver a resposta
>
> $a = 1$, $b = 2$, $d = 1$.
>
> $c = \log_2 1 = 0$, porque $2^0 = 1$.
>
> $d = 1 > 0$: raiz. **$\Theta(n)$**

**3.** $T(n) = 4T(n/2) + n^2$?

> [!resposta] Ver a resposta
>
> $a = 4$, $b = 2$, $d = 2$.
>
> $c = \log_2 4 = 2$, igual ao $d$: empate.
>
> **$\Theta(n^2 \log n)$**
