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

Para a hipérbole, só muda o passo 2. $\frac{x^2}{9} - \frac{y^2}{16} = 1$: $c^2 = 25$ e $e = \frac{5}{3} \approx 1,67$.

## A escala

| $e$ | Curva |
| --- | --- |
| $0$ | circunferência |
| entre $0$ e $1$ | elipse |
| $1$ | parábola |
| maior que $1$ | hipérbole |

Na elipse, $c < a$, então $e < 1$. Na hipérbole, $c > a$, então $e > 1$. A conta já embute a classificação.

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

**Elipse com $a = 10$ e $e = 0,8$.** $c = 8$ e $b^2 = 100 - 64 = 36$: $\frac{x^2}{100} + \frac{y^2}{36} = 1$.

## Treine

**1.** $e$ de $\frac{x^2}{169} + \frac{y^2}{144} = 1$.

> [!resposta] Ver a resposta
>
> $c = 5$: $e = \frac{5}{13} \approx 0,38$.

**2.** Qual é $e$ de uma hipérbole equilátera?

> [!resposta] Ver a resposta
>
> $c^2 = 2a^2$: $e = \sqrt{2} \approx 1,41$, sempre.

**3.** Uma curva tem $c = 6$ e $a = 4$. O que é?

> [!resposta] Ver a resposta
>
> $e = 1,5$: **hipérbole**.
