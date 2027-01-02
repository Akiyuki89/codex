> [!definicao]
>
> A **área entre duas curvas**, de $a$ até $b$, é a integral da distância vertical entre elas:

$$
A = \int_a^b \big(\verde{\text{de cima}} - \lilas{\text{de baixo}}\big)\, dx
$$

> [!analogia] O recheio do pastel
>
> A curva de cima é a massa de cima. A de baixo, a massa de baixo. O recheio é o que há **entre** elas. Para saber quanto cabe, corte o pastel em tirinhas em pé. Cada tirinha tem altura igual à massa de cima **menos** a de baixo. Some todas.

```figura
titulo: Tirinhas entre as duas curvas
plano: -0.6 3.4 -0.8 5
altura: 280
passo: As curvas se cruzam em 0 e em 2. Esses são os limites.
curva verde: 4*x-x^2
curva lilas: x^2
ponto ambar: 0 0
ponto ambar: 2 4
passo: Uma tirinha: altura (4x − x²) − x².
curva verde: 4*x-x^2
curva lilas: x^2
segmento ambar: 1 1 1 3 | altura @ 1.45 2.1
passo: Somando todas, de 0 a 2: a área é 8/3.
curva verde: 4*x-x^2
curva lilas: x^2
entre ambar: 4*x-x^2 x^2 0 2
texto ambar: 1 2 | 8/3
```

## O roteiro

**Área entre $y = 4x - x^2$ e $y = x^2$.**

```conta
Onde elas se cruzam
4x - x^2 = x^2 | no cruzamento, as duas têm a mesma altura
4x - 2x^2 = 0 | passe tudo para um lado
2x(2 - x) = 0 | ponha $2x$ em evidência
x = 0 \quad \text{ou} \quad x = 2 | um produto é zero quando um dos fatores é zero: esses são os limites
```

```conta
A altura da tirinha
x = 1: \; 4 - 1 = 3 \;\text{ contra }\; 1 | teste um ponto entre os limites: a primeira curva está em cima
\verde{(4x - x^2)} - \lilas{x^2} = 4x - 2x^2 | de cima menos de baixo
```

```conta
Somar as tirinhas
\int_0^2 (4x - 2x^2)\, dx = \left[2x^2 - \frac{2x^3}{3}\right]_0^2 | antiderive: $4 \cdot \frac{x^2}{2}$ e $2 \cdot \frac{x^3}{3}$
= \left(2 \cdot 4 - \frac{2 \cdot 8}{3}\right) - 0 | ponha 2; em zero, tudo some
= 8 - \frac{16}{3} = \frac{24 - 16}{3} = \frac{8}{3} | mesmo denominador; dá perto de 2,67
```

**Confira com 4 tirinhas** de largura $0,5$, medidas no meio: as alturas em $0,25$; $0,75$; $1,25$; $1,75$ são $0,875$; $1,875$; $1,875$; $0,875$. Somam $5,5$, e $5,5 \cdot 0,5 = 2,75$. Perto de 2,67.

> [!sim] O eixo não importa
>
> A fórmula vale mesmo se as curvas passam por baixo do eixo. A **distância** entre elas é sempre “cima menos baixo”, com o sinal que tiverem. Se a de cima está em $-1$ e a de baixo em $-4$, a altura é $-1 - (-4) = 3$.

## Quando elas trocam de lugar

**Área entre $\operatorname{sen} x$ e $\cos x$, de 0 a $\pi$.** Cruzam em $\frac{\pi}{4}$. Antes, o cosseno está em cima. Depois, o seno.

```figura
titulo: Troca de posição pede duas integrais
plano: -0.2 3.4 -1.3 1.5
altura: 240
marcas: pi/4 0.5
curva verde: sen(x) 0 pi
curva lilas: cos(x) 0 pi
entre lilas: cos(x) sen(x) 0 pi/4
entre verde: sen(x) cos(x) pi/4 pi
ponto ambar: pi/4 raiz(2)/2
```

