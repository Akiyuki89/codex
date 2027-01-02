> [!definicao]
>
> Se $f$ leva $a$ em $b$, a inversa traz $b$ de volta para $a$. A inclinação de uma é **1 dividido** pela da outra:

$$
(f^{-1})'(\lilas{b}) = \frac{1}{f'(\verde{a})} \qquad\text{com } f(\verde{a}) = \lilas{b}
$$

> [!analogia] Reais por dólar, dólares por real
>
> Se 1 dólar compra 5 reais, a taxa é 5. Quem pergunta ao contrário, quanto 1 real compra em dólar, recebe $\frac{1}{5}$. É a **mesma** relação vista do outro lado. Trocar quem pergunta inverte a taxa.

```figura
titulo: O espelho troca “sobe” por “anda”
plano: -1 6 -1 6
altura: igual
curva neutro: x
passo: Em x², no ponto (2, 4), a inclinação é 4.
curva verde: x^2 0 2.45
ponto verde: 2 4 | (2, 4) @ 1.2 4.3
segmento ambar: 1.6 2.4 2.4 5.6
passo: Na inversa, √x, o ponto espelhado é (4, 2). Inclinação 1/4.
curva verde: x^2 0 2.45
ponto verde: 2 4 | (2, 4) @ 1.2 4.3
curva lilas: raiz(x) 0 6
ponto lilas: 4 2 | (4, 2) @ 4.4 1.4
segmento ambar: 2.4 1.6 5.6 2.4
```

## Usar em um ponto

**$f(x) = x^3 + x$. Quanto é $(f^{-1})'(10)$?** Não dá para achar a fórmula da inversa. E nem precisa.

```conta
Voltar, derivar, inverter
x^3 + x = 10 \Rightarrow x = 2 | quem dá 10? Teste: $8 + 2 = 10$. Então $f^{-1}(10) = 2$
f'(x) = 3x^2 + 1 | derive a original
f'(2) = 3 \cdot 4 + 1 = 13 | avalie na **entrada**, 2
(f^{-1})'(10) = \frac{1}{13} \approx 0,077 | inverta
```

Confira: $f(2,01) = 8,120601 + 2,01 = 10,130601$. A entrada mudou $0,01$ quando a saída mudou $0,1306$: $\frac{0,01}{0,1306} \approx 0,0766$.

> [!nao] Avaliar no ponto errado
>
> $f'(10)$ não serve para nada aqui. O 10 é a **saída** da original. Volte primeiro à entrada, 2.

## As inversas trigonométricas

| Função | Derivada |
| --- | --- |
| $\arcsen x$ | $\dfrac{1}{\sqrt{1 - x^2}}$ |
| $\arccos x$ | $-\dfrac{1}{\sqrt{1 - x^2}}$ |
| $\arctg x$ | $\dfrac{1}{1 + x^2}$ |

Repare: a derivada de uma função **trigonométrica** virou uma fração **sem trigonometria**. É por isso que, nas integrais, frações simples dão arco tangente de resposta.

## De onde vem a do arco tangente

```conta
A derivada de $\arctg x$
y = \arctg x \Rightarrow \tg y = x | desfaça: $y$ é o ângulo que tem tangente $x$
\sec^2 y \cdot y' = 1 | derive os dois lados; à esquerda, cadeia
y' = \frac{1}{\sec^2 y} | isole
= \frac{1}{1 + \tg^2 y} | identidade: $\sec^2 y = 1 + \tg^2 y$
= \frac{1}{1 + x^2} | $\tg y$ é o próprio $x$
x = 2: \; \frac{1}{1 + 4} = 0,2 | usando em $x = 2$
```

## E a do arco seno

Um triângulo ajuda. Se $\operatorname{sen} y = x$, desenhe hipotenusa 1 e cateto oposto $x$. O outro cateto é $\sqrt{1 - x^2}$, que é o $\cos y$:

```figura
titulo: O triângulo do arco seno
plano: -1 6 -0.9 3.8
altura: igual
eixos: nenhum
poligono neutro: 0 0 4 0 4 3
arco ambar: 0 0 0.9 0 36.87
texto ambar: 1.35 0.42 | y
texto verde: 4.4 1.5 | x
texto neutro: 1.7 1.9 | 1
texto lilas: 2 -0.55 | √(1 − x²)
```

```conta
A derivada de $\arcsen x$
\sen y = x | desfaça: $y$ é o ângulo que tem seno $x$
\cos y \cdot y' = 1 | derive os dois lados, com cadeia
y' = \frac{1}{\cos y} | isole
\cos y = \sqrt{1 - \sen^2 y} = \sqrt{1 - x^2} | Pitágoras no triângulo; entre $-90°$ e $90°$, o cosseno não é negativo
y' = \frac{1}{\sqrt{1 - x^2}} | em $x = 0,6$: $\frac{1}{0,8} = 1,25$
```

## Com algo dentro

- $(\arctg 3x)' = \frac{3}{1 + 9x^2}$
- $(\arcsen(x^2))' = \frac{2x}{\sqrt{1 - x^4}}$

Na primeira: por fora, $\frac{1}{1 + (\ldots)^2} = \frac{1}{1 + (3x)^2} = \frac{1}{1 + 9x^2}$. Por dentro, 3. Na segunda: $\frac{1}{\sqrt{1 - (x^2)^2}}$, vezes $2x$.

> [!nao] $f^{-1}$ não é $\frac{1}{f}$
>
> $\operatorname{sen}^{-1} x$ na calculadora é o arco seno. A regra fala de **inclinações** que se invertem, não da função.

> [!atencao] Onde a original é plana, a inversa fica em pé
>
> Se $f'(a) = 0$, a inversa não tem derivada em $b$. O arco seno dispara em $x = 1$, onde o seno está no topo.

## Indo mais fundo: a prova em uma linha

A inversa desfaz a função: $f^{-1}(f(x)) = x$. Derive os dois lados, com a cadeia:

$$
(f^{-1})'(f(x)) \cdot f'(x) = 1
$$

Divida por $f'(x)$: $(f^{-1})'(f(x)) = \frac{1}{f'(x)}$. Com $f(x) = x^2$ em $x = 2$: $f'(2) = 4$, e a inversa, $\sqrt{x}$, tem em 4 a derivada $\frac{1}{2\sqrt{4}} = \frac{1}{4}$. Na escrita de Leibniz, fica quase uma piada:

$$
\frac{dx}{dy} = \frac{1}{\;\frac{dy}{dx}\;}
$$

## Treine

**1.** $f(2) = 7$ e $f'(2) = 4$. Quanto é $(f^{-1})'(7)$?

> [!resposta] Ver a resposta
>
> $f(2) = 7$, então $f^{-1}(7) = 2$. A inclinação da original ali é $f'(2) = 4$.
>
> Inverta: **$\frac{1}{4}$**.

**2.** Derive $x \arctg x$.

> [!resposta] Ver a resposta
>
> Produto: $f = x$, $f' = 1$; $g = \arctg x$, $g' = \frac{1}{1 + x^2}$.
>
> $$
> 1 \cdot \arctg x + x \cdot \frac{1}{1 + x^2} = \arctg x + \frac{x}{1 + x^2}
> $$

**3.** Quanto é a derivada de $\arcsen x + \arccos x$? O que isso conta?

> [!resposta] Ver a resposta
>
> $\frac{1}{\sqrt{1 - x^2}} - \frac{1}{\sqrt{1 - x^2}} = 0$.
>
> Derivada zero: a soma é **constante**. Em $x = 0$ ela vale $0 + \frac{\pi}{2}$. Então vale sempre $\frac{\pi}{2}$, porque os dois ângulos são complementares.
