> [!definicao]
>
> Quando há $\sqrt{a^2 - x^2}$, $\sqrt{a^2 + x^2}$ ou $\sqrt{x^2 - a^2}$, troque $x$ por uma **função trigonométrica**. A identidade certa faz a raiz **sumir**.

> [!analogia] Reconhecer o triângulo
>
> $\sqrt{25 - x^2}$ parece uma raiz qualquer. Mas é [Pitágoras](/conceitos/teorema-de-pitagoras): o cateto de um triângulo com hipotenusa 5 e outro cateto $x$. A raiz é um **triângulo disfarçado**. Pare de brigar com ela e passe a medir o **ângulo**.

```figura
titulo: O triângulo dentro da raiz
plano: -0.6 6 -0.9 4.2
altura: igual
eixos: nenhum
passo: √(a² − x²): a é a hipotenusa. x = a·sen θ.
poligono neutro: 0 0 4 0 4 3
segmento verde: 4 0 4 3 | x @ 4.4 1.5
segmento lilas: 0 0 4 3 | a @ 1.7 1.9
segmento ambar: 0 0 4 0 | √(a² − x²) @ 2 -0.5
arco lilas: 0 0 0.8 0 36.87
passo: √(a² + x²): agora ela é a hipotenusa. x = a·tg θ.
poligono neutro: 0 0 4 0 4 3
segmento verde: 4 0 4 3 | x @ 4.4 1.5
segmento ambar: 0 0 4 3 | √(a² + x²) @ 1.2 2.2
segmento lilas: 0 0 4 0 | a @ 2 -0.5
arco lilas: 0 0 0.8 0 36.87
passo: √(x² − a²): a hipotenusa é x. x = a·sec θ.
poligono neutro: 0 0 4 0 4 3
segmento ambar: 4 0 4 3 | √(x² − a²) @ 5.15 1.5
segmento verde: 0 0 4 3 | x @ 1.7 1.9
segmento lilas: 0 0 4 0 | a @ 2 -0.5
arco lilas: 0 0 0.8 0 36.87
```

## As três trocas

| Raiz | Troca | A raiz vira |
| --- | --- | --- |
| $\sqrt{a^2 - x^2}$ | $x = a\operatorname{sen}\theta$ | $a\cos\theta$ |
| $\sqrt{a^2 + x^2}$ | $x = a\tg\theta$ | $a\sec\theta$ |
| $\sqrt{x^2 - a^2}$ | $x = a\sec\theta$ | $a\tg\theta$ |

Por que a raiz some? Em cada caso, a troca transforma o que está dentro em um **quadrado perfeito**.

```conta
Caso 1: $x = a\operatorname{sen}\theta$
a^2 - x^2 = a^2 - a^2\sen^2\theta | eleve a troca ao quadrado
= a^2(1 - \sen^2\theta) = a^2\cos^2\theta | $a^2$ em evidência, e $\operatorname{sen}^2 + \cos^2 = 1$
\sqrt{a^2\cos^2\theta} = a\cos\theta | a raiz desfaz o quadrado; $\theta$ fica entre $-90°$ e $90°$, onde $\cos\theta \ge 0$
```

```conta
Caso 2: $x = a\operatorname{tg}\theta$
1 + \tg^2\theta = \sec^2\theta | divida $\operatorname{sen}^2 + \cos^2 = 1$ por $\cos^2$
a^2 + a^2\tg^2\theta = a^2\sec^2\theta | a mesma identidade, vezes $a^2$
\sqrt{a^2\sec^2\theta} = a\sec\theta | sumiu a raiz
```

```conta
Caso 3: $x = a\sec\theta$
a^2\sec^2\theta - a^2 = a^2(\sec^2\theta - 1) | $a^2$ em evidência
= a^2\tg^2\theta | a identidade do caso 2, com o 1 do outro lado
\sqrt{a^2\tg^2\theta} = a\tg\theta | sumiu a raiz, para $x \ge a$
```

## Exemplo completo

**$\int \frac{1}{x^2\sqrt{9 - x^2}}\, dx$.**

```conta
Trocar tudo por $\theta$
9 = 3^2 \Rightarrow x = 3\sen\theta | é o caso 1, com $a = 3$
dx = 3\cos\theta\, d\theta | derive a troca
\sqrt{9 - x^2} = 3\cos\theta \qquad x^2 = 9\sen^2\theta | a raiz e o $x^2$ na nova língua
\int \frac{3\cos\theta}{9\sen^2\theta \cdot 3\cos\theta}\, d\theta | ponha cada pedaço no lugar
= \frac{1}{9}\int \frac{1}{\sen^2\theta}\, d\theta | $3\cos\theta$ de cima cancela com o de baixo
= -\frac{1}{9}\operatorname{cotg}\theta + C | a derivada de $\operatorname{cotg}\theta$ é $-\frac{1}{\operatorname{sen}^2\theta}$
```

