> [!definicao]
>
> Na elipse, $a$ é o **meio-eixo maior**, $b$ o **meio-eixo menor** e $c$ a distância do centro a cada **foco**. Os três se ligam por

$$
a^2 = b^2 + c^2
$$

> [!analogia] O barbante no alto
>
> Leve o lápis ao ponto mais alto da elipse. O barbante fica igual dos dois lados: metade para cada prego. Olhe um lado só: ele forma um triângulo **retângulo** com o centro. A altura é $b$, a base é $c$, e o pedaço de barbante é $a$. É Pitágoras segurando a elipse.

```figura
titulo: O triângulo que liga as três medidas
plano: -6 6 -4 4.4
altura: igual
passo: Os eixos: o maior mede 2a, o menor mede 2b.
parametrica neutro: 5*cos(t) 3*sen(t) 0 2*pi
segmento verde: 0 0 5 0 | a = 5 @ 2.6 0.5
segmento lilas: 0 0 0 3 | b = 3 @ -0.9 1.5
passo: Os focos ficam no eixo maior, a uma distância c do centro.
parametrica neutro: 5*cos(t) 3*sen(t) 0 2*pi
ponto ambar: 4 0 | F₂ @ 4 0.6
ponto ambar: -4 0 | F₁ @ -4 0.6
passo: No alto, o barbante forma um triângulo: 5² = 3² + 4².
parametrica neutro: 5*cos(t) 3*sen(t) 0 2*pi
poligono lilas: 0 0 0 3 4 0
segmento verde: 0 3 4 0 | a = 5 @ 2.8 1.8
texto neutro: -0.9 1.5 | b = 3
texto neutro: 1.6 0.5 | c = 4
ponto ambar: 4 0
ponto ambar: -4 0
```

## Achar os focos

**$\frac{x^2}{25} + \frac{y^2}{9} = 1$.**

### 1. O maior embaixo

$a^2 = 25$, no $x$

### 2. O menor

$b^2 = 9$

### 3. Subtraia

$c^2 = 25 - 9 = 16$

### 4. Focos

$(\pm 4, 0)$

> [!nao] Aqui se subtrai
>
> $c^2 = a^2 - b^2$. O $a$ é a **hipotenusa**, então é o maior. Na [hipérbole](/conceitos/hiperbole) a conta é outra: lá se soma. Guarde pelo desenho: na elipse os focos ficam **dentro**, então $c$ é menor que $a$.

## Deitada ou em pé?

Olhe qual número de baixo é **maior**. É ali que está o eixo maior, e os focos.

| Equação | Focos |
| --- | --- |
| $\frac{x^2}{25} + \frac{y^2}{9} = 1$ | $(\pm 4, 0)$: deitada |
| $\frac{x^2}{9} + \frac{y^2}{25} = 1$ | $(0, \pm 4)$: em pé |

> [!sim] a é sempre o maior
>
> Por combinação, $a > b$, esteja ele embaixo do $x$ ou do $y$. Primeiro ache o maior, depois chame de $a^2$.

## O vocabulário

- **Vértices:** as pontas do eixo maior, $(\pm a, 0)$.
- **Eixo maior:** mede $2a$. É também o tamanho do **barbante**.
- **Eixo menor:** mede $2b$.
- **Distância focal:** entre os focos, $2c$.

```conta
Por que o barbante mede $2a$
\text{até o foco da direita: } a - c | leve o lápis à ponta direita, em $(a, 0)$
\text{até o foco da esquerda: } a + c | passa pelo centro e segue mais $c$
(a - c) + (a + c) = 2a | o $c$ cancela
```

E agora o triângulo da figura, com o lápis no alto, em $(0, b)$:

```conta
De onde vem $a^2 = b^2 + c^2$
\text{barbante} = 2a | o comprimento não muda
\text{cada lado} = a | no alto, os dois focos estão à mesma distância: metade para cada um
\text{catetos: } b \text{ e } c | de $(0, b)$ desce-se $b$ até o centro, e anda-se $c$ até o foco
a^2 = b^2 + c^2 | Pitágoras: o barbante é a hipotenusa
```

Com $a = 5$ e $b = 3$: $c^2 = 25 - 9 = 16$, e a distância de $(0, 3)$ a $(4, 0)$ é $\sqrt{16 + 9} = 5$. Metade do barbante de 10.

## Montar com as pistas

**Focos em $(\pm 3, 0)$ e barbante de 10.**

```conta
Focos no eixo $x$
2a = 10 \;\Rightarrow\; a = 5 | o barbante mede o eixo maior
c = 3 | a distância do centro ao foco
b^2 = a^2 - c^2 = 25 - 9 = 16 | Pitágoras, isolando o $b^2$
\frac{x^2}{25} + \frac{y^2}{16} = 1 | o maior embaixo do $x$, que é o eixo dos focos
```

**Focos em $(0, \pm 5)$ e eixo menor 24.**

```conta
Focos no eixo $y$
2b = 24 \;\Rightarrow\; b = 12 | metade do eixo menor
c = 5 | a distância do centro ao foco
a^2 = b^2 + c^2 = 144 + 25 = 169 | agora o que falta é o maior
\frac{x^2}{144} + \frac{y^2}{169} = 1 | os focos estão na vertical: o maior vai embaixo do $y$
```

## O que acontece quando os focos se mexem

```figura
titulo: Afaste os pregos sem trocar o barbante
plano: -6 6 -5.4 5.4
altura: igual
controle: c 0 4.8 3 0.2
leitura: c = {c}   b = {raiz(25-c^2)}   a = 5
parametrica verde: 5*cos(t) raiz(25-c^2)*sen(t) 0 2*pi
ponto ambar: c 0
ponto ambar: -c 0
```

Com os pregos juntos, é um círculo. Afastando, a elipse achata. Quando chegam a $c = 5$, o barbante estica todo e a curva vira um **segmento**. Esse achatamento tem um número: a [excentricidade](/conceitos/excentricidade).

## Treine

**1.** Focos de $\frac{x^2}{169} + \frac{y^2}{25} = 1$.

> [!resposta] Ver a resposta
>
> O maior é $169$, embaixo do $x$.
>
> $c^2 = 169 - 25 = 144$, então $c = 12$.
>
> **$(\pm 12, 0)$**.

**2.** Focos de $\frac{x^2}{4} + \frac{y^2}{20} = 1$.

> [!resposta] Ver a resposta
>
> O maior é $20$, embaixo do $y$: os focos estão no eixo $y$.
>
> $c^2 = 20 - 4 = 16$, então $c = 4$.
>
> **$(0, \pm 4)$**.

**3.** Eixo maior 20 e distância focal 12. Quanto é $b$?

> [!resposta] Ver a resposta
>
> $a = 20 \div 2 = 10$ e $c = 12 \div 2 = 6$.
>
> $b^2 = 100 - 36 = 64$.
>
> **$b = 8$**.
