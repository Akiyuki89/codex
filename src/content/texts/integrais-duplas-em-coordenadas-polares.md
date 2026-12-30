> [!definicao]
>
> Em **coordenadas polares**, a lajota é um pedacinho de anel, e a área dela é $r\, dr\, d\theta$:

$$
\iint_R f(x, y)\, dA = \int_{\alpha}^{\beta}\int_{r_1}^{r_2} f(r\cos\theta,\, r\operatorname{sen}\theta)\; \ambar{r}\, dr\, d\theta
$$

> [!analogia] Fatiar a pizza
>
> Ninguém corta pizza em quadradinhos: sobra borda torta. Corta em **fatias** a partir do centro. Agora corte cada fatia em faixas. Os pedaços perto do centro são minúsculos, e os da borda, grandes, **mesmo que tenham o mesmo ângulo**. É por isso que aparece o $r$: quanto mais longe do centro, maior o pedaço.

```figura
titulo: A mesma abertura, pedaços de tamanhos diferentes
plano: -3.4 3.4 -3.2 3.2
altura: igual
controle: r 0.3 2.6 1.4 0.1
leitura: área do pedaço: r · dr · dθ = {r*0.4*0.5236}
marcas: 1 1
circulo neutro: 0 0 1
circulo neutro: 0 0 2
circulo neutro: 0 0 3
segmento neutro: 0 0 2.598 1.5
segmento neutro: 0 0 1.5 2.598
arco verde: 0 0 r 30 60
arco verde: 0 0 r+0.4 30 60
segmento verde: r*0.866 r*0.5 (r+0.4)*0.866 (r+0.4)*0.5
segmento verde: r*0.5 r*0.866 (r+0.4)*0.5 (r+0.4)*0.866
```

## De onde vem o r

O pedacinho é quase um retângulo:

- um lado é $dr$, a espessura da faixa;
- o outro é um **arco**, de comprimento $r\, d\theta$ ([ângulo em radianos vezes raio](/conceitos/radianos)).

Área: $r\, dr\, d\theta$.

> [!nao] Esquecer o r
>
> É o erro número um do Cálculo 3. Sem ele, a área do círculo de raio 1 sairia $2\pi$, em vez de $\pi$.

## Usar

**Volume embaixo de $z = 4 - x^2 - y^2$, acima do chão.**

### 1. A região

Disco: $x^2 + y^2 \le 4$

### 2. Em polares

$0 \le r \le 2$, $0 \le \theta \le 2\pi$

### 3. Troque

$\int_0^{2\pi}\int_0^2 (4 - r^2)\, r\, dr\, d\theta$

### 4. Calcule

$2\pi\left[2r^2 - \frac{r^4}{4}\right]_0^2 = 8\pi$

Em $x$ e $y$, apareceriam $\sqrt{4 - x^2}$ e uma [troca trigonométrica](/conceitos/substituicao-trigonometrica).

## Descrever a região

| Região | $r$ | $\theta$ |
| --- | --- | --- |
| disco de raio $a$ | $0$ a $a$ | $0$ a $2\pi$ |
| anel | $a$ a $b$ | $0$ a $2\pi$ |
| meio disco de cima | $0$ a $a$ | $0$ a $\pi$ |
| um quarto | $0$ a $a$ | $0$ a $\frac{\pi}{2}$ |

## Quando usar

- A região é círculo, anel, setor ou pétala.
- Aparece $x^2 + y^2$, sobretudo dentro de raiz ou exponencial.

E quando **não** usar: retângulos e triângulos ficam horríveis em polares.

## Círculo fora do centro

$x^2 + y^2 = 2x$ é um círculo de centro $(1, 0)$. Em polares: $r^2 = 2r\cos\theta$, ou $r = 2\cos\theta$. O limite de $r$ depende de $\theta$:

$$
\int_{-\frac{\pi}{2}}^{\frac{\pi}{2}}\int_0^{2\cos\theta} r\, dr\, d\theta = \int_{-\frac{\pi}{2}}^{\frac{\pi}{2}} 2\cos^2\theta\, d\theta = \pi
$$

Área de um círculo de raio 1. Confere.

```figura
titulo: Para cada ângulo, o raio vai até a borda
plano: -0.6 2.6 -1.4 1.4
altura: igual
marcas: 1 1
controle: angulo -85 85 35 5
leitura: θ = {angulo}°: r vai de 0 a {2*cos(angulo*pi/180)}
disco lilas: 1 0 1
seta ambar: 0 0 2*cos(angulo*pi/180)^2 2*cos(angulo*pi/180)*sen(angulo*pi/180)
```

> [!atencao] Uma volta, e não duas
>
> $r = 2\cos\theta$ fecha o círculo de $-\frac{\pi}{2}$ a $\frac{\pi}{2}$. De 0 a $2\pi$, ele seria percorrido **duas vezes**.

## Indo mais fundo: o sino, resolvido

A promessa das [integrais duplas](/conceitos/integrais-duplas) se cumpre aqui. No plano inteiro:

$$
\iint e^{-(x^2 + y^2)}\, dA = \int_0^{2\pi}\int_0^{\infty} e^{-r^2}\, \ambar{r}\, dr\, d\theta
$$

Veja quem apareceu: o $r$, exatamente a peça que faltava para a substituição $u = r^2$. A integral de dentro dá $\frac{1}{2}$, e o total, $\pi$. Logo:

$$
\int_{-\infty}^{\infty} e^{-x^2}\, dx = \sqrt{\pi}
$$

O $r$, que parecia um estorvo, é o herói da história. E é por essa conta que há um $\sqrt{2\pi}$ na fórmula da curva normal. Altura de pessoas, erros de medida, notas de prova: o número $\pi$ está escondido em todas, porque um sino em duas dimensões é **redondo**.

## Treine

**1.** $\iint_R (x^2 + y^2)\, dA$ no disco de raio 2.

> [!resposta] Ver a resposta
>
> $2\pi\int_0^2 r^3\, dr = 8\pi$.

**2.** Área do anel entre $r = 1$ e $r = 3$.

> [!resposta] Ver a resposta
>
> $2\pi\left[\frac{r^2}{2}\right]_1^3 = 8\pi$.

**3.** $\iint_R x\, dA$ no quarto de disco de raio 1, no primeiro quadrante.

> [!resposta] Ver a resposta
>
> $\int_0^{\frac{\pi}{2}}\cos\theta\, d\theta \cdot \int_0^1 r^2\, dr = \frac{1}{3}$.
