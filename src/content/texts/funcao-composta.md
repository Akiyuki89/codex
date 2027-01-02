> [!definicao]
>
> A **função composta** liga duas funções em sequência: o que **sai** da primeira **entra** na segunda. Escreve-se $f(g(x))$ ou $(f \circ g)(x)$.

> [!analogia] Meia e sapato
>
> Calçar a meia é uma função, e calçar o sapato é outra. Feitas nessa ordem, dá certo. Na ordem contrária, você sai com a meia por cima do sapato. As duas etapas são as mesmas, e o resultado muda. Com funções é igual.

```figura
titulo: Duas máquinas em fila: soma 3, depois eleva ao quadrado
plano: 0 14 0 6
altura: igual
eixos: nenhum
passo: Entra o 2 na primeira máquina, g(x) = x + 3.
retangulo verde: 2.4 1.8 3 2.4 | x + 3
retangulo lilas: 8.6 1.8 3 2.4 | x²
seta neutro: 1.2 3 2.2 3
ponto neutro: 0.8 3 | 2
passo: Sai o 5, que segue direto para a segunda, f(x) = x².
retangulo verde: 2.4 1.8 3 2.4 | x + 3
retangulo lilas: 8.6 1.8 3 2.4 | x²
seta neutro: 5.6 3 8.4 3
ponto ambar: 7 3 | 5 @ 7 4
passo: Sai o 25. Então f(g(2)) = 25.
retangulo verde: 2.4 1.8 3 2.4 | x + 3
retangulo lilas: 8.6 1.8 3 2.4 | x²
seta neutro: 11.8 3 12.8 3
ponto ambar: 13.2 3 | 25
passo: Troque a ordem: 2² = 4, e 4 + 3 = 7. Outro resultado.
retangulo lilas: 2.4 1.8 3 2.4 | x²
retangulo verde: 8.6 1.8 3 2.4 | x + 3
seta neutro: 5.6 3 8.4 3
ponto erro: 7 3 | 4 @ 7 4
ponto erro: 13.2 3 | 7
```

## Leia de dentro para fora

$$
(\lilas{f} \circ \verde{g})(x) = \lilas{f}(\verde{g(x)})
$$

O sinal $\circ$ se lê “**bola**”: “f bola g”. A escrita engana, porque o $f$ vem primeiro, e quem age primeiro é a $g$, que está **encostada no $x$**.

## Calcular a fórmula

Com $f(x) = x^2$ e $g(x) = x + 3$. Ponha a $g$ inteira no lugar do $x$ da $f$:

```conta
$f(g(x))$: soma 3, depois eleva
f(\verde{g(x)}) = f(\verde{x + 3}) | troque $g(x)$ pela fórmula dela
= (\verde{x + 3})^2 | a $f$ eleva ao quadrado **tudo** o que entrou
= x^2 + 2 \cdot 3x + 9 | quadrado da soma
= x^2 + 6x + 9 | em $x = 2$: $4 + 12 + 9 = 25$, como na figura
```

Agora na outra ordem:

```conta
$g(f(x))$: eleva, depois soma 3
g(\lilas{f(x)}) = g(\lilas{x^2}) | agora quem entra é o $x^2$
= \lilas{x^2} + 3 | a $g$ soma 3
x = 2: \; 4 + 3 = 7 | a outra resposta da figura
```

São funções diferentes. Em geral, $f \circ g \neq g \circ f$.

> [!nao] Esquecer os parênteses
>
> $f(x + 3)$ com $f(x) = x^2$ é $(x + 3)^2$, e não $x + 3^2$. O que entra, entra **inteiro**.

## Um caso de loja

Uma loja dá **20% de desconto** e também um **cupom de R\$ 30**. O preço é R\$ 200. Em que ordem vale mais a pena?

$$
d(x) = 0,80x \qquad c(x) = x - 30
$$

- Desconto e depois cupom: $c(d(200)) = 160 - 30 = 130$.
- Cupom e depois desconto: $d(c(200)) = 0,80 \cdot 170 = 136$.

Primeiro o desconto, depois o cupom. A diferença é sempre de R\$ 6, porque no segundo caso o cupom também “sofre” o desconto de 20%:

