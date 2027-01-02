> [!definicao]
>
> Uma página de **consulta**. Cada bloco aponta para o tópico que explica de onde a fórmula sai. Se uma delas parecer mágica, volte lá.

> [!analogia] A árvore da família
>
> Parece que são dezenas de fórmulas soltas. É uma família só. A avó é **Pitágoras**. As filhas são o **seno** e o **cosseno**. As netas são as fórmulas da **soma**. Todas as outras são bisnetas.

```figura
titulo: O círculo com os ângulos que valem a pena
plano: -1.9 1.9 -1.4 1.4
altura: igual
marcas: 0 0
circulo neutro: 0 0 1
passo: Nos eixos: 0°, 90°, 180° e 270°.
ponto verde: 1 0 | 0° @ 1.25 0.12
ponto verde: 0 1 | 90° @ 0.2 1.2
ponto verde: -1 0 | 180° @ -1.32 0.12
ponto verde: 0 -1 | 270° @ 0.24 -1.2
passo: A família do 45°.
ponto lilas: raiz(2)/2 raiz(2)/2 | 45° @ 0.98 0.86
ponto lilas: -raiz(2)/2 raiz(2)/2 | 135° @ -1 0.86
ponto lilas: -raiz(2)/2 -raiz(2)/2 | 225° @ -1 -0.86
ponto lilas: raiz(2)/2 -raiz(2)/2 | 315° @ 1 -0.86
passo: A família do 30°.
ponto ambar: raiz(3)/2 0.5 | 30° @ 1.15 0.6
ponto ambar: -raiz(3)/2 0.5 | 150° @ -1.18 0.6
ponto ambar: -raiz(3)/2 -0.5 | 210° @ -1.18 -0.6
ponto ambar: raiz(3)/2 -0.5 | 330° @ 1.18 -0.6
passo: A família do 60°.
ponto erro: 0.5 raiz(3)/2 | 60° @ 0.72 1.02
ponto erro: -0.5 raiz(3)/2 | 120° @ -0.76 1.02
ponto erro: -0.5 -raiz(3)/2 | 240° @ -0.76 -1.02
ponto erro: 0.5 -raiz(3)/2 | 300° @ 0.76 -1.02
```

## No triângulo retângulo

$$
\operatorname{sen}\theta = \frac{\text{oposto}}{\text{hipotenusa}} \qquad \cos\theta = \frac{\text{adjacente}}{\text{hipotenusa}} \qquad \tg\theta = \frac{\text{oposto}}{\text{adjacente}}
$$

| | $30°$ | $45°$ | $60°$ |
| --- | --- | --- | --- |
| seno | $\frac{1}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{\sqrt{3}}{2}$ |
| cosseno | $\frac{\sqrt{3}}{2}$ | $\frac{\sqrt{2}}{2}$ | $\frac{1}{2}$ |
| tangente | $\frac{\sqrt{3}}{3}$ | $1$ | $\sqrt{3}$ |

- Pitágoras: $a^2 + b^2 = c^2$, com $c$ na hipotenusa
- Complementares: $\cos\theta = \operatorname{sen}(90° - \theta)$

Explicado em [Qual usar](/conceitos/qual-usar-seno-cosseno-ou-tangente) e [Ângulos notáveis](/conceitos/angulos-notaveis).

## Em qualquer triângulo

| Nome | Fórmula |
| --- | --- |
| soma dos ângulos | $A + B + C = 180°$ |
| [lei dos senos](/conceitos/lei-dos-senos) | $\frac{a}{\operatorname{sen} A} = \frac{b}{\operatorname{sen} B} = \frac{c}{\operatorname{sen} C}$ |
| [lei dos cossenos](/conceitos/lei-dos-cossenos) | $a^2 = b^2 + c^2 - 2bc\cos A$ |
| [área](/conceitos/area-de-um-triangulo) | $\frac{1}{2}bc\operatorname{sen} A$ |

## No círculo

$$
180° = \pi \text{ rad} \qquad\qquad \text{arco} = r\theta \;\text{ (em radianos)}
$$

| | 1º | 2º | 3º | 4º |
| --- | --- | --- | --- | --- |
| seno | $+$ | $+$ | $-$ | $-$ |
| cosseno | $+$ | $-$ | $-$ | $+$ |
| tangente | $+$ | $-$ | $+$ | $-$ |
| referência | $\theta$ | $180° - \theta$ | $\theta - 180°$ | $360° - \theta$ |

