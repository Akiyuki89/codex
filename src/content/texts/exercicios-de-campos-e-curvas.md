> [!analogia] Pedalar no vento
>
> O campo é o vento: em cada ponto da cidade, uma seta. A integral de linha soma a **ajuda** que ele deu no caminho. A favor soma, contra subtrai, de lado não conta. Se o campo é conservativo, o vento é honesto: ir e voltar dá sempre zero.

```figura
titulo: Um campo que gira
plano: -3 3 -2.2 2.2
altura: 260
campo neutro: 0-y x 1
circulo verde: 0 0 1.5
seta ambar: 1.06 1.06 0.4 1.72
```

## Fácil

**1.** $\vec{F}(x, y) = (2y, -x)$. Que seta fica no ponto $(3, 1)$?

> [!resposta] Ver a resolução
>
> $(2, -3)$: um pouco para a direita e bastante para baixo.

**2.** Um fio reto vai de $(0, 0)$ a $(3, 4)$ e pesa 2 g por cm. Quanto pesa?

> [!resposta] Ver a resolução
>
> Comprimento 5. $\int_C 2\, ds = 2 \cdot 5 = 10$ g

**3.** O vento é $(5, 0)$ em todo lugar. Que trabalho ele faz de $(0, 0)$ a $(0, 7)$?

> [!resposta] Ver a resolução
>
> O caminho é para cima, e o vento, de lado: **zero**.

**4.** $f(x, y) = x^2 y$. Qual é o trabalho de $\nabla f$ de $(0, 0)$ a $(2, 3)$?

> [!resposta] Ver a resolução
>
> Fim menos começo: $f(2, 3) - f(0, 0) = 12$.

**5.** $(2xy, x^2)$ é conservativo?

> [!resposta] Ver a resolução
>
> As cruzadas batem? $\frac{\partial}{\partial y}(2xy) = 2x$ e $\frac{\partial}{\partial x}(x^2) = 2x$. **Sim.**
>
> Potencial: $x^2 y$.

## Médio

**6.** Calcule $\displaystyle\int_C \vec{F} \cdot d\vec{r}$ com $\vec{F} = (y, x^2)$ e $C$: $(t, t^2)$, de $t = 0$ a $1$.

> [!resposta] Ver a resolução
>
> No caminho: $\vec{F} = (t^2, t^2)$ e $d\vec{r} = (1, 2t)\, dt$.
>
> $\int_0^1 (t^2 + 2t^3)\, dt = \frac{1}{3} + \frac{1}{2} = \frac{5}{6}$

**7.** Refaça com o mesmo $\vec{F}$, em linha reta de $(0, 0)$ a $(1, 1)$. Deu igual?

> [!resposta] Ver a resolução
>
> $(t, t)$: $\int_0^1 (t + t^2)\, dt = \frac{5}{6}$.
>
> Deu **igual por acaso**. O campo não é conservativo: as cruzadas dão $1$ e $2x$. Por outro caminho (pelo eixo $x$ e subindo), dá 1.

**8.** Ache o potencial de $\vec{F} = (y^2 + 1,\ 2xy + 3)$.

> [!resposta] Ver a resolução
>
> Integre a primeira em $x$: $xy^2 + x + g(y)$.
>
> Derive em $y$: $2xy + g'(y) = 2xy + 3$, então $g = 3y$.
>
> $f = xy^2 + x + 3y$

**9.** Use Green: $\displaystyle\oint_C (x - y)\, dx + (x + y)\, dy$, no círculo de raio 2, anti-horário.

> [!resposta] Ver a resolução
>
> $Q_x - P_y = 1 - (-1) = 2$.
>
> $2 \cdot \text{área} = 2 \cdot 4\pi = 8\pi$

**10.** Calcule $\displaystyle\int_C x\, ds$ no quarto de círculo de raio 1, no primeiro quadrante.

> [!resposta] Ver a resolução
>
> $(\cos t, \operatorname{sen} t)$, com $ds = dt$.
>
> $\int_0^{\pi/2} \cos t\, dt = 1$

## Difícil

**11.** Ache a área da elipse $x = a\cos t$, $y = b\operatorname{sen} t$ com Green.

> [!resposta] Ver a resolução
>
> Área $= \frac{1}{2}\oint x\, dy - y\, dx$.
>
> $\frac{1}{2}\int_0^{2\pi} (ab\cos^2 t + ab\operatorname{sen}^2 t)\, dt = \frac{1}{2} \cdot 2\pi ab = \pi ab$

**12.** $\vec{F} = \left(\dfrac{-y}{x^2 + y^2}, \dfrac{x}{x^2 + y^2}\right)$ tem as cruzadas iguais. Mesmo assim, a volta no círculo de raio 1 dá $2\pi$. Por quê?

