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

Por que some: $a^2 - a^2\operatorname{sen}^2\theta = a^2\cos^2\theta$. É um quadrado perfeito.

## Exemplo completo

**$\int \frac{1}{x^2\sqrt{9 - x^2}}\, dx$.**

### 1. Troque

$x = 3\operatorname{sen}\theta$, $dx = 3\cos\theta\, d\theta$

### 2. A raiz

$\sqrt{9 - x^2} = 3\cos\theta$

### 3. Simplifique

$\int \frac{3\cos\theta}{9\operatorname{sen}^2\theta \cdot 3\cos\theta}\, d\theta = \frac{1}{9}\int \operatorname{cossec}^2\theta\, d\theta$

### 4. Integre

$-\frac{1}{9}\operatorname{cotg}\theta + C$

**Volte para $x$.** No triângulo: cateto oposto $x$, hipotenusa 3, adjacente $\sqrt{9 - x^2}$. A cotangente é adjacente sobre oposto:

$$
-\frac{\sqrt{9 - x^2}}{9x} + C
$$

> [!sim] O triângulo é o dicionário
>
> Desenhe-o assim que fizer a troca. No fim, qualquer função de $\theta$ se lê nele em segundos.

## A área do círculo, enfim

**$\int_0^r \sqrt{r^2 - x^2}\, dx$** é um quarto do círculo. Com $x = r\operatorname{sen}\theta$, os limites viram $0$ e $\frac{\pi}{2}$:

$$
\int_0^{\frac{\pi}{2}} r\cos\theta \cdot r\cos\theta\, d\theta = r^2\int_0^{\frac{\pi}{2}} \cos^2\theta\, d\theta = r^2 \cdot \frac{\pi}{4}
$$

Vezes 4: $\pi r^2$. A fórmula que todos decoram na escola, **provada**.

## Antes de usar, veja se precisa

> [!nao] Nem toda raiz pede isso
>
> $\int x\sqrt{9 - x^2}\, dx$ tem o $x$ do lado de fora. É uma [substituição simples](/conceitos/integracao-por-substituicao), com $u = 9 - x^2$. Dois passos em vez de dez.

> [!atencao] Falta completar o quadrado?
>
> $\sqrt{x^2 + 4x + 13} = \sqrt{(x + 2)^2 + 9}$. Agora é o segundo caso, com $x + 2 = 3\tg\theta$.

> [!atencao] Sem raiz também serve
>
> $\int \frac{1}{(x^2 + 1)^2}\, dx$: $x = \tg\theta$ dá $\int \cos^2\theta\, d\theta$.

## Indo mais fundo: a outra família de triângulos

Para $\sqrt{a^2 + x^2}$ há um segundo caminho: o **cosseno** e o **seno hiperbólicos**.

$$
\cosh t = \frac{e^t + e^{-t}}{2} \qquad \operatorname{senh} t = \frac{e^t - e^{-t}}{2} \qquad \cosh^2 t - \operatorname{senh}^2 t = 1
$$

Trocando $x = a\operatorname{senh} t$, a raiz vira $a\cosh t$, e a conta costuma ficar **menor** que com a tangente. $\int \frac{dx}{\sqrt{a^2 + x^2}}$ se torna $\int dt$.

O seno e o cosseno comuns andam em um círculo. Os hiperbólicos, em uma **hipérbole**. E o cosseno hiperbólico está em todo lugar: é a forma de uma corrente pendurada pelas pontas. Parece uma parábola, e Galileu achou que fosse. Não é: chama-se **catenária**. De cabeça para baixo, é o arco mais firme que se pode construir.

## Treine

**1.** Que troca usar em $\int \frac{dx}{\sqrt{x^2 - 16}}$?

> [!resposta] Ver a resposta
>
> $x = 4\sec\theta$.

**2.** $\int \frac{dx}{(x^2 + 1)^{\frac{3}{2}}}$

> [!resposta] Ver a resposta
>
> $x = \tg\theta$: $\int \cos\theta\, d\theta = \operatorname{sen}\theta = \frac{x}{\sqrt{x^2 + 1}} + C$.

**3.** $\int_{-2}^{2} \sqrt{4 - x^2}\, dx$ sem conta.

> [!resposta] Ver a resposta
>
> Meio círculo de raio 2: $2\pi$.
