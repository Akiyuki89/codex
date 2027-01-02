> [!definicao]
>
> **Resolver** uma recorrência é achar uma **forma fechada**: uma fórmula que dá $a_n$ direto, sem passar pelos anteriores. **Desenrolar** é substituir a regra nela mesma até ver o padrão.

> [!analogia] O novelo
>
> “Quanto você tem na poupança?” “O que eu tinha mês passado, mais 50.” “E mês passado?” “O que eu tinha antes, mais 50.” Puxe o fio até o começo: o que havia no primeiro dia, mais 50 para cada mês. Pronto, não precisa mais do novelo.

```figura
titulo: Puxando o fio de aₙ = aₙ₋₁ + 3
plano: 0 10 0 6
altura: 250
eixos: nenhum
passo: A regra.
retangulo ambar: 0.8 4.3 4.2 1.1
texto ambar: 2.9 4.85 | a₅
retangulo verde: 0.8 3.2 4.2 1.1
texto verde: 2.9 3.75 | a₄ + 3
passo: Troque a₄, depois a₃, depois a₂…
retangulo ambar: 0.8 4.3 4.2 1.1
texto ambar: 2.9 4.85 | a₅
retangulo verde: 0.8 3.2 4.2 1.1
texto verde: 2.9 3.75 | a₄ + 3
retangulo verde: 0.8 2.1 4.2 1.1
texto verde: 2.9 2.65 | a₃ + 3 + 3
retangulo verde: 0.8 1 4.2 1.1
texto verde: 2.9 1.55 | a₂ + 3 + 3 + 3
passo: Até a base: cinco vezes o 3.
retangulo ambar: 0.8 4.3 4.2 1.1
texto ambar: 2.9 4.85 | a₅
retangulo verde: 0.8 3.2 4.2 1.1
texto verde: 2.9 3.75 | a₄ + 3
retangulo verde: 0.8 2.1 4.2 1.1
texto verde: 2.9 2.65 | a₃ + 3 + 3
retangulo verde: 0.8 1 4.2 1.1
texto verde: 2.9 1.55 | a₂ + 3 + 3 + 3
retangulo lilas: 5.8 2.6 3.6 1.4 | a₀ + 5 · 3
```

## Somar sempre

$a_n = a_{n-1} + d$ dá $a_n = a_0 + nd$. É a [progressão aritmética](/conceitos/progressao-aritmetica-e-geometrica).

```conta
Puxe o fio
a_n = a_{n-1} + d | a regra
a_n = (a_{n-2} + d) + d | troque $a_{n-1}$ pela regra dele
a_n = (a_{n-3} + d) + 2d | troque $a_{n-2}$
a_n = a_{n-k} + kd | o padrão: $k$ trocas, $k$ vezes o $d$
a_n = a_0 + nd | com $k = n$ trocas, chegou na base
```

Com $a_0 = 2$ e $d = 3$: $a_5 = 2 + 5 \cdot 3 = 17$. Um por um: 2, 5, 8, 11, 14, **17**.

## Multiplicar sempre

$a_n = r \cdot a_{n-1}$ dá $a_n = a_0 \cdot r^n$. É a [progressão geométrica](/conceitos/progressao-aritmetica-e-geometrica).

```conta
Puxe o fio
a_n = r \cdot a_{n-1} | a regra
a_n = r \cdot (r \cdot a_{n-2}) = r^2 a_{n-2} | troque $a_{n-1}$
a_n = r^3 a_{n-3} | troque $a_{n-2}$: mais um $r$
a_n = r^k a_{n-k} | o padrão
a_n = r^n a_0 | $k = n$: chegou na base
```

Com $a_0 = 5$ e $r = 2$: $a_4 = 5 \cdot 2^4 = 80$. Um por um: 5, 10, 20, 40, **80**.

## Os dois juntos

**$a_n = 2a_{n-1} + 1$, com $a_0 = 0$** (a torre de Hanói).

### 1. Troque uma vez

$2(2a_{n-2} + 1) + 1 = 4a_{n-2} + 2 + 1$

