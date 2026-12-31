> [!analogia] Raio X da figura
>
> O médico não abre o paciente: tira **fatias** de imagem e monta o corpo na cabeça. Faça igual com a equação. Fixe $z$ e veja a fatia deitada; fixe $x$ e veja a de lado. Círculo embaixo e parábola de lado? É uma tigela. Círculo embaixo e hipérbole de lado? É uma torre de usina.

```figura
titulo: O número do lado direito muda a figura
plano: -4 4 -3.4 3.4
altura: igual
eixos: nenhum
controle: k 0 2 1 0.25
leitura: x² + y² − z² = {k}
superficie3 verde: raiz(k+u^2)*cos(v) raiz(k+u^2)*sen(v) u -2 2 0 2*pi
```

## Fácil

**1.** Quais são os semieixos de $\frac{x^2}{9} + \frac{y^2}{4} + z^2 = 1$?

> [!resposta] Ver a resolução
>
> $3$, $2$ e $1$. É um **elipsoide**.

**2.** Que figura é $z = x^2 + y^2$?

> [!resposta] Ver a resolução
>
> Fatias redondas que crescem para cima: **paraboloide**, a tigela.

**3.** Que figura é $x^2 + y^2 - z^2 = 1$?

> [!resposta] Ver a resolução
>
> Um sinal negativo: hiperboloide de **uma** folha, em torno do eixo $z$.

**4.** E $x^2 + y^2 - z^2 = -1$?

> [!resposta] Ver a resolução
>
> Troque os sinais: $z^2 - x^2 - y^2 = 1$, com dois negativos.
>
> Hiperboloide de **duas** folhas: não há nada entre $z = -1$ e $z = 1$.

**5.** E $z^2 = x^2 + y^2$?

> [!resposta] Ver a resolução
>
> O raio é igual à altura: **cone** duplo.

## Médio

**6.** Corte $z = x^2 + 4y^2$ na altura 4. Que figura aparece?

> [!resposta] Ver a resolução
>
> $x^2 + 4y^2 = 4$, ou $\frac{x^2}{4} + y^2 = 1$.
>
> **Elipse** com semieixos 2 e 1.

**7.** Corte $x^2 + y^2 - z^2 = 1$ em $z = 2$ e em $y = 0$.

> [!resposta] Ver a resolução
>
> Em $z = 2$: $x^2 + y^2 = 5$, círculo de raio $\sqrt{5}$.
>
> Em $y = 0$: $x^2 - z^2 = 1$, hipérbole.

**8.** Ache o volume de $x^2 + 2y^2 + 3z^2 = 6$.

> [!resposta] Ver a resolução
>
> Semieixos: $\sqrt{6}$, $\sqrt{3}$ e $\sqrt{2}$, com produto $\sqrt{36} = 6$.
>
> $\frac{4}{3}\pi \cdot 6 = 8\pi$

**9.** Em torno de que eixo fica $y = x^2 + z^2$?

> [!resposta] Ver a resolução
>
> Do eixo $y$, a letra que está sozinha. A tigela está deitada.

**10.** Reconheça $4x^2 - y^2 + 2z^2 + 4 = 0$.

> [!resposta] Ver a resolução
>
> $\frac{y^2}{4} - x^2 - \frac{z^2}{2} = 1$: dois negativos.
>
> Hiperboloide de **duas** folhas, no eixo $y$, com pontas em $y = \pm 2$.

## Difícil

**11.** Reconheça $x^2 + y^2 - 4z^2 - 2x + 8z = 7$ e diga o centro.

> [!resposta] Ver a resolução
>
> $(x - 1)^2 + y^2 - 4(z - 1)^2 = 7 + 1 - 4 = 4$
>
> Uma folha, com centro $(1, 0, 1)$ e cintura de raio 2.

**12.** Uma torre de usina é um hiperboloide com cintura de 20 m de raio. A 60 m acima da cintura, o raio é 25 m. Qual é o raio 100 m **abaixo** dela?

> [!resposta] Ver a resolução
>
> $r^2 = 400\left(1 + \frac{z^2}{c^2}\right)$. Em 60: $\frac{625}{400} = 1,5625$, então $\frac{60}{c} = 0,75$ e $c = 80$.
>
> Em 100: $20\sqrt{1 + 1,5625} \approx 32$ m.