$$
\int_0^{\frac{\pi}{4}} (\cos x - \operatorname{sen} x)\, dx + \int_{\frac{\pi}{4}}^{\pi} (\operatorname{sen} x - \cos x)\, dx
$$

```conta
O primeiro pedaço, com o cosseno em cima
\cos x = \sen x \Rightarrow x = \frac{\pi}{4} | seno e cosseno são iguais em 45°: ali se separa
\int_0^{\frac{\pi}{4}} (\cos x - \sen x)\, dx = \big[\sen x + \cos x\big]_0^{\frac{\pi}{4}} | a integral de $-\operatorname{sen} x$ é $+\cos x$
= \left(\frac{\sqrt{2}}{2} + \frac{\sqrt{2}}{2}\right) - (0 + 1) | em 45°, os dois valem $\frac{\sqrt{2}}{2}$
= \sqrt{2} - 1 | duas metades de $\sqrt{2}$ fazem $\sqrt{2}$; dá 0,41
```

```conta
O segundo pedaço, com o seno em cima
\int_{\frac{\pi}{4}}^{\pi} (\sen x - \cos x)\, dx = \big[-\cos x - \sen x\big]_{\frac{\pi}{4}}^{\pi} | antiderive cada um
= (-(-1) - 0) - \left(-\frac{\sqrt{2}}{2} - \frac{\sqrt{2}}{2}\right) | $\cos\pi = -1$ e $\operatorname{sen}\pi = 0$
= 1 + \sqrt{2} | menos com menos dá mais; dá 2,41
(\sqrt{2} - 1) + (1 + \sqrt{2}) = 2\sqrt{2} | some os dois pedaços: perto de 2,83
```

> [!nao] Integrar tudo de uma vez
>
> Sem separar, os pedaços se **descontam**, e a “área” sai menor que a real, ou até negativa. Aqui daria $(\sqrt{2} - 1) - (1 + \sqrt{2}) = -2$.

## Fatiar deitado

**Área entre $x = y^2$ e $y = x - 2$.** Com tirinhas em pé, a de baixo muda no meio do caminho: duas integrais. Com tirinhas **deitadas**, uma resolve: **direita menos esquerda**, em $y$.

```figura
titulo: Tirinhas deitadas: direita menos esquerda
plano: -0.6 5.2 -1.8 2.8
altura: 280
parametrica verde: t^2 t -1.6 2.25
curva lilas: x-2 0.3 4.7
ponto ambar: 1 -1
ponto ambar: 4 2
passo: Uma tirinha vai da parábola até a reta.
segmento ambar: 0.25 0.5 2.5 0.5
passo: Ela varre de y = −1 até y = 2.
poligono ambar: 1 -1 0.25 -0.5 0 0 0.25 0.5 1 1 2.25 1.5 4 2
```

- Reta: $x = y + 2$, à direita. Parábola: $x = y^2$, à esquerda.
- Cruzam quando $y^2 = y + 2$: $y = -1$ e $y = 2$.

```conta
Os cruzamentos
y^2 = y + 2 | as duas têm o mesmo $x$
y^2 - y - 2 = 0 | passe tudo para um lado
(y - 2)(y + 1) = 0 | dois números com produto $-2$ e soma 1: são 2 e $-1$
y = -1 \quad \text{e} \quad y = 2 | os limites, lidos no eixo em pé
```

```conta
Somar as tirinhas deitadas
\int_{-1}^{2} (y + 2 - y^2)\, dy = \left[\frac{y^2}{2} + 2y - \frac{y^3}{3}\right]_{-1}^{2} | antiderive em $y$
\text{em } 2:\; 2 + 4 - \frac{8}{3} = \frac{10}{3} | ponta de cima
\text{em } -1:\; \frac{1}{2} - 2 + \frac{1}{3} = -\frac{7}{6} | ponta de baixo: $(-1)^3 = -1$ troca o sinal
\frac{10}{3} + \frac{7}{6} = \frac{27}{6} = \frac{9}{2} | subtrair um negativo é somar
```