**Volte para $x$.** Como $\operatorname{sen}\theta = \frac{x}{3}$, desenhe o triângulo: cateto oposto $x$, hipotenusa 3.

```conta
Ler a resposta no triângulo
\text{adjacente} = \sqrt{3^2 - x^2} = \sqrt{9 - x^2} | Pitágoras
\operatorname{cotg}\theta = \frac{\text{adjacente}}{\text{oposto}} = \frac{\sqrt{9 - x^2}}{x} | leia no desenho
-\frac{1}{9}\operatorname{cotg}\theta + C = -\frac{\sqrt{9 - x^2}}{9x} + C | troque
```

```conta
A prova real, com $s = \sqrt{9 - x^2}$
s' = \frac{-2x}{2\sqrt{9 - x^2}} = -\frac{x}{s} | derivada da raiz, com a cadeia
\left(\frac{s}{x}\right)' = \frac{s' \cdot x - s}{x^2} = \frac{-\frac{x^2}{s} - s}{x^2} | regra do quociente
= -\frac{x^2 + s^2}{s\,x^2} = -\frac{9}{s\,x^2} | junte sobre $s$; e $x^2 + s^2 = 9$
-\frac{1}{9} \cdot \left(-\frac{9}{s\,x^2}\right) = \frac{1}{x^2\sqrt{9 - x^2}} | multiplique pelo $-\frac{1}{9}$: voltou
```

> [!sim] O triângulo é o dicionário
>
> Desenhe-o assim que fizer a troca. No fim, qualquer função de $\theta$ se lê nele em segundos.

## A área do círculo, enfim

$\int_0^r \sqrt{r^2 - x^2}\, dx$ é um quarto do círculo de raio $r$.

```conta
Um quarto do círculo
x = r\sen\theta \qquad dx = r\cos\theta\, d\theta | caso 1, com $a = r$
x = 0 \Rightarrow \theta = 0 \qquad x = r \Rightarrow \theta = \frac{\pi}{2} | os limites: $\operatorname{sen}\theta = 0$ e $\operatorname{sen}\theta = 1$
\int_0^{\frac{\pi}{2}} r\cos\theta \cdot r\cos\theta\, d\theta = r^2\int_0^{\frac{\pi}{2}} \cos^2\theta\, d\theta | a raiz virou $r\cos\theta$, e o $dx$ trouxe outro
\int_0^{\frac{\pi}{2}} \cos^2\theta\, d\theta = \left[\frac{\theta}{2} + \frac{\sen 2\theta}{4}\right]_0^{\frac{\pi}{2}} | ângulo metade
= \frac{\pi}{4} + 0 - 0 = \frac{\pi}{4} | $\operatorname{sen}\pi = 0$ e $\operatorname{sen} 0 = 0$
4 \cdot r^2 \cdot \frac{\pi}{4} = \pi r^2 | quatro quartos fazem o círculo inteiro
```

A fórmula que todos decoram na escola, **provada**. Com $r = 2$: $4\pi \approx 12,57$.

## Antes de usar, veja se precisa

> [!nao] Nem toda raiz pede isso
>
> $\int x\sqrt{9 - x^2}\, dx$ tem o $x$ do lado de fora. É uma [substituição simples](/conceitos/integracao-por-substituicao), com $u = 9 - x^2$. Com $x\, dx = -\frac{du}{2}$:
>
> $$
> -\frac{1}{2}\int u^{\frac{1}{2}}\, du = -\frac{1}{3}(9 - x^2)^{\frac{3}{2}} + C
> $$

> [!atencao] Falta completar o quadrado?
>
> $\sqrt{x^2 + 4x + 13} = \sqrt{(x + 2)^2 + 9}$. Agora é o segundo caso, com $x + 2 = 3\tg\theta$.

```conta
Completar o quadrado em $x^2 + 4x + 13$
x^2 + 4x + 4 = (x + 2)^2 | a metade de 4 é 2, e $2^2 = 4$: é o número que fecha o quadrado
13 = 4 + 9 | separe o 4 que falta
x^2 + 4x + 13 = (x + 2)^2 + 9 | quadrado mais $3^2$: caso 2
```

> [!atencao] Sem raiz também serve
>
> $\int \frac{1}{(x^2 + 1)^2}\, dx$: $x = \tg\theta$ dá $\int \cos^2\theta\, d\theta$.

