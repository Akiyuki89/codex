> [!analogia] Chuva no quintal
>
> Quanto choveu no quintal inteiro? Divida o chão em azulejos, veja a água em cima de cada um e some. A integral dupla é essa soma. A ordem não importa: somar fila por fila ou coluna por coluna dá a mesma água.

```figura
titulo: Varrer a região na vertical
plano: -0.4 2.6 -0.4 2.6
altura: 250
controle: a 0.1 2 1 0.1
leitura: em x = {a}, o y vai de 0 até {a}
poligono verde: 0 0 2 0 2 2
segmento ambar: a 0 a a
texto: 0.75 1.25 | y = x
```

## Fácil

**1.** $\displaystyle\iint 6\, dA$ no retângulo $[0, 3] \times [0, 4]$

> [!resposta] Ver a resolução
>
> Altura constante: é uma caixa. $6 \cdot 12 = 72$

**2.** $\displaystyle\int_0^2 \int_0^3 xy\, dy\, dx$

> [!resposta] Ver a resolução
>
> Dentro: $x \cdot \frac{9}{2}$.
>
> Fora: $\frac{9}{2} \cdot \frac{4}{2} = 9$

**3.** $\displaystyle\int_0^1 \int_0^x 2\, dy\, dx$. Que região é essa?

> [!resposta] Ver a resolução
>
> O triângulo entre o eixo $x$ e a reta $y = x$, de área $\frac{1}{2}$.
>
> $2 \cdot \frac{1}{2} = 1$

**4.** $\displaystyle\iiint 1\, dV$ em uma bola de raio 2

> [!resposta] Ver a resolução
>
> Integrar 1 dá o volume: $\frac{4}{3}\pi \cdot 8 = \frac{32\pi}{3}$.

**5.** Em polares, quanto vale $dA$?

> [!resposta] Ver a resolução
>
> $dA = r\, dr\, d\theta$. O $r$ existe porque os pedacinhos longe do centro são mais largos.

## Médio

**6.** Troque a ordem de $\displaystyle\int_0^4 \int_{\sqrt{y}}^{2} f\, dx\, dy$.

> [!resposta] Ver a resolução
>
> Região: $x$ de $\sqrt{y}$ até 2, ou seja, embaixo de $y = x^2$, com $0 \le x \le 2$.
>
> $$
> \int_0^2 \int_0^{x^2} f\, dy\, dx
> $$

**7.** $\displaystyle\iint_R \sqrt{x^2 + y^2}\, dA$ no disco de raio 3

> [!resposta] Ver a resolução
>
> Polares: $\int_0^{2\pi}\int_0^3 r \cdot r\, dr\, d\theta$.
>
> $2\pi \cdot 9 = 18\pi$

**8.** Volume embaixo de $z = 4 - x^2 - y^2$ e acima do chão.

> [!resposta] Ver a resolução
>
> Toca o chão no círculo de raio 2.
>
> $2\pi\int_0^2 (4 - r^2)r\, dr = 2\pi(8 - 4) = 8\pi$

**9.** Área entre $y = x^2$ e $y = \sqrt{x}$ com integral dupla.

> [!resposta] Ver a resolução
>
> $\int_0^1\int_{x^2}^{\sqrt{x}} dy\, dx = \int_0^1 (\sqrt{x} - x^2)\, dx = \frac{2}{3} - \frac{1}{3} = \frac{1}{3}$

**10.** Ache o jacobiano de $x = u + v$, $y = u - v$. O que ele diz sobre as áreas?

> [!resposta] Ver a resolução
>
> $\begin{vmatrix} 1 & 1 \\ 1 & -1 \end{vmatrix} = -2$.
>
> O tamanho é 2: cada área em $(u, v)$ **dobra** em $(x, y)$.

## Difícil

**11.** $\displaystyle\int_0^1 \int_x^1 e^{y^2}\, dy\, dx$

> [!resposta] Ver a resolução
>
> $e^{y^2}$ não tem antiderivada simples. **Troque a ordem.**
>
> $$
> \int_0^1 \int_0^y e^{y^2}\, dx\, dy = \int_0^1 y e^{y^2}\, dy = \frac{e - 1}{2}
> $$
>
> Cerca de $0,859$.

**12.** Calcule $\displaystyle\int_{-\infty}^{\infty} e^{-x^2}\, dx$.

> [!resposta] Ver a resolução
>
> Chame de $I$ e faça $I^2 = \iint e^{-(x^2 + y^2)}\, dA$, no plano todo.
>
> Polares: $2\pi\int_0^{\infty} r e^{-r^2}\, dr = 2\pi \cdot \frac{1}{2} = \pi$.
>
> $I = \sqrt{\pi} \approx 1,77$

**13.** Volume dentro do cone $z = \sqrt{x^2 + y^2}$ e embaixo de $z = 3$.

> [!resposta] Ver a resolução
>
> Cilíndricas: $r$ de 0 a 3 e $z$ de $r$ a 3.
>
> $2\pi\int_0^3 (3 - r)r\, dr = 2\pi \cdot \frac{9}{2} = 9\pi$
>
> Confere com $\frac{1}{3}\pi r^2 h = 9\pi$.