```conta
De onde sai a diferença
d(c(x)) = 0,80(x - 30) = 0,80x - 24 | cupom primeiro: o desconto pega o 30 também
c(d(x)) = 0,80x - 30 | desconto primeiro: o cupom vale inteiro
(0,80x - 24) - (0,80x - 30) = -24 + 30 | subtraia: o $0,80x$ some
= 6 | 20% de 30, seja qual for o preço
```

## O domínio da composta

São **duas** catracas. O $x$ precisa ser aceito pela $g$, e o resultado precisa ser aceito pela $f$.

Com $f(x) = \sqrt{x}$ e $g(x) = 4 - x$, a $g$ aceita tudo. Mas a raiz exige $4 - x \ge 0$, ou seja, $x \le 4$.

> [!atencao] Não olhe só para a fórmula final
>
> Com $f(x) = x^2$ e $g(x) = \sqrt{x}$, a composta $f(g(x)) = (\sqrt{x})^2$ vira $x$. Parece aceitar qualquer número, mas a primeira catraca, $\sqrt{x}$, já barrou os negativos. O domínio é $x \ge 0$.

## Desmontar uma composta

No Cálculo, o mais importante é o caminho contrário: olhar para uma função e ver as máquinas dentro dela. Pergunte: **qual conta eu faria por último?** Essa é a de fora.

| Função | De dentro | De fora |
| --- | --- | --- |
| $(3x + 1)^5$ | $3x + 1$ | $x^5$ |
| $\sqrt{x^2 + 9}$ | $x^2 + 9$ | $\sqrt{x}$ |
| $2^{x - 4}$ | $x - 4$ | $2^x$ |
| $\log(x^2)$ | $x^2$ | $\log x$ |

## Indo mais fundo: repetir a mesma função

Dá para ligar uma máquina nela mesma. Com $f(x) = 2x + 1$:

```conta
A máquina ligada nela mesma
f(f(x)) = 2(\verde{2x + 1}) + 1 | o resultado entra de novo
= 4x + 2 + 1 = 4x + 3 | abra e junte
f(f(f(x))) = 2(\verde{4x + 3}) + 1 | mais uma volta
= 8x + 6 + 1 = 8x + 7 | 2, 4, 8 na frente; 1, 3, 7 no fim
```

O padrão aparece: aplicando $n$ vezes, sai $2^n x + (2^n - 1)$. Repetir uma função é o que faz o juro composto mês a mês, e é como se estuda uma população ano a ano.

E três funções? A ordem importa, mas o **agrupamento** não:

$$
(f \circ g) \circ h = f \circ (g \circ h)
$$

Os dois lados dizem a mesma coisa: aplique $h$, depois $g$, depois $f$.

## Treine

**1.** Com $f(x) = 3x - 1$ e $g(x) = x^2$, ache $f(g(2))$ e $g(f(2))$.

> [!resposta] Ver a resposta
>
> $g(2) = 2^2 = 4$, e $f(4) = 3 \cdot 4 - 1$: $f(g(2))$ = **11**.
>
> $f(2) = 3 \cdot 2 - 1 = 5$, e $g(5) = 5^2$: $g(f(2))$ = **25**.

**2.** Com $f(x) = \frac{1}{x}$ e $g(x) = x - 2$, ache $f(g(x))$ e o domínio.

> [!resposta] Ver a resposta
>
> Ponha $x - 2$ no lugar do $x$ de $\frac{1}{x}$: $f(g(x)) = \frac{1}{x - 2}$.
>
> A $g$ aceita tudo, mas a $f$ não aceita zero: $x - 2 \ne 0$.
>
> **$\frac{1}{x - 2}$, com $x \neq 2$**.

**3.** Se $f(g(x)) = 6x + 7$ e $f(x) = 2x + 1$, quem é $g$?

> [!resposta] Ver a resposta
>
> A $f$ dobra o que entra e soma 1: $2 \cdot g(x) + 1 = 6x + 7$.
>
> Tire 1: $2 \cdot g(x) = 6x + 6$. Divida por 2: **$g(x) = 3x + 3$**.
>
> Prova: $2(3x + 3) + 1 = 6x + 7$.
