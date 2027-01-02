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

```conta
Separar, trocar e substituir
\sen^3 x\cos^2 x = \sen^2 x\cos^2 x \cdot \sen x | três senos: dois ficam, um espera do lado
= (1 - \cos^2 x)\cos^2 x \cdot \sen x | como $\operatorname{sen}^2 x + \cos^2 x = 1$, troque os dois que ficaram
u = \cos x \qquad \sen x\, dx = -du | agora tudo é cosseno; o seno que sobrou vira o $du$
-\int (1 - u^2)u^2\, du = -\int (u^2 - u^4)\, du | distribua o $u^2$
= -\frac{u^3}{3} + \frac{u^5}{5} + C | potência, termo a termo; o menos troca os dois sinais
= -\frac{\cos^3 x}{3} + \frac{\cos^5 x}{5} + C | volte para $x$
```

```conta
A prova real
\left(-\frac{\cos^3 x}{3}\right)' = -\frac{3\cos^2 x}{3} \cdot (-\sen x) = \cos^2 x\sen x | cadeia: a derivada do cosseno é menos seno
\left(\frac{\cos^5 x}{5}\right)' = -\cos^4 x\sen x | o mesmo, com expoente 5
\cos^2 x\sen x\,(1 - \cos^2 x) | some e ponha $\cos^2 x\operatorname{sen} x$ em evidência
= \cos^2 x\sen^3 x | $1 - \cos^2 x$ é $\operatorname{sen}^2 x$: voltou
```

> [!sim] Quem se separa é o ímpar
>
> Se o ímpar é o seno, $u$ é o **cosseno**. Se o ímpar é o cosseno, $u$ é o **seno**. A que sobrou vira o $du$ da outra.

## Caso 2: tudo par

Use:

$$
\operatorname{sen}^2 x = \frac{1 - \cos 2x}{2} \qquad\qquad \cos^2 x = \frac{1 + \cos 2x}{2}
$$

```conta
De onde vêm as duas fórmulas
\cos 2x = \cos^2 x - \sen^2 x | o cosseno do dobro de um ângulo
\cos 2x = (1 - \sen^2 x) - \sen^2 x = 1 - 2\sen^2 x | troque $\cos^2 x$ por $1 - \operatorname{sen}^2 x$
\sen^2 x = \frac{1 - \cos 2x}{2} | isole o seno ao quadrado
\cos^2 x = 1 - \sen^2 x = \frac{1 + \cos 2x}{2} | subtraia de 1: $\frac{2}{2} - \frac{1 - \cos 2x}{2}$
```

Com números, em $x = 60°$: $\operatorname{sen}^2 60° = \frac{3}{4}$. Pela fórmula, $\cos 120° = -\frac{1}{2}$, e $\frac{1 + 0,5}{2} = 0,75$. Confere.

```conta
Calcular $\int \operatorname{sen}^2 x\, dx$
\int \left(\frac{1}{2} - \frac{\cos 2x}{2}\right) dx | troque o quadrado e separe em duas frações
\int \frac{1}{2}\, dx = \frac{x}{2} | a parte constante
\int \cos 2x\, dx = \frac{\sen 2x}{2} | o 2 de dentro divide
\int \sen^2 x\, dx = \frac{x}{2} - \frac{\sen 2x}{4} + C | $\frac{1}{2} \cdot \frac{1}{2} = \frac{1}{4}$
```

Agora $\int \cos^4 x\, dx$: o truque precisa ser usado **duas vezes**.

```conta
Baixar a potência até sumir
\cos^4 x = \left(\frac{1 + \cos 2x}{2}\right)^2 | $\cos^4 x$ é o quadrado de $\cos^2 x$
= \frac{1 + 2\cos 2x + \cos^2 2x}{4} | abra o quadrado da soma
\cos^2 2x = \frac{1 + \cos 4x}{2} | ainda há um quadrado: use a fórmula de novo, com $2x$ no lugar de $x$
= \frac{1}{4} + \frac{\cos 2x}{2} + \frac{1}{8} + \frac{\cos 4x}{8} | divida cada parcela por 4
= \frac{3}{8} + \frac{\cos 2x}{2} + \frac{\cos 4x}{8} | $\frac{1}{4} + \frac{1}{8} = \frac{3}{8}$; nenhuma potência sobrou
```

