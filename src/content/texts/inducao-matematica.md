> [!definicao]
>
> A **indução** prova que uma afirmação vale para **todos** os números naturais com dois passos: mostrar que vale para o **primeiro** e que, sempre que vale para um, vale para o **próximo**.

> [!analogia] A fileira de dominós
>
> Você quer garantir que infinitos dominós vão cair. Empurrar um por um não acaba nunca. Basta garantir duas coisas: o **primeiro cai**, e **cada um derruba o seguinte**. Com as duas, nenhum fica de pé. Tire uma delas, e a garantia some.

```figura
titulo: Um derruba o outro
plano: 0 11 -1 4
altura: 220
eixos: nenhum
passo: Todos em pé. Nada foi provado ainda.
retangulo neutro: 1 0 0.4 2.4
retangulo neutro: 2.6 0 0.4 2.4
retangulo neutro: 4.2 0 0.4 2.4
retangulo neutro: 5.8 0 0.4 2.4
retangulo neutro: 7.4 0 0.4 2.4
texto neutro: 9.5 1.2 | …
passo: Base: o primeiro cai.
poligono verde: 1 0 1.35 0.2 2.85 2 2.5 1.8 | 1 @ 1.2 -0.6
retangulo neutro: 2.6 0 0.4 2.4
retangulo neutro: 4.2 0 0.4 2.4
retangulo neutro: 5.8 0 0.4 2.4
retangulo neutro: 7.4 0 0.4 2.4
texto neutro: 9.5 1.2 | …
passo: Passo: se o k cai, ele derruba o k + 1.
retangulo neutro: 1 0 0.4 2.4
poligono lilas: 4.2 0 4.55 0.2 6.05 2 5.7 1.8 | k @ 4.4 -0.6
retangulo neutro: 2.6 0 0.4 2.4
retangulo ambar: 5.8 0 0.4 2.4 | k + 1 @ 6 -0.6
retangulo neutro: 7.4 0 0.4 2.4
texto neutro: 9.5 1.2 | …
passo: Os dois juntos: todos caem, sem exceção.
poligono verde: 1 0 1.35 0.2 2.85 2 2.5 1.8
poligono verde: 2.6 0 2.95 0.2 4.45 2 4.1 1.8
poligono verde: 4.2 0 4.55 0.2 6.05 2 5.7 1.8
poligono verde: 5.8 0 6.15 0.2 7.65 2 7.3 1.8
poligono verde: 7.4 0 7.75 0.2 9.25 2 8.9 1.8
texto verde: 10.2 1.2 | …
```

## O roteiro

Chame de $P(n)$ a afirmação sobre o número $n$.

1. **Base.** Mostre que $P(1)$ é verdade (ou $P(0)$, ou onde começar).
2. **Hipótese.** Suponha que $P(k)$ é verdade para **um** $k$ qualquer.
3. **Passo.** Usando a hipótese, mostre que $P(k + 1)$ também é.
4. **Conclusão.** $P(n)$ vale para todo $n$ a partir da base.

$$
P(1) \;\Rightarrow\; P(2) \;\Rightarrow\; P(3) \;\Rightarrow\; P(4) \;\Rightarrow\; \cdots
$$

> [!atencao] Supor não é trapacear?
>
> Parece que se assume o que se quer provar, mas não. Supõe-se para **um** número, para ver se ele empurra o **próximo**. É como dizer “se este dominó cair, ele alcança o outro?”, sem afirmar que ele já caiu.

## Uma prova completa

**Mostre que a soma dos $n$ primeiros ímpares é $n^2$:** $1 + 3 + 5 + \cdots + (2n - 1) = n^2$.

Primeiro, desconfie com números: $1 = 1^2$. $1 + 3 = 2^2$. $1 + 3 + 5 = 3^2$. Parece bom.

**Base, $n = 1$.** O lado esquerdo é $1$, e o direito, $1^2 = 1$. Vale.

**Hipótese.** Para algum $k$:

$$
1 + 3 + \cdots + (2k - 1) = \verde{k^2}
$$

**Passo.** Queremos chegar em $(k + 1)^2$. Some o próximo ímpar, $2k + 1$:

```conta
De $k$ para $k + 1$
2(k + 1) - 1 = 2k + 1 | o próximo ímpar: $k + 1$ no lugar de $n$ em $2n - 1$
\verde{1 + 3 + \cdots + (2k - 1)} + (2k + 1) | a soma, com um termo a mais
= \verde{k^2} + 2k + 1 | o pedaço verde vale $k^2$, **pela hipótese**
= (k + 1)^2 | quadrado da soma: é a fórmula com $k + 1$
k = 3: \; \verde{1 + 3 + 5} + 7 = \verde{9} + 7 = 16 = 4^2 | o mesmo passo, com números
```

Era o que faltava. Vale para todo $n \ge 1$. $\blacksquare$

O quadradinho no fim quer dizer “provado”.

```figura
titulo: Cada ímpar completa o próximo quadrado
plano: -0.6 6.6 -0.4 4.4
altura: igual
eixos: nenhum
passo: 1 quadrado: 1².
retangulo verde: 1 0 1 1 | 1 @ 1.5 0.5
passo: Mais 3 em volta: 2².
retangulo neutro: 1 0 1 1 | 1 @ 1.5 0.5
poligono lilas: 2 0 3 0 3 2 1 2 1 1 2 1 | 3 @ 2.5 1.5
passo: Mais 5: 3².
retangulo neutro: 1 0 2 2 | 4 @ 2 1
poligono ambar: 3 0 4 0 4 3 1 3 1 2 3 2 | 5 @ 3.5 2.5
passo: Mais 7: 4². Para ir de k² a (k+1)², faltam sempre 2k + 1.
retangulo neutro: 1 0 3 3 | 9 @ 2.5 1.5
poligono verde: 4 0 5 0 5 4 1 4 1 3 4 3 | 7 @ 4.5 3.5
```

