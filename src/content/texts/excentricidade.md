> [!definicao]
>
> A **excentricidade** de uma elipse ou hipérbole é

$$
e = \frac{c}{a}
$$

a distância do centro ao foco dividida pelo meio-eixo que passa por ele. Na parábola, $e = 1$.

> [!analogia] O regulador de achatamento
>
> Imagine um botão que vai girando. No zero, o círculo perfeito. Girando, ele achata: ovo, charuto, agulha. Em **1**, a ponta rasga e a curva se abre: parábola. Passando de 1, aparece o outro pedaço: hipérbole. A excentricidade é a marca nesse botão. O tamanho da figura é **outro** botão.

```figura
titulo: Gire o botão da excentricidade
plano: -6 6 -4.4 4.4
altura: igual
controle: k 0 2 0.6 0.1
leitura: e = {k}
nivel verde: x^2+y^2-(1.2+k*x)^2 0
ponto ambar: 0 0 | F @ 0 0.5
```

O foco âmbar fica parado. Repare no que acontece em $e = 1$.

## Calcular

**$\frac{x^2}{25} + \frac{y^2}{16} = 1$.**

### 1. Os dois quadrados

$a^2 = 25$, $b^2 = 16$

### 2. O c

$c^2 = 25 - 16 = 9$

### 3. Divida

$e = \frac{3}{5} = 0,6$

Para a hipérbole, só muda o passo 2: lá se soma.

```conta
A excentricidade de $\frac{x^2}{9} - \frac{y^2}{16} = 1$
a = \sqrt{9} = 3 | embaixo do termo positivo
c^2 = 9 + 16 = 25 \;\Rightarrow\; c = 5 | na hipérbole, $c^2 = a^2 + b^2$
e = \frac{5}{3} \approx 1,67 | maior que 1
```

## A escala

| $e$ | Curva |
| --- | --- |
| $0$ | circunferência |
| entre $0$ e $1$ | elipse |
| $1$ | parábola |
| maior que $1$ | hipérbole |

Na elipse, $c < a$, então $e < 1$. Na hipérbole, $c > a$, então $e > 1$. A conta já embute a classificação.

## Da excentricidade para o achatamento

```conta
De onde vem $\frac{b}{a} = \sqrt{1 - e^2}$
b^2 = a^2 - c^2 | na elipse
c = e\,a | de $e = \frac{c}{a}$, multiplicando por $a$
b^2 = a^2 - e^2a^2 | troque o $c$
\frac{b^2}{a^2} = 1 - e^2 | divida tudo por $a^2$
\frac{b}{a} = \sqrt{1 - e^2} | tire a raiz
```

Com $e = 0,6$: $\sqrt{1 - 0,36} = \sqrt{0,64} = 0,8$. Na elipse do exemplo, $\frac{b}{a} = \frac{4}{5} = 0,8$. Confere.

> [!nao] Excentricidade não é achatamento visível
>
> Com $e = 0,5$ muita gente imagina uma elipse pela metade. Mas $\frac{b}{a} = \sqrt{1 - e^2} = 0,87$: ainda bem gordinha. O achatamento só salta aos olhos perto de $0,9$.

| $e$ | $b/a$ |
| --- | --- |
| $0,2$ | $0,98$ |
| $0,5$ | $0,87$ |
| $0,9$ | $0,44$ |
| $0,99$ | $0,14$ |

## Mede forma, não tamanho

Duplique uma elipse na fotocopiadora: $a$ e $c$ dobram, e a divisão **não muda**. Elipses de mesma excentricidade são cópias em outra escala. E como toda parábola tem $e = 1$, todas são cópias umas das outras.

## Uma regra só para todas

Dá para definir as três com **um foco e uma reta**:

$$
\frac{\text{distância ao foco}}{\text{distância à diretriz}} = e
$$

Se $e = 1$, as distâncias são iguais: é a [definição da parábola](/conceitos/parabola-foco-e-diretriz). Se $e = \frac{1}{2}$, o ponto fica sempre duas vezes mais perto do foco: elipse. Se $e = 2$, duas vezes mais longe: hipérbole. As três curvas são **a mesma ideia** com um número diferente.

Na elipse, isso sai da própria dedução da [equação](/conceitos/elipse), que passou por $aR = a^2 - cx$, com $R$ sendo a distância ao foco da direita:

```conta
Por que a razão é sempre $e$
R = a - \frac{c}{a}\,x = a - ex | divida $aR = a^2 - cx$ por $a$
D = \frac{a}{e} - x | distância do ponto até a reta em pé $x = \frac{a}{e}$
eD = a - ex | multiplique por $e$
eD = R \;\Rightarrow\; \frac{R}{D} = e | as duas contas deram o mesmo: a razão é $e$ em **todo** ponto
```

Confira na elipse de $a = 5$, $c = 3$, com a diretriz em $x = \frac{a}{e} = \frac{25}{3}$. O vértice $(5, 0)$ dista $2$ do foco e $\frac{10}{3}$ da reta: a razão é $0,6$. Certo.

## No céu

| Astro | $e$ |
| --- | --- |
| Vênus | $0,007$ |
| Terra | $0,017$ |
| Mercúrio | $0,206$ |
| cometa Halley | $0,967$ |

A órbita da Terra é quase um círculo. A do Halley é um charuto: ele passa perto do Sol e some por mais de 70 anos. Objetos com $e > 1$ passam **uma vez** e nunca mais voltam: vieram de fora do sistema solar.

## Achar a curva pela excentricidade

```conta
Elipse com $a = 10$ e $e = 0,8$
c = e \cdot a = 0,8 \cdot 10 = 8 | de $e = \frac{c}{a}$
b^2 = 100 - 64 = 36 | $b^2 = a^2 - c^2$
\frac{x^2}{100} + \frac{y^2}{36} = 1 | monte a equação
```

## Treine

**1.** $e$ de $\frac{x^2}{169} + \frac{y^2}{144} = 1$.

> [!resposta] Ver a resposta
>
> $c^2 = 169 - 144 = 25$, então $c = 5$. E $a = 13$.
>
> **$e = \frac{5}{13} \approx 0,38$**.

**2.** Qual é $e$ de uma hipérbole equilátera?

> [!resposta] Ver a resposta
>
> Equilátera quer dizer $a = b$: $c^2 = a^2 + a^2 = 2a^2$.
>
> $c = a\sqrt{2}$, e $\frac{c}{a} = \sqrt{2}$.
>
> **$e = \sqrt{2} \approx 1,41$**, sempre.

**3.** Uma curva tem $c = 6$ e $a = 4$. O que é?

> [!resposta] Ver a resposta
>
> $$
> e = \frac{6}{4} = 1,5
> $$
>
> Maior que 1: **hipérbole**.