- Voltas: $\operatorname{sen}(\theta + 360°k) = \operatorname{sen}\theta$
- Oposto: $\operatorname{sen}(-\theta) = -\operatorname{sen}\theta$ e $\cos(-\theta) = \cos\theta$

## Viradas de cabeça para baixo

$$
\sec\theta = \frac{1}{\cos\theta} \qquad \operatorname{cossec}\theta = \frac{1}{\operatorname{sen}\theta} \qquad \operatorname{cotg}\theta = \frac{\cos\theta}{\operatorname{sen}\theta}
$$

## Relação fundamental

$$
\operatorname{sen}^2\theta + \cos^2\theta = 1
$$

$$
\tg^2\theta + 1 = \sec^2\theta \qquad\qquad 1 + \operatorname{cotg}^2\theta = \operatorname{cossec}^2\theta
$$

## Soma, dobro e metade

$$
\operatorname{sen}(a \pm b) = \operatorname{sen} a\cos b \pm \cos a\operatorname{sen} b
$$

$$
\cos(a \pm b) = \cos a\cos b \mp \operatorname{sen} a\operatorname{sen} b
$$

$$
\tg(a \pm b) = \frac{\tg a \pm \tg b}{1 \mp \tg a\tg b}
$$

| Dobro | Metade |
| --- | --- |
| $\operatorname{sen} 2x = 2\operatorname{sen} x\cos x$ | $\operatorname{sen}^2 x = \frac{1 - \cos 2x}{2}$ |
| $\cos 2x = \cos^2 x - \operatorname{sen}^2 x$ | $\cos^2 x = \frac{1 + \cos 2x}{2}$ |

## Soma em produto

$$
\operatorname{sen} p + \operatorname{sen} q = 2\operatorname{sen}\frac{p+q}{2}\cos\frac{p-q}{2}
$$

$$
\cos p + \cos q = 2\cos\frac{p+q}{2}\cos\frac{p-q}{2}
$$

## Ondas

$$
y = A\operatorname{sen}\big(B(x - C)\big) + D
$$

- amplitude $\lvert A \rvert$, meio em $D$
- período $\frac{2\pi}{\lvert B \rvert}$, ou $\frac{\pi}{\lvert B \rvert}$ para a tangente
- anda $C$ para a direita

## Equações

| Equação | Todas as soluções |
| --- | --- |
| $\operatorname{sen} x = \operatorname{sen}\alpha$ | $\alpha + 360°k$ ou $180° - \alpha + 360°k$ |
| $\cos x = \cos\alpha$ | $\pm\alpha + 360°k$ |
| $\tg x = \tg\alpha$ | $\alpha + 180°k$ |

## Os erros que mais custam

> [!nao] Confira esta lista antes de entregar
>
> Cada linha é um erro que parece certo.

- **Modo da calculadora:** $\operatorname{sen} 30$ tem de dar $0,5$. Se não, ela está em radianos.
- **$\operatorname{sen}(a + b)$** não é $\operatorname{sen} a + \operatorname{sen} b$.
- **$\operatorname{sen} 2x$** não é $2\operatorname{sen} x$.
- **$\operatorname{sen}^{-1} x$** é o arco seno, e não $\frac{1}{\operatorname{sen} x}$.
- **Uma resposta só:** procure o segundo ponto do círculo.
- **Dividir por $\cos x$:** você perde as soluções em que ele é zero.

## Treine

**1.** Sem consultar: quanto vale $\cos 120°$?

> [!resposta] Ver a resposta
>
> $120°$ está no 2º quadrante. Referência: $180° - 120° = 60°$.
>
> À esquerda, o cosseno é negativo: $-\cos 60°$.
>
> **$-\frac{1}{2}$**.

**2.** Um triângulo tem lados 6 e 10, com $60°$ entre eles. Qual fórmula dá o terceiro lado?

> [!resposta] Ver a resposta
>
> Dois lados e o ângulo entre eles: **lei dos cossenos**.
>
> $a^2 = 6^2 + 10^2 - 2 \cdot 6 \cdot 10 \cdot \frac{1}{2} = 36 + 100 - 60 = 76$.
>
> $a = \sqrt{76} \approx$ **8,7**.

**3.** Quanto é $\operatorname{sen} 40°\cos 5° + \cos 40°\operatorname{sen} 5°$?

> [!resposta] Ver a resposta
>
> É o seno da soma, com $a = 40°$ e $b = 5°$.
>
> $\operatorname{sen}(40° + 5°) = \operatorname{sen} 45°$.
>
> **$\frac{\sqrt{2}}{2}$** $\approx 0,71$.