```conta
Integrar termo a termo
\int \frac{3}{8}\, dx = \frac{3x}{8} | constante
\int \frac{\cos 2x}{2}\, dx = \frac{\sen 2x}{4} | divida pelo 2 de dentro
\int \frac{\cos 4x}{8}\, dx = \frac{\sen 4x}{32} | divida pelo 4 de dentro: $8 \cdot 4 = 32$
\int \cos^4 x\, dx = \frac{3x}{8} + \frac{\sen 2x}{4} + \frac{\sen 4x}{32} + C | junte tudo
```

> [!atencao] Valor para saber de cor
>
> Em uma volta completa, a média de $\operatorname{sen}^2$ e de $\cos^2$ é $\frac{1}{2}$. Então $\int_0^{2\pi} \operatorname{sen}^2 x\, dx = \frac{1}{2} \cdot 2\pi = \pi$. Pela antiderivada dá o mesmo: $\frac{2\pi}{2} - \frac{\operatorname{sen} 4\pi}{4} = \pi - 0$.

## Tangente e secante

As ferramentas: $\sec^2 x = 1 + \tg^2 x$, $(\tg x)' = \sec^2 x$ e $(\sec x)' = \sec x\tg x$.

| Situação | Separe | $u$ |
| --- | --- | --- |
| secante com expoente **par** | $\sec^2 x$ | $\tg x$ |
| tangente com expoente **ímpar** | $\sec x\tg x$ | $\sec x$ |
| só $\tg^2 x$ | troque por $\sec^2 x - 1$ | – |

```conta
Secante com expoente par: $\int \operatorname{tg}^2 x\sec^4 x\, dx$
\sec^4 x = \sec^2 x \cdot \sec^2 x | separe um $\sec^2 x$: ele é a derivada da tangente
= (1 + \tg^2 x) \cdot \sec^2 x | troque o outro, para só sobrar tangente
u = \tg x \qquad du = \sec^2 x\, dx | o que foi separado vira o $du$
\int u^2(1 + u^2)\, du = \int (u^2 + u^4)\, du | distribua
= \frac{\tg^3 x}{3} + \frac{\tg^5 x}{5} + C | integre as potências e volte para $x$
```

```conta
Tangente com expoente ímpar: $\int \operatorname{tg}^3 x\sec x\, dx$
\tg^3 x\sec x = \tg^2 x \cdot \sec x\tg x | separe $\sec x\operatorname{tg} x$: é a derivada da secante
= (\sec^2 x - 1) \cdot \sec x\tg x | troque a tangente ao quadrado
u = \sec x \qquad du = \sec x\tg x\, dx | agora só há secante
\int (u^2 - 1)\, du = \frac{\sec^3 x}{3} - \sec x + C | integre e volte para $x$
```

## Ângulos diferentes

$\int \operatorname{sen} 5x\cos 3x\, dx$: transforme o [produto em soma](/conceitos/transformar-soma-em-produto):

```conta
De onde vem a troca
\sen(a + b) = \sen a\cos b + \cos a\sen b | o seno da soma
\sen(a - b) = \sen a\cos b - \cos a\sen b | o seno da diferença
\sen(a + b) + \sen(a - b) = 2\sen a\cos b | some as duas: o que tem sinal trocado cancela
\sen a\cos b = \frac{\sen(a + b) + \sen(a - b)}{2} | divida por 2
```

```conta
Aplicar e integrar
\sen 5x\cos 3x = \frac{\sen 8x + \sen 2x}{2} | $5 + 3 = 8$ e $5 - 3 = 2$
\int \frac{\sen 8x}{2}\, dx = -\frac{\cos 8x}{16} | a integral do seno é menos cosseno; divida por 8
\int \frac{\sen 2x}{2}\, dx = -\frac{\cos 2x}{4} | divida por 2
-\frac{\cos 8x}{16} - \frac{\cos 2x}{4} + C | junte
```