**13.** Ache o plano tangente a $x^2 + 2y^2 + 3z^2 = 6$ em $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> Gradiente: $(2x, 4y, 6z) = (2, 4, 6)$, ou $(1, 2, 3)$.
>
> $x + 2y + 3z = 6$

**14.** O que é $x^2 + y^2 + kz^2 = 1$, conforme o $k$?

> [!resposta] Ver a resolução
>
> $k > 0$: elipsoide ($k = 1$ é a esfera).
>
> $k = 0$: cilindro.
>
> $k < 0$: hiperboloide de uma folha.
>
> O cilindro é o elipsoide esticado sem fim.

**15.** Ache a curva em que $z = x^2 + y^2$ e $z = 2 - x^2 - y^2$ se encontram e o volume entre as duas.

> [!resposta] Ver a resolução
>
> $x^2 + y^2 = 1$, na altura 1: círculo de raio 1.
>
> Volume: $2\pi\int_0^1 (2 - 2r^2)\, r\, dr = 2\pi\left(1 - \frac{1}{2}\right) = \pi$.

## Muito difícil

**16.** Que figura é $2xy + z^2 = 1$?

> [!resposta] Ver a resolução
>
> Gire $45°$: com $u = \frac{x + y}{\sqrt{2}}$ e $v = \frac{x - y}{\sqrt{2}}$, $2xy = u^2 - v^2$.
>
> $u^2 - v^2 + z^2 = 1$: um negativo.
>
> Hiperboloide de **uma** folha em torno da reta $(1, -1, 0)$.

**17.** E $xy + yz + zx = 1$?

> [!resposta] Ver a resolução
>
> $(x + y + z)^2 = x^2 + y^2 + z^2 + 2(xy + yz + zx)$.
>
> Seja $u = \frac{x + y + z}{\sqrt{3}}$, a altura na direção $(1, 1, 1)$, e $r$ a distância até esse eixo: $3u^2 = u^2 + r^2 + 2$.
>
> $u^2 - \frac{r^2}{2} = 1$: hiperboloide de **duas** folhas em torno de $(1, 1, 1)$.

**18.** Ache a maior caixa que cabe no elipsoide $\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1$.

> [!resposta] Ver a resolução
>
> Volume $8xyz$. As três parcelas somam 1, e o produto delas é máximo quando são iguais: $\frac{1}{3}$ cada.
>
> $x = \frac{a}{\sqrt{3}}$, e assim por diante.
>
> $\frac{8abc}{3\sqrt{3}}$: cerca de 37% do elipsoide.

**19.** A torre $x^2 + y^2 - z^2 = 1$ é toda curva. Mostre que por $(1, 0, 0)$ passam duas **retas** inteiras que estão nela.

> [!resposta] Ver a resolução
>
> Tente $(1, t, t)$: $1 + t^2 - t^2 = 1$. Sempre vale!
>
> $(1, t, -t)$ também.
>
> Gire essas duas em torno do eixo $z$ e elas cobrem a figura toda. Por isso dá para fazer a torre com barras retas.

**20.** Que figura formam os pontos à mesma distância das retas $(t, 0, 1)$ e $(0, t, -1)$?

> [!resposta] Ver a resolução
>
> Distâncias ao quadrado: $y^2 + (z - 1)^2$ e $x^2 + (z + 1)^2$.
>
> Iguale: $y^2 - 2z = x^2 + 2z$, então $z = \frac{y^2 - x^2}{4}$.
>
> Uma **sela**. No plano, entre duas retas, daria só uma reta.

## Errou algum? Volte aqui

- **1, 8, 13 e 18:** [Elipsoide](/conceitos/elipsoide)
- **2, 6, 9 e 20:** [Paraboloides](/conceitos/paraboloides)
- **3, 4, 7 e 12:** [Hiperboloides](/conceitos/hiperboloides)
- **5, 10, 11 e 14:** [Reconhecer uma quádrica](/conceitos/reconhecer-uma-quadrica)
- **16 e 17:** [Quádricas fora do lugar e giradas](/conceitos/quadricas-giradas)
- **15:** [Interseção de superfícies](/conceitos/intersecao-de-superficies)
- **19:** [Superfícies regradas](/conceitos/superficies-regradas)