> [!resposta] Ver a resolução
>
> O campo **não existe** na origem, que fica dentro do círculo.
>
> O teste só garante conservativo em região **sem buraco**. Aqui há um furo, e cada volta em torno dele soma $2\pi$.

**13.** Trabalho de $(e^x\cos y,\ -e^x\operatorname{sen} y)$ em uma curva complicada, de $(0, 0)$ a $(1, \pi)$.

> [!resposta] Ver a resolução
>
> É o gradiente de $f = e^x\cos y$. Esqueça a curva.
>
> $f(1, \pi) - f(0, 0) = -e - 1 \approx -3,72$

**14.** Green em região com buraco: $\displaystyle\oint -y\, dx + x\, dy$ na borda do anel entre os raios 1 e 3.

> [!resposta] Ver a resolução
>
> $Q_x - P_y = 2$, e a área é $9\pi - \pi = 8\pi$.
>
> $16\pi$. A borda de fora gira no anti-horário, e a de dentro, no **horário**.

**15.** Que curva fechada dá o maior valor de $\displaystyle\oint (y^3 - 4y)\, dx$?

> [!resposta] Ver a resolução
>
> Green: $-P_y = 4 - 3y^2$.
>
> Vale a pena incluir só onde é positivo: $\lvert y \rvert < \frac{2}{\sqrt{3}}$.
>
> Em $x$ não há limite: quanto mais comprida a faixa, maior. **Não existe** uma melhor, só a melhor altura.

## Muito difícil

**16.** Ache $\displaystyle\oint_C (y^2 + e^{x^2})\, dx + (3xy - \operatorname{sen} y^2)\, dy$ na borda do triângulo $(0, 0)$, $(1, 0)$, $(1, 1)$, anti-horária.

> [!resposta] Ver a resolução
>
> As partes $e^{x^2}$ e $\operatorname{sen} y^2$ são impossíveis de integrar direto, mas somem em Green.
>
> $Q_x - P_y = 3y - 2y = y$.
>
> $\int_0^1\int_0^x y\, dy\, dx = \int_0^1 \frac{x^2}{2}\, dx = \frac{1}{6}$

**17.** Com Green, ache a área do polígono de cantos $(0, 0)$, $(4, 0)$, $(5, 3)$ e $(1, 4)$.

> [!resposta] Ver a resolução
>
> Em cada lado reto, $\frac{1}{2}\int (x\, dy - y\, dx)$ vale $\frac{1}{2}(x_1y_2 - x_2y_1)$.
>
> Lados: $0$, $12$, $20 - 3 = 17$ e $0$.
>
> $\frac{29}{2} = 14,5$. É a fórmula do cadarço.

**18.** Uma partícula vai de $(1, 0)$ a $(-1, 0)$ no campo $\left(\frac{-y}{x^2 + y^2}, \frac{x}{x^2 + y^2}\right)$. Compare o trabalho pelo semicírculo de cima e pelo de baixo.

> [!resposta] Ver a resolução
>
> O campo mede quanto o **ângulo** gira.
>
> Por cima, gira $+\pi$. Por baixo, $-\pi$.
>
> A diferença é $2\pi$, uma volta inteira em torno do buraco da origem. Por isso não há um potencial único.

**19.** Ache $a$ e $b$ para $\vec{F} = (axy + y^2,\ x^2 + bxy)$ ser conservativo. Depois calcule o trabalho de $(1, 1)$ a $(2, 3)$.

> [!resposta] Ver a resolução
>
> Cruzadas: $ax + 2y = 2x + by$, então $a = 2$ e $b = 2$.
>
> Potencial: $f = x^2y + xy^2$.
>
> $f(2, 3) - f(1, 1) = (12 + 18) - 2 = 28$

**20.** Mostre que, em uma curva fechada, $\displaystyle\oint f\, \nabla g \cdot d\vec{r} = -\oint g\, \nabla f \cdot d\vec{r}$.

> [!resposta] Ver a resolução
>
> Regra do produto: $\nabla(fg) = f\,\nabla g + g\,\nabla f$.
>
> O trabalho de um gradiente em curva fechada é **zero**: sai e volta ao mesmo valor de $fg$.
>
> Então as duas parcelas somam zero. É a integração por partes, em uma curva.

## Errou algum? Volte aqui

- **1:** [Campos vetoriais](/conceitos/campos-vetoriais)
- **2 e 10:** [Integral de linha de uma função](/conceitos/integral-de-linha-de-um-campo-escalar)
- **3, 6 e 7:** [Integral de linha de um campo: trabalho](/conceitos/integral-de-linha-de-um-campo-vetorial)
- **5, 8, 12, 18 e 19:** [Campos conservativos e função potencial](/conceitos/campos-conservativos)
- **4, 13 e 20:** [Teorema fundamental das integrais de linha](/conceitos/teorema-fundamental-das-integrais-de-linha)
- **9, 11, 14, 15, 16 e 17:** [Teorema de Green](/conceitos/teorema-de-green)