> [!nao] Potência não é a regra da potência
>
> $\int \operatorname{sen}^2 x\, dx$ **não é** $\frac{\operatorname{sen}^3 x}{3}$. Falta o $\cos x$ da cadeia. A derivada de $\frac{\operatorname{sen}^3 x}{3}$ é $\operatorname{sen}^2 x \cdot \cos x$: não voltou.

> [!nao] Duas respostas diferentes, as duas certas
>
> $\int \operatorname{sen} x\cos x\, dx$ dá $\frac{\operatorname{sen}^2 x}{2}$ ou $-\frac{\cos^2 x}{2}$, conforme o $u$. A diferença é $\frac{\operatorname{sen}^2 x}{2} + \frac{\cos^2 x}{2} = \frac{1}{2}$, um número fixo, que se esconde no $C$.

## Indo mais fundo: ondas que não se enxergam

Pegue duas ondas com números inteiros de voltas, $m$ e $n$, e integre o produto em um período:

$$
\int_0^{2\pi} \operatorname{sen}(mx)\operatorname{sen}(nx)\, dx = \begin{cases} 0 & \text{se } m \neq n \\ \pi & \text{se } m = n \end{cases}
$$

```conta
Conferir com $m = 3$ e $n = 2$
\cos(a - b) - \cos(a + b) = 2\sen a\sen b | subtraia o cosseno da soma do cosseno da diferença
\sen 3x\sen 2x = \frac{\cos x - \cos 5x}{2} | $3 - 2 = 1$ e $3 + 2 = 5$
\left[\frac{\sen x}{2} - \frac{\sen 5x}{10}\right]_0^{2\pi} | integre cada cosseno
= 0 - 0 = 0 | o seno de qualquer número inteiro de voltas é zero
```

```conta
Conferir com $m = n = 3$
\sen^2 3x = \frac{1 - \cos 6x}{2} | agora é um quadrado: ângulo metade
\left[\frac{x}{2} - \frac{\sen 6x}{12}\right]_0^{2\pi} = \pi - 0 = \pi | sobrou a parcela $\frac{x}{2}$, que não oscila
```

Ondas de frequências diferentes dão **zero**. É como se fossem perpendiculares. Isso permite uma mágica: receba um som misturado, multiplique pela onda de frequência 440 e integre. Tudo o que **não** é 440 some. O resultado diz quanto daquela nota há no som.

Repita para cada frequência, e a mistura está separada. Essa é a base das [séries de Fourier](/conceitos/series-de-fourier), e do afinador do celular, do MP3 e do Wi-Fi. Tudo sai de uma integral que qualquer estudante de Cálculo 2 resolve.

## Treine

**1.** $\int \cos^3 x\, dx$

> [!resposta] Ver a resposta
>
> Ímpar: separe um cosseno. $\cos^3 x = (1 - \operatorname{sen}^2 x) \cdot \cos x$.
>
> Com $u = \operatorname{sen} x$ e $du = \cos x\, dx$:
>
> $$
> \int (1 - u^2)\, du = u - \frac{u^3}{3} + C
> $$
>
> Voltando: **$\operatorname{sen} x - \frac{\operatorname{sen}^3 x}{3} + C$**.

**2.** $\int_0^{\pi} \cos^2 x\, dx$

> [!resposta] Ver a resposta
>
> Par: use $\cos^2 x = \frac{1 + \cos 2x}{2}$.
>
> $$
> \left[\frac{x}{2} + \frac{\operatorname{sen} 2x}{4}\right]_0^{\pi} = \left(\frac{\pi}{2} + 0\right) - (0 + 0)
> $$
>
> Resultado: **$\frac{\pi}{2}$**. Confere com a média $\frac{1}{2}$ vezes o tamanho $\pi$.

**3.** $\int \tg^2 x\, dx$

> [!resposta] Ver a resposta
>
> Troque $\tg^2 x = \sec^2 x - 1$, porque $\sec^2 x$ está na tabela.
>
> $$
> \int \sec^2 x\, dx - \int 1\, dx = \tg x - x + C
> $$