```conta
Confira em pé, com duas integrais
\int_0^1 2\sqrt{x}\, dx = \frac{4}{3} | de 0 a 1: de $-\sqrt{x}$ até $\sqrt{x}$
\int_1^4 \big(\sqrt{x} - (x - 2)\big)\, dx = \frac{19}{6} | de 1 a 4: da reta até $\sqrt{x}$
\frac{8}{6} + \frac{19}{6} = \frac{27}{6} = \frac{9}{2} | o mesmo resultado, com mais trabalho
```

> [!atencao] Como decidir
>
> Pergunte: em que direção a tirinha começa sempre na **mesma** curva e termina sempre na **mesma**? Fatie nela.

## Sem saber os limites

Se o problema diz “região limitada por”, os limites são os **cruzamentos**. Sempre faça um esboço rápido: ele mostra quem está em cima e quantos pedaços há.

## Indo mais fundo: a área da desigualdade

Desenhe um quadrado. No eixo deitado, a porcentagem da população, da mais pobre à mais rica. No em pé, a porcentagem da **renda** que ela soma. Se todos ganhassem igual, a linha seria a diagonal. Na vida real, ela fica embaixo, em forma de barriga: a **curva de Lorenz**.

```figura
titulo: Quanto maior a barriga, maior a desigualdade
plano: -0.08 1.08 -0.08 1.08
altura: igual
marcas: 0.5 0.5
controle: a 1 6 2.5 0.25
leitura: Gini = {(a-1)/(a+1)}
curva lilas: x 0 1
curva verde: x^a 0 1
entre ambar: x x^a 0 1
```

O **índice de Gini** é o **dobro** da área entre as duas: 0 para igualdade total, perto de 1 quando um só tem tudo.

```conta
Calcular o Gini da curva $y = x^a$
2\int_0^1 (x - x^a)\, dx = 2\left[\frac{x^2}{2} - \frac{x^{a+1}}{a + 1}\right]_0^1 | diagonal menos curva, vezes 2
= 1 - \frac{2}{a + 1} | em 1, as potências valem 1; em 0, somem
= \frac{a - 1}{a + 1} | mesmo denominador: $a + 1 - 2 = a - 1$
a = 2,5: \; \frac{1,5}{3,5} \approx 0,43 | uma desigualdade já alta
```

O número que aparece no jornal para comparar países é uma área entre curvas.

## Treine

**1.** Área entre $y = x$ e $y = x^2$.

> [!resposta] Ver a resposta
>
> Cruzamentos: $x = x^2$ dá $x(1 - x) = 0$, ou seja, $x = 0$ e $x = 1$. Em $x = 0,5$: $0,5$ contra $0,25$, a reta está em cima.
>
> $$
> \int_0^1 (x - x^2)\, dx = \left[\frac{x^2}{2} - \frac{x^3}{3}\right]_0^1 = \frac{1}{2} - \frac{1}{3} = \frac{1}{6}
> $$

**2.** Área entre $y = x^2 - 4$ e o eixo $x$.

> [!resposta] Ver a resposta
>
> Cruzamentos: $x^2 - 4 = 0$ dá $x = \pm 2$. Entre eles a parábola é negativa, então o eixo ($y = 0$) está em cima: $0 - (x^2 - 4) = 4 - x^2$.
>
> $$
> \int_{-2}^{2} (4 - x^2)\, dx = 2\left[4x - \frac{x^3}{3}\right]_0^2 = 2\left(8 - \frac{8}{3}\right) = \frac{32}{3}
> $$
>
> O 2 da frente vem da simetria.

**3.** Área entre $x = y^2$ e $x = 4$.

> [!resposta] Ver a resposta
>
> Deitado: à direita está a reta $x = 4$, e à esquerda, a parábola. Cruzam quando $y^2 = 4$: $y = \pm 2$.
>
> $$
> \int_{-2}^{2} (4 - y^2)\, dy = \frac{32}{3}
> $$
>
> É a mesma conta do exercício 2, com a figura deitada.
