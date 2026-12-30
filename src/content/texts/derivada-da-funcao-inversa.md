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

### 1. Quem dá 10?

$x^3 + x = 10$ em $x = 2$

### 2. Derive a original

$f'(x) = 3x^2 + 1$

### 3. Avalie em 2

$f'(2) = 13$

### 4. Inverta

$(f^{-1})'(10) = \frac{1}{13}$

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

Se $y = \arctg x$, então $\tg y = x$. Derive os dois lados, com cadeia à esquerda:

$$
\sec^2 y \cdot y' = 1 \quad\Rightarrow\quad y' = \frac{1}{\sec^2 y} = \frac{1}{1 + \tg^2 y} = \frac{1}{1 + x^2}
$$

A identidade $\sec^2 = 1 + \tg^2$ fez o último passo.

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

$$
\cos y \cdot y' = 1 \quad\Rightarrow\quad y' = \frac{1}{\cos y} = \frac{1}{\sqrt{1 - x^2}}
$$

## Com algo dentro

- $(\arctg 3x)' = \frac{3}{1 + 9x^2}$
- $(\arcsen(x^2))' = \frac{2x}{\sqrt{1 - x^4}}$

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

Isole, e acabou. Na escrita de Leibniz, fica quase uma piada:

$$
\frac{dx}{dy} = \frac{1}{\;\frac{dy}{dx}\;}
$$

## Treine

**1.** $f(2) = 7$ e $f'(2) = 4$. Quanto é $(f^{-1})'(7)$?

> [!resposta] Ver a resposta
>
> $\frac{1}{4}$.

**2.** Derive $x \arctg x$.

> [!resposta] Ver a resposta
>
> $\arctg x + \frac{x}{1 + x^2}$.

**3.** Quanto é a derivada de $\arcsen x + \arccos x$? O que isso conta?

> [!resposta] Ver a resposta
>
> Zero. A soma é **constante**: vale sempre $\frac{\pi}{2}$, porque os dois ângulos são complementares.
