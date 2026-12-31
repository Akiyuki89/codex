> [!analogia] O radar
>
> Um radar gira e marca, em cada direção, **a que distância** está a borda. Curva em polares é isso: gire o olhar e anote o $r$. Se o $r$ cresce sem parar, espiral. Se vai e volta ao zero, pétalas.

```figura
titulo: Mude o número de pétalas
plano: -3.4 3.4 -2.6 2.6
altura: igual
eixos: nenhum
controle: k 1 7 3 1
leitura: r = 2·cos({k}θ)
parametrica verde: 2*cos(k*t)*cos(t) 2*cos(k*t)*sen(t) 0 2*pi
```

## Fácil

**1.** Em $r = 3 + 2\cos\theta$, quanto vale $r$ em $0°$, $90°$ e $180°$?

> [!resposta] Ver a resolução
>
> $5$, $3$ e $1$.

**2.** Quantas pétalas tem $r = \cos 5\theta$? E $r = \cos 4\theta$?

> [!resposta] Ver a resolução
>
> Ímpar: **5**. Par: o dobro, **8**.

**3.** Em $r = \theta$, qual é a distância entre duas voltas seguidas?

> [!resposta] Ver a resolução
>
> $2\pi$, sempre a mesma: é a espiral de Arquimedes.

**4.** $r = 4$ é que curva? E $\theta = 45°$?

> [!resposta] Ver a resolução
>
> Um **círculo** de raio 4. E uma **reta** inclinada, passando pelo centro.

**5.** $r = 2 + 2\cos\theta$ passa pela origem?

> [!resposta] Ver a resolução
>
> Em $180°$: $2 - 2 = 0$. **Sim**, com um bico. É a cardioide.

## Médio

**6.** $r = 1 + 3\cos\theta$ tem laço por dentro? E $r = 3 + \cos\theta$?

> [!resposta] Ver a resolução
>
> O laço aparece quando $r$ fica negativo.
>
> $1 - 3 < 0$: **tem**. $3 - 1 > 0$: **não tem**.

**7.** Ache a área de $r = 2 + 2\cos\theta$.

> [!resposta] Ver a resolução
>
> $\frac{1}{2}\int_0^{2\pi} (2 + 2\cos\theta)^2\, d\theta = \frac{1}{2}(8\pi + 4\pi) = 6\pi$

**8.** Ache a área de **uma** pétala de $r = \cos 3\theta$.

> [!resposta] Ver a resolução
>
> A pétala vai de $-30°$ a $30°$.
>
> $\frac{1}{2}\int_{-\pi/6}^{\pi/6} \cos^2 3\theta\, d\theta = \frac{\pi}{12}$

**9.** A espiral $r = 2^{\theta/2\pi}$ faz o quê a cada volta?

> [!resposta] Ver a resolução
>
> Somar $2\pi$ em $\theta$ soma 1 no expoente: $r$ **dobra**.
>
> É logarítmica: tem a mesma forma em qualquer tamanho, como a concha do náutilo.

**10.** Passe $r = 2\operatorname{sen}\theta$ para $x$ e $y$.

> [!resposta] Ver a resolução
>
> $r^2 = 2r\operatorname{sen}\theta$: $x^2 + y^2 = 2y$.
>
> $x^2 + (y - 1)^2 = 1$: círculo de centro $(0, 1)$ e raio 1.

## Difícil

**11.** Onde $r = 1$ e $r = 2\cos\theta$ se cruzam?

> [!resposta] Ver a resolução
>
> $\cos\theta = \frac{1}{2}$: $\theta = \pm 60°$.
>
> Pontos $\left(\frac{1}{2}, \pm\frac{\sqrt{3}}{2}\right)$.

**12.** Ache a área que está dentro de $r = 2\cos\theta$ e fora de $r = 1$.

> [!resposta] Ver a resolução
>
> $\frac{1}{2}\int_{-\pi/3}^{\pi/3} (4\cos^2\theta - 1)\, d\theta = \frac{\pi}{3} + \frac{\sqrt{3}}{2} \approx 1,91$

**13.** Na lemniscata $r^2 = 4\cos 2\theta$, em que direções não há curva?

