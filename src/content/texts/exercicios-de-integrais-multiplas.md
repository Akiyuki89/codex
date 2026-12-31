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

## Aquecimento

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

## Para firmar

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

## Desafio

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

## Errou algum? Volte aqui

- **1 e 2:** [Integrais duplas](/conceitos/integrais-duplas)
- **6 e 11:** [Teorema de Fubini: a ordem não importa](/conceitos/teorema-de-fubini)
- **3 e 9:** [Integrais duplas em regiões gerais](/conceitos/integrais-duplas-em-regioes-gerais)
- **5, 7, 8 e 12:** [Integrais duplas em coordenadas polares](/conceitos/integrais-duplas-em-coordenadas-polares)
- **4:** [Integrais triplas](/conceitos/integrais-triplas)
- **13 e 14:** [Integrais em coordenadas cilíndricas e esféricas](/conceitos/coordenadas-cilindricas-e-esfericas)
- **10:** [Jacobiano e mudança de variáveis](/conceitos/jacobiano)
- **15:** [Para que servem as integrais múltiplas](/conceitos/aplicacoes-de-integrais-multiplas)
