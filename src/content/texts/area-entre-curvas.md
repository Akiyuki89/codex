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

### 1. Cruzamentos

$4x - x^2 = x^2$: $x = 0$ e $x = 2$

### 2. Quem está em cima?

Teste $x = 1$: $3$ contra $1$

### 3. Subtraia

$4x - 2x^2$

### 4. Integre

$\left[2x^2 - \frac{2x^3}{3}\right]_0^2 = \frac{8}{3}$

> [!sim] O eixo não importa
>
> A fórmula vale mesmo se as curvas passam por baixo do eixo. A **distância** entre elas é sempre “cima menos baixo”, com o sinal que tiverem.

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

$$
= (\sqrt{2} - 1) + (1 + \sqrt{2}) = 2\sqrt{2}
$$

> [!nao] Integrar tudo de uma vez
>
> Sem separar, os pedaços se **descontam**, e a “área” sai menor que a real, ou até negativa.

## Fatiar deitado

**Área entre $x = y^2$ e $y = x - 2$.** Com tirinhas em pé, a de baixo muda no meio do caminho: duas integrais. Com tirinhas **deitadas**, basta uma: **direita menos esquerda**, em $y$.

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

$$
\int_{-1}^{2} \big((y + 2) - y^2\big)\, dy = \frac{9}{2}
$$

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

O **índice de Gini** é o **dobro** da área entre as duas: 0 para igualdade total, perto de 1 quando um só tem tudo. O número que aparece no jornal para comparar países é uma área entre curvas.

## Treine

**1.** Área entre $y = x$ e $y = x^2$.

> [!resposta] Ver a resposta
>
> $\int_0^1 (x - x^2)\, dx = \frac{1}{6}$.

**2.** Área entre $y = x^2 - 4$ e o eixo $x$.

> [!resposta] Ver a resposta
>
> O eixo está em cima: $\int_{-2}^{2} (4 - x^2)\, dx = \frac{32}{3}$.

**3.** Área entre $x = y^2$ e $x = 4$.

> [!resposta] Ver a resposta
>
> $\int_{-2}^{2} (4 - y^2)\, dy = \frac{32}{3}$. A mesma figura, deitada.
