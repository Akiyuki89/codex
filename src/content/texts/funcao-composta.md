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

$$
f(\verde{g(x)}) = (\verde{x + 3})^2 = x^2 + 6x + 9
$$

Agora na outra ordem:

$$
g(\lilas{f(x)}) = \lilas{x^2} + 3
$$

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

$$
0,80(x - 30) - (0,80x - 30) = 6
$$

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

$$
f(f(x)) = 2(2x + 1) + 1 = 4x + 3 \qquad f(f(f(x))) = 8x + 7
$$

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
> $f(g(2)) = f(4) = 11$. $g(f(2)) = g(5) = 25$.

**2.** Com $f(x) = \frac{1}{x}$ e $g(x) = x - 2$, ache $f(g(x))$ e o domínio.

> [!resposta] Ver a resposta
>
> $f(g(x)) = \frac{1}{x - 2}$, com $x \neq 2$.

**3.** Se $f(g(x)) = 6x + 7$ e $f(x) = 2x + 1$, quem é $g$?

> [!resposta] Ver a resposta
>
> $2 \cdot g(x) + 1 = 6x + 7$, então $g(x) = 3x + 3$.