```conta
Terminar $\int \frac{1}{(x^2 + 1)^2}\, dx$
x = \tg\theta \qquad dx = \sec^2\theta\, d\theta | caso 2, com $a = 1$
\int \frac{\sec^2\theta}{\sec^4\theta}\, d\theta = \int \cos^2\theta\, d\theta | $x^2 + 1 = \sec^2\theta$; sobra $\frac{1}{\sec^2\theta}$
= \frac{\theta}{2} + \frac{2\sen\theta\cos\theta}{4} + C | ângulo metade, com $\operatorname{sen} 2\theta = 2\operatorname{sen}\theta\cos\theta$
\sen\theta = \frac{x}{\sqrt{x^2 + 1}} \quad \cos\theta = \frac{1}{\sqrt{x^2 + 1}} | triângulo: oposto $x$, adjacente 1
= \frac{\arctg x}{2} + \frac{x}{2(x^2 + 1)} + C | o produto das duas frações tira a raiz
```

## Indo mais fundo: a outra família de triângulos

Para $\sqrt{a^2 + x^2}$ há um segundo caminho: o **cosseno** e o **seno hiperbólicos**.

$$
\cosh t = \frac{e^t + e^{-t}}{2} \qquad \operatorname{senh} t = \frac{e^t - e^{-t}}{2} \qquad \cosh^2 t - \operatorname{senh}^2 t = 1
$$

```conta
Por que a diferença dos quadrados é 1
\cosh^2 t = \frac{e^{2t} + 2 + e^{-2t}}{4} | quadrado da soma; $e^t \cdot e^{-t} = 1$
\operatorname{senh}^2 t = \frac{e^{2t} - 2 + e^{-2t}}{4} | quadrado da diferença
\cosh^2 t - \operatorname{senh}^2 t = \frac{2 - (-2)}{4} = 1 | as exponenciais cancelam
```

Trocando $x = a\operatorname{senh} t$, a raiz vira $a\cosh t$, e a conta costuma ficar **menor** que com a tangente.

```conta
Calcular $\int \frac{dx}{\sqrt{a^2 + x^2}}$
dx = a\cosh t\, dt | a derivada do seno hiperbólico é o cosseno hiperbólico
\sqrt{a^2 + a^2\operatorname{senh}^2 t} = a\cosh t | pela identidade acima
\int \frac{a\cosh t}{a\cosh t}\, dt = \int dt = t + C | tudo cancela: $t$ é o número cujo $\operatorname{senh}$ vale $\frac{x}{a}$
```

O seno e o cosseno comuns andam em um círculo. Os hiperbólicos, em uma **hipérbole**. E o cosseno hiperbólico está em todo lugar: é a forma de uma corrente pendurada pelas pontas. Parece uma parábola, e Galileu achou que fosse. Não é: chama-se **catenária**. De cabeça para baixo, é o arco mais firme que se pode construir.

## Treine

**1.** Que troca usar em $\int \frac{dx}{\sqrt{x^2 - 16}}$?

> [!resposta] Ver a resposta
>
> $x^2 - a^2$ com $a = 4$: é o caso 3, **$x = 4\sec\theta$**.
>
> Indo até o fim: $dx = 4\sec\theta\tg\theta\, d\theta$, e a raiz vira $4\tg\theta$.
>
> $$
> \int \frac{4\sec\theta\tg\theta}{4\tg\theta}\, d\theta = \int \sec\theta\, d\theta = \ln\lvert \sec\theta + \tg\theta \rvert + C
> $$
>
> Com $\sec\theta = \frac{x}{4}$ e $\tg\theta = \frac{\sqrt{x^2 - 16}}{4}$, o 4 de baixo entra no $C$: $\ln\lvert x + \sqrt{x^2 - 16} \rvert + C$.

**2.** $\int \frac{dx}{(x^2 + 1)^{\frac{3}{2}}}$

> [!resposta] Ver a resposta
>
> $x = \tg\theta$, $dx = \sec^2\theta\, d\theta$ e $(x^2 + 1)^{\frac{3}{2}} = \sec^3\theta$.
>
> $$
> \int \frac{\sec^2\theta}{\sec^3\theta}\, d\theta = \int \cos\theta\, d\theta = \operatorname{sen}\theta + C
> $$
>
> No triângulo de oposto $x$ e adjacente 1, a hipotenusa é $\sqrt{x^2 + 1}$: **$\frac{x}{\sqrt{x^2 + 1}} + C$**.

**3.** $\int_{-2}^{2} \sqrt{4 - x^2}\, dx$ sem conta.

> [!resposta] Ver a resposta
>
> $y = \sqrt{4 - x^2}$ quer dizer $x^2 + y^2 = 4$ com $y \ge 0$: meio círculo de raio 2.
>
> $$
> \frac{\pi \cdot 2^2}{2} = 2\pi
> $$
