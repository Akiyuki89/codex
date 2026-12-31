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

$$
n^d \left( \frac{a}{b^d} \right)^k
$$

É uma progressão geométrica de razão $\frac{a}{b^d}$. Razão **maior** que 1: cresce, ganha o último andar, com $a^{\log_b n} = n^{\log_b a}$ folhas. Razão **1**: tudo igual, vezes o número de andares. Razão **menor** que 1: ganha o primeiro. São os três casos.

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
> $c = 2 > 1$: $\Theta(n^2)$

**2.** $T(n) = T(n/2) + n$?

> [!resposta] Ver a resposta
>
> $c = 0 < 1$: $\Theta(n)$

**3.** $T(n) = 4T(n/2) + n^2$?

> [!resposta] Ver a resposta
>
> $c = 2 = d$: $\Theta(n^2 \log n)$
