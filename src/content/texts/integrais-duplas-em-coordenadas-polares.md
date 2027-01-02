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

“Quase um retângulo” convence? Faça a conta exata, com áreas de fatias de pizza, e veja o erro sumir:

```conta
A área exata do pedacinho de anel
\text{fatia} = \frac{d\theta}{2\pi} \cdot \pi r^2 = \frac{r^2\, d\theta}{2} | a fração da volta vezes a área do disco
\frac{(r + dr)^2\, d\theta}{2} - \frac{r^2\, d\theta}{2} | fatia grande menos fatia pequena: sobra o pedaço de anel
= \frac{(r^2 + 2r\,dr + dr^2 - r^2)\, d\theta}{2} | abra o quadrado e junte
= r\, dr\, d\theta + \frac{dr^2\, d\theta}{2} | $r^2$ cancela; divida cada termo por 2
\approx r\, dr\, d\theta | o último é pequeno ao quadrado e some no limite
```

Com números: $r = 2$, $dr = 0,01$ e $d\theta = 0,1$. A área exata é $0,002005$. A fórmula dá $0,002$.

> [!nao] Esquecer o r
>
> É o erro número um do Cálculo 3. Sem ele, a área do círculo de raio 1 sairia $2\pi$, em vez de $\pi$.

```conta
A área do círculo de raio 1, com e sem o $r$
\int_0^{2\pi}\int_0^1 \ambar{r}\, dr\, d\theta = \int_0^{2\pi} \left[\frac{r^2}{2}\right]_0^1 d\theta | com o $r$
= \int_0^{2\pi} \frac{1}{2}\, d\theta = \frac{1}{2} \cdot 2\pi = \pi | certo
\int_0^{2\pi}\int_0^1 1\, dr\, d\theta = \int_0^{2\pi} 1\, d\theta = \erro{2\pi} | sem o $r$: o dobro da área verdadeira
```

## Usar

**Volume embaixo de $z = 4 - x^2 - y^2$, acima do chão.**

### 1. A região

Disco: $x^2 + y^2 \le 4$

### 2. Em polares

$0 \le r \le 2$, $0 \le \theta \le 2\pi$

### 3. Troque

$\int_0^{2\pi}\int_0^2 (4 - r^2)\, r\, dr\, d\theta$

### 4. Calcule

Volume: $8\pi$

```conta
A integral polar, linha a linha
x^2 + y^2 = r^2 \Rightarrow z = 4 - r^2 | a altura, em polares
(4 - r^2) \cdot \ambar{r} = 4r - r^3 | distribua o $r$ **antes** de integrar
\int_0^2 (4r - r^3)\, dr = \left[2r^2 - \frac{r^4}{4}\right]_0^2 | a de dentro
= 2 \cdot 4 - \frac{16}{4} = 8 - 4 = 4 | em 0 tudo zera
\int_0^{2\pi} 4\, d\theta = 4 \cdot 2\pi = 8\pi | a de fora: 4 não depende do ângulo
```

Confira pelo tamanho: uma lata de raio 2 e altura 4 tem volume $16\pi$, e este morro ocupa a metade dela. $8\pi \approx 25,1$.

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

$x^2 + y^2 = 2x$ é um círculo de centro $(1, 0)$. O limite de $r$ depende de $\theta$:

```conta
Da equação para as polares
x^2 - 2x + 1 + y^2 = 1 \Rightarrow (x - 1)^2 + y^2 = 1 | complete o quadrado: centro $(1, 0)$, raio 1
r^2 = 2r\cos\theta | na equação original, troque $x^2 + y^2$ por $r^2$ e $x$ por $r\cos\theta$
r = 2\cos\theta | divida por $r$: a borda, para cada ângulo
\cos\theta \ge 0 \Rightarrow -\frac{\pi}{2} \le \theta \le \frac{\pi}{2} | o raio não pode ser negativo
```

```conta
A área
\int_0^{2\cos\theta} r\, dr = \left[\frac{r^2}{2}\right]_0^{2\cos\theta} = 2\cos^2\theta | $(2\cos\theta)^2 = 4\cos^2\theta$, dividido por 2
2\cos^2\theta = 1 + \cos 2\theta | identidade do arco dobro
\int_{-\pi/2}^{\pi/2} (1 + \cos 2\theta)\, d\theta = \left[\theta + \frac{\operatorname{sen} 2\theta}{2}\right]_{-\pi/2}^{\pi/2} | a de fora
= \frac{\pi}{2} - \left(-\frac{\pi}{2}\right) + 0 = \pi | $\operatorname{sen}\pi$ e $\operatorname{sen}(-\pi)$ são zero
```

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

Veja quem apareceu: o $r$, exatamente a peça que faltava para a substituição $u = r^2$.

```conta
A área do sino
u = r^2,\; du = 2r\, dr \Rightarrow r\, dr = \frac{du}{2} | a troca que o $r$ tornou possível
\int_0^{\infty} e^{-r^2} r\, dr = \frac{1}{2}\int_0^{\infty} e^{-u}\, du | $r$ de 0 a infinito, $u$ também
= \frac{1}{2}\big[-e^{-u}\big]_0^{\infty} = \frac{1}{2}(0 + 1) = \frac{1}{2} | no infinito $e^{-u}$ some; em 0 vale 1
\int_0^{2\pi} \frac{1}{2}\, d\theta = \frac{1}{2} \cdot 2\pi = \pi | uma volta inteira
I^2 = \pi \Rightarrow I = \sqrt{\pi} \approx 1,77 | o volume era o **quadrado** da área procurada
```

Logo:

$$
\int_{-\infty}^{\infty} e^{-x^2}\, dx = \sqrt{\pi}
$$

O $r$, que parecia um estorvo, é o herói da história. E é por essa conta que há um $\sqrt{2\pi}$ na fórmula da curva normal. Altura de pessoas, erros de medida, notas de prova: o número $\pi$ está escondido em todas, porque um sino em duas dimensões é **redondo**.

## Treine

**1.** $\iint_R (x^2 + y^2)\, dA$ no disco de raio 2.

> [!resposta] Ver a resposta
>
> $x^2 + y^2 = r^2$, e com o $r$ da área fica $r^2 \cdot r = r^3$.
>
> $$
> \int_0^2 r^3\, dr = \left[\frac{r^4}{4}\right]_0^2 = \frac{16}{4} = 4
> $$
>
> Vezes a volta: $4 \cdot 2\pi$ = **$8\pi$**.

**2.** Área do anel entre $r = 1$ e $r = 3$.

> [!resposta] Ver a resposta
>
> $$
> \int_1^3 r\, dr = \left[\frac{r^2}{2}\right]_1^3 = \frac{9}{2} - \frac{1}{2} = 4
> $$
>
> $4 \cdot 2\pi$ = **$8\pi$**.
>
> Confere: disco grande menos pequeno, $9\pi - \pi$.

**3.** $\iint_R x\, dA$ no quarto de disco de raio 1, no primeiro quadrante.

> [!resposta] Ver a resposta
>
> $x = r\cos\theta$, e com o $r$ da área fica $r^2\cos\theta$. O ângulo vai de 0 a $\frac{\pi}{2}$.
>
> $\int_0^1 r^2\, dr = \frac{1}{3}$.
>
> $\int_0^{\pi/2}\cos\theta\, d\theta = \operatorname{sen}\frac{\pi}{2} - \operatorname{sen} 0 = 1$.
>
> $\frac{1}{3} \cdot 1$ = **$\frac{1}{3}$**.