## Funciona com divisibilidade

**Mostre que $4^n - 1$ é divisível por 3.**

**Base:** $4^1 - 1 = 3$. Vale.

**Passo:** suponha que $4^k - 1 = 3m$, ou seja, $4^k = 3m + 1$. Então:

```conta
O passo
4^{k+1} - 1 = 4 \cdot 4^k - 1 | separe um fator 4, para usar a hipótese
= 4(3m + 1) - 1 | troque $4^k$
= 12m + 4 - 1 = 12m + 3 | distribua e junte
= 3(4m + 1) | 3 vezes um inteiro
k = 2: \; 15 = 3 \cdot 5 \;\to\; 63 = 3 \cdot (4 \cdot 5 + 1) | com números: de $4^2 - 1$ a $4^3 - 1$
```

É múltiplo de 3. $\blacksquare$

## E com desigualdades

**Mostre que $2^n > n$ para todo $n \ge 1$.**

**Base:** $2 > 1$. **Passo:** se $2^k > k$, dobre:

```conta
O passo
2^{k+1} = 2 \cdot 2^k | separe um fator 2
2 \cdot 2^k > 2k | hipótese, $2^k > k$, com os dois lados dobrados
2k = k + k \ge k + 1 | porque $k \ge 1$
2^{k+1} > k + 1 | junte a corrente: é a afirmação com $k + 1$
```

$\blacksquare$ Com números: $2^3 = 8 > 3$, então $2^4 = 16 > 6 \ge 4$.

## Quando a prova é falsa

> [!nao] Esquecer a base
>
> “$n = n + 1$ para todo $n$.” O passo funciona: se $k = k + 1$, some 1 e sai $k + 1 = k + 2$. Os dominós se empurram perfeitamente. Só que nenhum caiu: a base, $1 = 2$, é falsa.

> [!nao] O passo que falha em um lugar só
>
> “Todos os cavalos têm a mesma cor.” Com 1 cavalo, vale. Dado um grupo de $k + 1$, tire o primeiro: os outros $k$ são iguais. Tire o último: idem. Logo, todos iguais. O furo está em ir de **1 para 2**: com dois cavalos, os dois grupos não têm **ninguém em comum**. O segundo dominó não é alcançado.

## Indo mais fundo: indução forte

Às vezes, para derrubar o $k + 1$, não basta o vizinho. É preciso a força de **todos** os que já caíram. Na **indução forte**, supõe-se que vale de 1 **até** $k$.

**Mostre que todo inteiro a partir de 2 é primo ou produto de primos.**

**Base:** 2 é primo.

**Passo:** suponha que vale para todos de 2 até $k$, e olhe o $k + 1$.

- Se ele é primo, acabou.
- Se não é, $k + 1 = a \cdot b$, com $a$ e $b$ entre 2 e $k$. Pela hipótese, os dois são produtos de primos. Então o produto deles também é. $\blacksquare$

Com $k + 1 = 60$: $60 = 6 \cdot 10$. Já se sabe que $6 = 2 \cdot 3$ e $10 = 2 \cdot 5$. Então $60 = 2 \cdot 3 \cdot 2 \cdot 5$.

A hipótese comum só falaria do $k$, e ele não ajuda em nada a fatorar o $k + 1$.

Quem já viu **recursão** em programação reconhece o desenho: um caso base e um passo que confia no caso menor. São a mesma ideia. A indução **prova**, e a recursão **calcula**.

## Treine

**1.** Prove que $1 + 2 + \cdots + n = \frac{n(n + 1)}{2}$.

> [!resposta] Ver a resposta
>
> **Base:** $1 = \frac{1 \cdot 2}{2}$.
>
> **Passo:** some $k + 1$ à hipótese.
>
> $$
> \frac{k(k + 1)}{2} + (k + 1) = \frac{k(k + 1) + 2(k + 1)}{2} = \frac{(k + 1)(k + 2)}{2}
> $$
>
> É a fórmula com $k + 1$ no lugar de $n$.

**2.** Prove que $n^3 - n$ é divisível por 3.

> [!resposta] Ver a resposta
>
> **Base:** $1 - 1 = 0$, divisível.
>
> **Passo:** abra o cubo.
>
> $$
> (k + 1)^3 - (k + 1) = k^3 + 3k^2 + 3k + 1 - k - 1
> $$
>
> $$
> = (k^3 - k) + 3(k^2 + k)
> $$
>
> O primeiro pedaço é múltiplo de 3 pela hipótese, e o segundo, por ter o 3 na frente.

**3.** A partir de que número $2^n > n^2$ passa a valer sempre?

> [!resposta] Ver a resposta
>
> Teste $2^n$ contra $n^2$. Em 2: $4 = 4$. Em 3: $8 < 9$. Em 4: $16 = 16$. Em 5: $32 > 25$.
>
> Vale de **5** em diante, e a base é $n = 5$.
>
> **Passo:** $2^{k+1} = 2 \cdot 2^k > 2k^2$. Falta $2k^2 \ge (k + 1)^2$, ou $k^2 - 2k - 1 \ge 0$.
>
> Isso é $(k - 1)^2 \ge 2$, verdade para todo $k \ge 3$.