**14.** Uma bola de raio 1 tem densidade igual à distância até o centro. Qual é a massa?

> [!resposta] Ver a resolução
>
> Esféricas: $dV = \rho^2\operatorname{sen}\varphi\, d\rho\, d\varphi\, d\theta$.
>
> $\int_0^1 \rho \cdot \rho^2\, d\rho \cdot 4\pi = \frac{1}{4} \cdot 4\pi = \pi$

**15.** Dois amigos chegam, cada um, em um minuto ao acaso entre 0 e 60. Um espera o outro por 15 minutos. Qual é a chance de se encontrarem?

> [!resposta] Ver a resolução
>
> O quadrado de 60 por 60 são todos os casos. Encontram-se se $\lvert x - y \rvert \le 15$.
>
> Fora sobram dois triângulos de lado 45: $45^2 = 2025$.
>
> $1 - \frac{2025}{3600} = 0,4375$. Cerca de **44%**.

## Muito difícil

**16.** $\displaystyle\iint_R (x + y)^2\, dA$ no quadrado de cantos $(1, 0)$, $(0, 1)$, $(-1, 0)$ e $(0, -1)$.

> [!resposta] Ver a resolução
>
> Troque $u = x + y$ e $v = x - y$: a região vira $-1 \le u \le 1$, $-1 \le v \le 1$.
>
> $dA = \frac{1}{2}\, du\, dv$.
>
> $\frac{1}{2}\int_{-1}^{1}\int_{-1}^{1} u^2\, du\, dv = \frac{1}{2} \cdot \frac{2}{3} \cdot 2 = \frac{2}{3}$

**17.** Ache o volume do que é comum à bola $x^2 + y^2 + z^2 \le 4$ e ao cone $z \ge \sqrt{x^2 + y^2}$.

> [!resposta] Ver a resolução
>
> Em esféricas, o cone é o ângulo de $45°$ com o eixo $z$.
>
> $\int_0^{2\pi}\int_0^{\pi/4}\int_0^2 \rho^2\operatorname{sen}\varphi\, d\rho\, d\varphi\, d\theta = 2\pi \cdot \left(1 - \frac{\sqrt{2}}{2}\right) \cdot \frac{8}{3}$
>
> $\approx 4,91$

**18.** Qual é a distância média de um ponto sorteado em um disco de raio $R$ até o centro? E até a **borda**?

> [!resposta] Ver a resolução
>
> Média: integral dividida pela área. $\frac{1}{\pi R^2}\int_0^{2\pi}\int_0^R r \cdot r\, dr\, d\theta = \frac{2R}{3}$.
>
> Até a borda: $R - \frac{2R}{3} = \frac{R}{3}$.
>
> Há mais espaço perto da borda, por isso a média não é $\frac{R}{2}$.

**19.** $\displaystyle\int_0^1\int_0^1 \frac{1}{1 - xy}\, dx\, dy$ vira uma série famosa. Qual?

> [!resposta] Ver a resolução
>
> $\frac{1}{1 - xy} = \sum_{n=0}^{\infty} x^n y^n$.
>
> Cada termo: $\int_0^1 x^n\, dx \cdot \int_0^1 y^n\, dy = \frac{1}{(n + 1)^2}$.
>
> Soma: $1 + \frac{1}{4} + \frac{1}{9} + \cdots = \frac{\pi^2}{6}$.

**20.** Qual é o volume da bola de raio 1 em **quatro** dimensões?

> [!resposta] Ver a resolução
>
> Fatie pela quarta coordenada $w$: cada fatia é uma bola comum de raio $\sqrt{1 - w^2}$.
>
> $\int_{-1}^{1} \frac{4\pi}{3}(1 - w^2)^{3/2}\, dw$. Com $w = \operatorname{sen} t$: $\frac{4\pi}{3}\int_{-\pi/2}^{\pi/2} \cos^4 t\, dt = \frac{4\pi}{3} \cdot \frac{3\pi}{8}$.
>
> $\frac{\pi^2}{2} \approx 4,93$

## Errou algum? Volte aqui

- **1, 2 e 19:** [Integrais duplas](/conceitos/integrais-duplas)
- **6 e 11:** [Teorema de Fubini: a ordem não importa](/conceitos/teorema-de-fubini)
- **3 e 9:** [Integrais duplas em regiões gerais](/conceitos/integrais-duplas-em-regioes-gerais)
- **5, 7, 8, 12 e 18:** [Integrais duplas em coordenadas polares](/conceitos/integrais-duplas-em-coordenadas-polares)
- **4 e 20:** [Integrais triplas](/conceitos/integrais-triplas)
- **13, 14 e 17:** [Integrais em coordenadas cilíndricas e esféricas](/conceitos/coordenadas-cilindricas-e-esfericas)
- **10 e 16:** [Jacobiano e mudança de variáveis](/conceitos/jacobiano)
- **15:** [Para que servem as integrais múltiplas](/conceitos/aplicacoes-de-integrais-multiplas)
