> [!definicao]
>
> Para integrar $\operatorname{sen}^m x \cdot \cos^n x$, olhe os **expoentes**. Se algum é **ímpar**, separe um fator e substitua. Se os dois são **pares**, use o [ângulo metade](/conceitos/angulo-duplo-e-angulo-metade).

> [!analogia] O par de meias
>
> Um número ímpar de meias: sempre sobra **uma**, sem par. Essa que sobra não é lixo: ela será o $du$ da substituição. Se o número é par, não sobra nenhuma, e é preciso outra estratégia. Conte as meias antes de começar.

```figura
titulo: Seno ao quadrado: uma onda em volta de meio
plano: -0.3 6.6 -0.7 1.6
altura: 240
marcas: pi/2 0.5
passo: sen² x nunca é negativo e oscila entre 0 e 1.
curva verde: sen(x)^2
passo: O centro dela é 1/2. O que sobe acima cabe no que falta embaixo.
curva verde: sen(x)^2
segmento lilas: 0 0.5 2*pi 0.5
passo: Então a área em uma volta é a do retângulo: 2π · 1/2 = π.
curva verde: sen(x)^2
retangulo lilas: 0 0 2*pi 0.5 | π
```

## Caso 1: expoente ímpar

**$\int \operatorname{sen}^3 x\cos^2 x\, dx$.** O seno tem expoente ímpar.

### 1. Separe um

$\operatorname{sen}^2 x\cos^2 x \cdot \operatorname{sen} x$

### 2. Troque o resto

$(1 - \cos^2 x)\cos^2 x \cdot \operatorname{sen} x$

### 3. Substitua

$u = \cos x$, $du = -\operatorname{sen} x\, dx$

### 4. Integre

$-\int (u^2 - u^4)\, du$

$$
-\frac{\cos^3 x}{3} + \frac{\cos^5 x}{5} + C
$$

> [!sim] Quem se separa é o ímpar
>
> Se o ímpar é o seno, $u$ é o **cosseno**. Se o ímpar é o cosseno, $u$ é o **seno**. A que sobrou vira o $du$ da outra.

## Caso 2: tudo par

Use:

$$
\operatorname{sen}^2 x = \frac{1 - \cos 2x}{2} \qquad\qquad \cos^2 x = \frac{1 + \cos 2x}{2}
$$

**$\int \operatorname{sen}^2 x\, dx$:**

$$
\int \frac{1 - \cos 2x}{2}\, dx = \frac{x}{2} - \frac{\operatorname{sen} 2x}{4} + C
$$

**$\int \cos^4 x\, dx$.** Aplique duas vezes:

$$
\left(\frac{1 + \cos 2x}{2}\right)^2 = \frac{1 + 2\cos 2x + \cos^2 2x}{4}
$$

E $\cos^2 2x = \frac{1 + \cos 4x}{2}$. No fim:

$$
\frac{3x}{8} + \frac{\operatorname{sen} 2x}{4} + \frac{\operatorname{sen} 4x}{32} + C
$$

> [!atencao] Valor para saber de cor
>
> Em uma volta completa, a média de $\operatorname{sen}^2$ e de $\cos^2$ é $\frac{1}{2}$. Então $\int_0^{2\pi} \operatorname{sen}^2 x\, dx = \pi$, sem conta nenhuma.

## Tangente e secante

As ferramentas: $\sec^2 x = 1 + \tg^2 x$, $(\tg x)' = \sec^2 x$ e $(\sec x)' = \sec x\tg x$.

| Situação | Separe | $u$ |
| --- | --- | --- |
| secante com expoente **par** | $\sec^2 x$ | $\tg x$ |
| tangente com expoente **ímpar** | $\sec x\tg x$ | $\sec x$ |
| só $\tg^2 x$ | troque por $\sec^2 x - 1$ | – |

**$\int \tg^2 x\sec^4 x\, dx$.** Separe $\sec^2 x$ e troque o outro:

$$
\int u^2(1 + u^2)\, du = \frac{\tg^3 x}{3} + \frac{\tg^5 x}{5} + C
$$

## Ângulos diferentes

$\int \operatorname{sen} 5x\cos 3x\, dx$: transforme o [produto em soma](/conceitos/transformar-soma-em-produto):

$$
\operatorname{sen} 5x\cos 3x = \frac{\operatorname{sen} 8x + \operatorname{sen} 2x}{2}
$$

$$
-\frac{\cos 8x}{16} - \frac{\cos 2x}{4} + C
$$

> [!nao] Potência não é a regra da potência
>
> $\int \operatorname{sen}^2 x\, dx$ **não é** $\frac{\operatorname{sen}^3 x}{3}$. Falta o $\cos x$ da cadeia. Derive e veja que não volta.

> [!nao] Duas respostas diferentes, as duas certas
>
> $\int \operatorname{sen} x\cos x\, dx$ dá $\frac{\operatorname{sen}^2 x}{2}$ ou $-\frac{\cos^2 x}{2}$, conforme o $u$. Diferem por $\frac{1}{2}$, que se esconde no $C$.

## Indo mais fundo: ondas que não se enxergam

Pegue duas ondas com números inteiros de voltas, $m$ e $n$, e integre o produto em um período:

$$
\int_0^{2\pi} \operatorname{sen}(mx)\operatorname{sen}(nx)\, dx = \begin{cases} 0 & \text{se } m \neq n \\ \pi & \text{se } m = n \end{cases}
$$

Ondas de frequências diferentes dão **zero**. É como se fossem perpendiculares. Isso permite uma mágica: receba um som misturado, multiplique pela onda de frequência 440 e integre. Tudo o que **não** é 440 some. O resultado diz quanto daquela nota há no som.

Repita para cada frequência, e a mistura está separada. Essa é a base das [séries de Fourier](/conceitos/series-de-fourier), e do afinador do celular, do MP3 e do Wi-Fi. Tudo sai de uma integral que qualquer estudante de Cálculo 2 resolve.

## Treine

**1.** $\int \cos^3 x\, dx$

> [!resposta] Ver a resposta
>
> $\int (1 - u^2)\, du = \operatorname{sen} x - \frac{\operatorname{sen}^3 x}{3} + C$.

**2.** $\int_0^{\pi} \cos^2 x\, dx$

> [!resposta] Ver a resposta
>
> $\frac{\pi}{2}$: a média é $\frac{1}{2}$, e o intervalo tem tamanho $\pi$.

**3.** $\int \tg^2 x\, dx$

> [!resposta] Ver a resposta
>
> $\tg x - x + C$.
