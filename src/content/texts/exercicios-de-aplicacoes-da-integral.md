> [!analogia] O pão de forma
>
> Para saber o volume de um pão torto, corte em fatias finas, ache o volume de **uma** e some todas. Toda aplicação da integral é isso. Só muda o que é a fatia: um retângulo, um disco, uma casca, um pedacinho de caminho.

```figura
titulo: A de cima menos a de baixo
plano: -0.4 2.6 -0.5 4.6
altura: 240
controle: c 0.2 1.8 1 0.1
leitura: em x = {c}, a fatia tem altura {2*c-c^2}
entre lilas: 2*x x^2 0 2
curva verde: 2*x
curva ambar: x^2
segmento neutro: c c^2 c 2*c
```

## Aquecimento

**1.** Uma bomba enche a $4t$ litros por minuto. Quanto entra nos 5 primeiros minutos?

> [!resposta] Ver a resolução
>
> $\int_0^5 4t\, dt = \big[2t^2\big]_0^5 = 50$ litros

**2.** Área entre $y = 2x$ e $y = x^2$.

> [!resposta] Ver a resolução
>
> Cruzam em $x = 0$ e $x = 2$. A reta fica em cima.
>
> $\int_0^2 (2x - x^2)\, dx = 4 - \frac{8}{3} = \frac{4}{3}$

**3.** Gire $y = \sqrt{x}$, de 0 a 4, em torno do eixo $x$. Qual é o volume?

> [!resposta] Ver a resolução
>
> Cada fatia é um disco de raio $\sqrt{x}$ e área $\pi x$.
>
> $\int_0^4 \pi x\, dx = 8\pi$

**4.** Uma mola tem $k = 200$ N/m. Quanto trabalho estica de 0 a 0,1 m?

> [!resposta] Ver a resolução
>
> $\int_0^{0,1} 200x\, dx = 100 \cdot 0,01 = 1$ joule

**5.** Pesos de 2 kg em $x = 0$ e 6 kg em $x = 4$. Onde fica o centro de massa?

> [!resposta] Ver a resolução
>
> $\frac{2 \cdot 0 + 6 \cdot 4}{8} = 3$. Mais perto do mais pesado.

## Para firmar

**6.** Área entre $y = 4 - x^2$ e $y = x + 2$.

> [!resposta] Ver a resolução
>
> Cruzam onde $4 - x^2 = x + 2$: $x = -2$ e $x = 1$.
>
> $\int_{-2}^{1} (2 - x - x^2)\, dx = \frac{9}{2}$

**7.** Gire a região entre $y = x$ e $y = x^2$ em torno do eixo $x$.

> [!resposta] Ver a resolução
>
> Anel: disco de raio $x$ menos disco de raio $x^2$.
>
> $\pi\int_0^1 (x^2 - x^4)\, dx = \pi\left(\frac{1}{3} - \frac{1}{5}\right) = \frac{2\pi}{15}$

**8.** Gire a região embaixo de $y = x^2$, de 0 a 2, em torno do eixo $y$, com cascas.

> [!resposta] Ver a resolução
>
> Casca: volta $2\pi x$, altura $x^2$.
>
> $\int_0^2 2\pi x^3\, dx = 2\pi \cdot 4 = 8\pi$

**9.** Uma partícula tem $v(t) = t^2 - 4$ m/s, de 0 a 3 s. Deslocamento e distância?

> [!resposta] Ver a resolução
>
> Deslocamento: $\left[\frac{t^3}{3} - 4t\right]_0^3 = -3$ m.
>
> Ela inverte em $t = 2$. Trechos: $-\frac{16}{3}$ e $+\frac{7}{3}$.
>
> Distância: $\frac{23}{3} \approx 7,67$ m.

**10.** Comprimento de $y = \frac{2}{3}x^{\frac{3}{2}}$, de 0 a 3.

> [!resposta] Ver a resolução
>
> $y' = \sqrt{x}$, então o pedacinho é $\sqrt{1 + x}\, dx$.
>
> $\left[\frac{2}{3}(1 + x)^{\frac{3}{2}}\right]_0^3 = \frac{2}{3}(8 - 1) = \frac{14}{3}$

## Desafio

**11.** Mostre que o volume de uma esfera de raio $R$ é $\frac{4}{3}\pi R^3$.

> [!resposta] Ver a resolução
>
> Gire o meio círculo $y = \sqrt{R^2 - x^2}$ em torno do eixo $x$.
>
> $\pi\int_{-R}^{R} (R^2 - x^2)\, dx = \pi\left(2R^3 - \frac{2R^3}{3}\right) = \frac{4}{3}\pi R^3$

**12.** Um tanque em forma de caixa tem 2 m por 3 m de base e 4 m de água. Quanto trabalho tira toda a água por cima? Use 10.000 N por m³.

> [!resposta] Ver a resolução
>
> A fatia na profundidade $y$ pesa $10000 \cdot 6\, dy$ e sobe $y$.
>
> $\int_0^4 60000y\, dy = 60000 \cdot 8 = 480.000$ joules

**13.** Gire $y = \frac{1}{x}$, de 1 até o infinito, em torno do eixo $x$. O volume é infinito?

> [!resposta] Ver a resolução
>
> $\pi\int_1^{\infty} \frac{1}{x^2}\, dx = \pi$. **Finito!**
>
> Mas a área da superfície é infinita. Cabe só $\pi$ de tinta dentro, e nenhuma lata pintaria a parede. É a trombeta de Gabriel.

**14.** Ache a altura do centro de massa de meio disco de raio $R$.

> [!resposta] Ver a resolução
>
> Pappus: girar o meio disco faz uma esfera. Volume = área vezes caminho do centro.
>
> $\frac{4}{3}\pi R^3 = \frac{\pi R^2}{2} \cdot 2\pi\bar{y}$
>
> $$
> \bar{y} = \frac{4R}{3\pi} \approx 0,42R
> $$

**15.** Que reta horizontal $y = c$ divide ao meio a área entre $y = x^2$ e $y = 4$?

> [!resposta] Ver a resolução
>
> Até a altura $c$, a área é $2\int_0^c \sqrt{y}\, dy = \frac{4}{3}c^{\frac{3}{2}}$.
>
> Inteira ($c = 4$): $\frac{32}{3}$. Metade: $c^{\frac{3}{2}} = 4$.
>
> $c = 4^{\frac{2}{3}} \approx 2,52$. Acima do meio, porque a tigela é mais larga em cima.

## Errou algum? Volte aqui

- **1 e 9:** [Integral de uma taxa: deslocamento e acúmulo](/conceitos/integral-de-uma-taxa)
- **2, 6 e 15:** [Área entre curvas](/conceitos/area-entre-curvas)
- **3, 7, 11 e 13:** [Volume de sólidos: discos e arruelas](/conceitos/volume-por-discos)
- **8:** [Volume de sólidos: cascas cilíndricas](/conceitos/volume-por-cascas)
- **10:** [Comprimento de arco](/conceitos/comprimento-de-arco)
- **4 e 12:** [Trabalho de uma força variável](/conceitos/trabalho-de-uma-forca-variavel)
- **5 e 14:** [Centro de massa](/conceitos/centro-de-massa)