### 2. Mais uma

$8a_{n-3} + 4 + 2 + 1$

### 3. O padrão, depois de $k$ trocas

$2^k a_{n-k} + (2^{k-1} + \cdots + 2 + 1)$

### 4. Vá até a base, $k = n$

$2^n \cdot 0 + (2^n - 1) = 2^n - 1$

A soma $1 + 2 + 4 + \cdots + 2^{n-1}$ vale $2^n - 1$ por este motivo:

```conta
A soma das potências de 2
S = 1 + 2 + \cdots + 2^{n-1} | chame a soma de $S$
2S = 2 + 4 + \cdots + 2^n | dobre cada parcela
2S - S = 2^n - 1 | subtraia: todas as do meio cancelam
S = 2^n - 1 | e sobra só a última menos a primeira
```

## Somar algo que muda

**$a_n = a_{n-1} + n$, com $a_0 = 0$.**

```conta
A sobra muda a cada troca
a_n = a_{n-1} + n | a regra
a_n = a_{n-2} + (n - 1) + n | em $a_{n-1}$, quem se soma é $n - 1$
a_n = a_{n-3} + (n-2) + (n-1) + n | em $a_{n-2}$, é $n - 2$
a_n = a_0 + 1 + 2 + \cdots + n | até a base
a_n = \frac{n(n+1)}{2} | a soma dos primeiros $n$ números
```

Com $n = 4$: 0, 1, 3, 6, **10**, e $\frac{4 \cdot 5}{2} = 10$.

Em geral, $a_n = a_{n-1} + f(n)$ é a **soma** de todos os $f$.

## Multiplicar por algo que muda

**$a_n = n \cdot a_{n-1}$, com $a_0 = 1$.**

```conta
O fator muda a cada troca
a_n = n \cdot a_{n-1} | a regra
a_n = n(n-1) \cdot a_{n-2} | troque $a_{n-1}$ por $(n-1)a_{n-2}$
a_n = n(n-1)(n-2) \cdot a_{n-3} | e de novo
a_n = n(n-1) \cdots 1 \cdot a_0 | até a base, que vale 1
a_n = n! | é o **fatorial**
```

> [!atencao] Simplificar esconde
>
> Se no passo 2 você escrever “$4a_{n-2} + 3$” e no 3, “$8a_{n-3} + 7$”, ainda dá para adivinhar. Mas em contas piores, $4 + 2 + 1$ mostra o padrão, e 7 não mostra nada.

> [!sim] Padrão visto não é padrão provado
>
> Os “$\cdots$” são um palpite educado. Feche com [indução](/conceitos/inducao-matematica): ponha a fórmula na regra e veja se fecha. $2(2^{n-1} - 1) + 1 = 2^n - 1$. Fechou.

## Treine

**1.** $a_0 = 5$ e $a_n = a_{n-1} + 4$. Ache $a_{100}$.

> [!resposta] Ver a resposta
>
> Somar 4, cem vezes: $a_{100} = a_0 + 100 \cdot 4$
>
> $5 + 400 =$ **405**

**2.** $a_0 = 1$ e $a_n = 3a_{n-1} + 1$. Ache a forma fechada.

> [!resposta] Ver a resposta
>
> $a_n = 3^n a_0 + 3^{n-1} + \cdots + 3 + 1$, com $a_0 = 1$: é $S = 1 + 3 + \cdots + 3^n$.
>
> $3S - S = 3^{n+1} - 1$, então $S =$ **$\frac{3^{n+1} - 1}{2}$**.
>
> Confira $n = 2$: 1, 4, 13, e $\frac{27 - 1}{2} = 13$.

**3.** $a_0 = 0$ e $a_n = a_{n-1} + 2n$.

> [!resposta] Ver a resposta
>
> $a_n = 2 + 4 + \cdots + 2n = 2(1 + 2 + \cdots + n)$
>
> $2 \cdot \frac{n(n+1)}{2} =$ **$n(n + 1)$**
>
> Confira $n = 3$: $2 + 4 + 6 = 12 = 3 \cdot 4$.