> [!resposta] Ver a resolução
>
> $r^2$ não pode ser negativo: $\cos 2\theta \ge 0$.
>
> Só entre $-45°$ e $45°$, e do lado oposto. Para cima e para baixo, **nada**.

**14.** Mostre que, na espiral logarítmica $r = e^{\theta}$, o ângulo entre o raio e a curva é sempre $45°$.

> [!resposta] Ver a resolução
>
> A tangente desse ângulo é $\frac{r}{r'}$.
>
> $\frac{e^{\theta}}{e^{\theta}} = 1$, em qualquer lugar: $45°$.
>
> É o voo da mariposa em volta da lâmpada: ela mantém um ângulo fixo e acaba espiralando.

**15.** Por que $r = \cos 2\theta$ tem 4 pétalas e $r = \cos 3\theta$ só 3?

> [!resposta] Ver a resolução
>
> Nos dois casos, há pétalas com $r$ negativo, desenhadas do lado contrário.
>
> No par, elas caem em lugares **vazios** e formam pétalas novas.
>
> No ímpar, caem **em cima** das que já existiam, e a curva é percorrida duas vezes.

## Muito difícil

**16.** Ache o comprimento da cardioide $r = 1 + \cos\theta$.

> [!resposta] Ver a resolução
>
> Em polares, $ds = \sqrt{r^2 + r'^2}\, d\theta = \sqrt{2 + 2\cos\theta}\, d\theta = 2\left\lvert \cos\frac{\theta}{2} \right\rvert d\theta$.
>
> De $0$ a $\pi$: $\int_0^{\pi} 2\cos\frac{\theta}{2}\, d\theta = 4$.
>
> Total: **8**.

**17.** Ache a área do laço de dentro de $r = 1 + 2\cos\theta$.

> [!resposta] Ver a resolução
>
> $r = 0$ em $120°$ e $240°$: o laço está entre eles.
>
> $\frac{1}{2}\int_{2\pi/3}^{4\pi/3} (1 + 4\cos\theta + 4\cos^2\theta)\, d\theta$
>
> $= \pi - \frac{3\sqrt{3}}{2} \approx 0,544$

**18.** Quatro formigas estão nos cantos de um quadrado de lado 1. Cada uma anda sempre em direção à seguinte. Quanto cada uma anda até se encontrarem?

> [!resposta] Ver a resolução
>
> Por simetria, elas formam sempre um quadrado, que gira e encolhe.
>
> A seguinte anda **perpendicular** à linha entre as duas: não se afasta nem se aproxima por conta própria.
>
> A distância de 1 some só pelo andar da primeira: **1**. O caminho é uma espiral logarítmica, com infinitas voltas e comprimento 1.

**19.** Todas as cordas da cardioide $r = 1 + \cos\theta$ que passam pela origem têm o mesmo tamanho. Mostre.

> [!resposta] Ver a resolução
>
> Uma corda vai do ângulo $\theta$ ao ângulo $\theta + 180°$.
>
> $r(\theta) + r(\theta + 180°) = 1 + \cos\theta + 1 - \cos\theta = 2$.
>
> Sempre **2**, embora a curva não seja um círculo.

**20.** Que curva é $r = \dfrac{1}{\cos\theta + \operatorname{sen}\theta}$? E $r = \dfrac{1}{1 + \cos\theta}$?

> [!resposta] Ver a resolução
>
> A primeira: $r\cos\theta + r\operatorname{sen}\theta = 1$, ou $x + y = 1$. Uma **reta**!
>
> A segunda: $r = 1 - x$, então $x^2 + y^2 = 1 - 2x + x^2$.
>
> $y^2 = 1 - 2x$: uma **parábola** com foco na origem.

## Errou algum? Volte aqui

- **1, 5, 6, 7, 16, 17 e 19:** [Cardioide e limaçons](/conceitos/cardioide-e-limacons)
- **2, 8 e 15:** [Rosáceas](/conceitos/rosaceas)
- **3, 9, 14 e 18:** [Espirais](/conceitos/espirais)
- **4, 10, 11, 12 e 20:** [Coordenadas polares](/conceitos/coordenadas-polares)
- **13:** [Lemniscata](/conceitos/lemniscata)
