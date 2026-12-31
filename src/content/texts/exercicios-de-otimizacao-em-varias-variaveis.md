> [!analogia] A bola na cama elástica
>
> Solte uma bola em uma lona cheia de altos e baixos. Ela para onde o chão é plano: no fundo de um buraco (**mínimo**), ou, com muita sorte, em cima de um morro (**máximo**). Na **sela** também é plano, mas um sopro a derruba para o lado. A hessiana diz qual dos três é.

```figura
titulo: A sela
plano: -2.2 2.2 -1.7 1.7
altura: 260
eixos: nenhum
controle: g -90 90 -35 5
vista: g 28
superficie verde: 0.7*(x^2-y^2) -1.1 1.1 -1.1 1.1
ponto3 ambar: 0 0 0
```

## Aquecimento

**1.** Ache o ponto crítico de $f(x, y) = x^2 + y^2 - 2x - 8y$.

> [!resposta] Ver a resolução
>
> $f_x = 2x - 2 = 0$ e $f_y = 2y - 8 = 0$.
>
> $(1, 4)$

**2.** Em um ponto crítico, $f_{xx} = 2$, $f_{yy} = 5$ e $f_{xy} = 1$. O que há ali?

> [!resposta] Ver a resolução
>
> $D = 2 \cdot 5 - 1^2 = 9 > 0$, e $f_{xx} > 0$: **mínimo**.

**3.** E se $f_{xx} = 1$, $f_{yy} = 1$ e $f_{xy} = 3$?

> [!resposta] Ver a resolução
>
> $D = 1 - 9 = -8 < 0$: **sela**. Mesmo com as duas curvaturas positivas.

**4.** Qual é o menor valor de $f(x, y) = (x - 3)^2 + (y + 1)^2 + 5$?

> [!resposta] Ver a resolução
>
> Quadrados não ficam negativos. O menor é **5**, em $(3, -1)$.

**5.** Dê um passo de gradiente descendente em $f(x, y) = x^2 + y^2$, de $(4, 2)$, com $\alpha = 0,25$.

> [!resposta] Ver a resolução
>
> $\nabla f = (8, 4)$.
>
> $(4, 2) - 0,25 \cdot (8, 4) = (2, 1)$

## Para firmar

**6.** Ache e classifique os críticos de $f(x, y) = x^3 + y^2 - 12x$.

> [!resposta] Ver a resolução
>
> $3x^2 - 12 = 0$ e $2y = 0$: $(2, 0)$ e $(-2, 0)$.
>
> $D = 6x \cdot 2 - 0 = 12x$.
>
> Em $(2, 0)$: $D > 0$ e $f_{xx} > 0$, **mínimo**. Em $(-2, 0)$: $D < 0$, **sela**.

**7.** Ache o maior valor de $xy$ com $x + y = 10$, por Lagrange.

> [!resposta] Ver a resolução
>
> $\nabla(xy) = \lambda\nabla(x + y)$: $y = \lambda$ e $x = \lambda$.
>
> Então $x = y = 5$, e o produto é **25**.

**8.** Ache o ponto da reta $x + 2y = 10$ mais perto da origem.

> [!resposta] Ver a resolução
>
> Minimize $x^2 + y^2$. $2x = \lambda$ e $2y = 2\lambda$: $y = 2x$.
>
> $x + 4x = 10$: ponto $(2, 4)$, a $\sqrt{20} \approx 4,47$.

**9.** Ache o máximo e o mínimo de $f(x, y) = x^2 + y^2 - 2x$ no disco $x^2 + y^2 \le 4$.

> [!resposta] Ver a resolução
>
> Dentro: crítico $(1, 0)$, com valor $-1$.
>
> Na borda, $x^2 + y^2 = 4$: $f = 4 - 2x$, de $0$ (em $x = 2$) a $8$ (em $x = -2$).
>
> Mínimo **−1**, máximo **8**.

**10.** Uma caixa **sem tampa** precisa ter 32 cm³. Que medidas gastam menos papelão?

> [!resposta] Ver a resolução
>
> $z = \frac{32}{xy}$, e a área é $xy + \frac{64}{x} + \frac{64}{y}$.
>
> $y = \frac{64}{x^2}$ e $x = \frac{64}{y^2}$: por simetria, $x^3 = 64$.
>
> $4 \times 4 \times 2$ cm. A altura é metade do lado.

## Desafio

**11.** Ache e classifique os críticos de $f(x, y) = x^3 + y^3 - 3xy$.

> [!resposta] Ver a resolução
>
> $x^2 = y$ e $y^2 = x$: $x^4 = x$, então $x = 0$ ou $x = 1$.
>
> $D = 36xy - 9$.
>
> $(0, 0)$: $D = -9$, **sela**. $(1, 1)$: $D = 27$ e $f_{xx} = 6$, **mínimo**, com valor $-1$.

**12.** O teste da hessiana dá $D = 0$ em $(0, 0)$ para $f(x, y) = x^4 + y^4$. E agora?

> [!resposta] Ver a resolução
>
> O teste não decide. Olhe a função: $x^4 + y^4$ nunca é negativa e vale 0 só ali.
>
> É um **mínimo**. Já em $x^4 - y^4$, com o mesmo $D = 0$, é uma sela.

**13.** Ache o maior volume de uma caixa com diagonal igual a $\sqrt{12}$.

> [!resposta] Ver a resolução
>
> Maximize $xyz$ com $x^2 + y^2 + z^2 = 12$.
>
> Lagrange: $yz = 2\lambda x$, $xz = 2\lambda y$, $xy = 2\lambda z$. Multiplicando cada uma pela sua letra: $x^2 = y^2 = z^2 = 4$.
>
> Um cubo de lado 2: volume **8**.

**14.** Uma empresa gasta $x$ e $y$ mil reais em dois anúncios e vende $20\sqrt{x} + 10\sqrt{y}$ unidades. Com 50 mil, como dividir?

> [!resposta] Ver a resolução
>
> O último real precisa render o mesmo nos dois: $\frac{10}{\sqrt{x}} = \frac{5}{\sqrt{y}}$.
>
> $\sqrt{x} = 2\sqrt{y}$, então $x = 4y$.
>
> $x = 40$ e $y = 10$ mil.

**15.** Em $f(x, y) = x^2 + 25y^2$, que passo $\alpha$ faz o gradiente descendente explodir?

> [!resposta] Ver a resolução
>
> Em $y$: $y - \alpha \cdot 50y = (1 - 50\alpha)y$.
>
> Para encolher, $\lvert 1 - 50\alpha \rvert < 1$: $\alpha < 0,04$.
>
> Acima de $0,04$, o $y$ salta cada vez mais longe. É o vale estreito que manda no passo.

## Errou algum? Volte aqui

- **1 e 4:** [Pontos críticos e ponto de sela](/conceitos/pontos-criticos-em-varias-variaveis)
- **2, 3, 6, 11 e 12:** [Teste da segunda derivada: a Hessiana](/conceitos/teste-da-hessiana)
- **9 e 10:** [Máximos e mínimos em uma região fechada](/conceitos/maximos-e-minimos-em-uma-regiao)
- **7, 8, 13 e 14:** [Multiplicadores de Lagrange](/conceitos/multiplicadores-de-lagrange)
- **5 e 15:** [Gradiente descendente: descer a montanha](/conceitos/gradiente-descendente-no-calculo)
