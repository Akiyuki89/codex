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

## Multiplicar sempre

$a_n = r \cdot a_{n-1}$ dá $a_n = a_0 \cdot r^n$. É a [progressão geométrica](/conceitos/progressao-aritmetica-e-geometrica).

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

## Somar algo que muda

$a_n = a_{n-1} + n$, com $a_0 = 0$: puxando, $a_n = 1 + 2 + \cdots + n = \frac{n(n+1)}{2}$.

Em geral, $a_n = a_{n-1} + f(n)$ é a **soma** de todos os $f$.

## Multiplicar por algo que muda

$a_n = n \cdot a_{n-1}$, com $a_0 = 1$: puxando, $n(n-1)\cdots 1 = n!$.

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
> $5 + 400 = 405$

**2.** $a_0 = 1$ e $a_n = 3a_{n-1} + 1$. Ache a forma fechada.

> [!resposta] Ver a resposta
>
> $3^n + 3^{n-1} + \cdots + 1 = \frac{3^{n+1} - 1}{2}$

**3.** $a_0 = 0$ e $a_n = a_{n-1} + 2n$.

> [!resposta] Ver a resposta
>
> $2 \cdot \frac{n(n+1)}{2} = n(n + 1)$
