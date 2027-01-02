> [!definicao]
>
> O **elipsoide** é a esfera esticada nos três eixos:

$$
\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1
$$

Os números $a$, $b$ e $c$ são os **semieixos**.

> [!analogia] A bola na mão do menino
>
> Uma bola de massinha, redonda. Aperte de cima: ela fica baixa e larga, como um pão. Puxe pelas pontas: vira uma bola de rúgbi. Aperte dos lados **também**: sai um sabonete, com três medidas diferentes. Tudo isso é elipsoide.

## De onde vem a equação

```conta
Esticar a esfera de raio 1
X^2 + Y^2 + Z^2 = 1 | a esfera
x = aX \qquad y = bY \qquad z = cZ | estique cada eixo por um número
X = \frac{x}{a} \qquad Y = \frac{y}{b} \qquad Z = \frac{z}{c} | volte ao ponto antigo
\left(\frac{x}{a}\right)^2 + \left(\frac{y}{b}\right)^2 + \left(\frac{z}{c}\right)^2 = 1 | ponha na esfera
\frac{x^2}{a^2} + \frac{y^2}{b^2} + \frac{z^2}{c^2} = 1 | os quadrados de baixo
```

```figura
titulo: Aperte e puxe
plano: -4 4 -3 3
altura: igual
eixos: nenhum
controle: a 0.6 2.8 2 0.2
controle: b 0.6 2.8 2.6 0.2
controle: c 0.6 2.8 1.2 0.2
leitura: semieixos {a}, {b} e {c}
superficie3 verde: a*sen(u)*cos(v) b*sen(u)*sen(v) c*cos(u) 0 pi 0 2*pi
curva3 ambar: a*cos(t) b*sen(t) 0 0 2*pi
curva3 lilas: 0 b*cos(t) c*sen(t) 0 2*pi
```

## Passo a passo

**$4x^2 + 9y^2 + 36z^2 = 36$.**

### 1. Divida por 36

$\frac{x^2}{9} + \frac{y^2}{4} + z^2 = 1$

### 2. Raízes

$a = 3$, $b = 2$, $c = 1$

### 3. Onde corta

$(\pm 3, 0, 0)$, $(0, \pm 2, 0)$, $(0, 0, \pm 1)$

> [!nao] O coeficiente grande é o eixo curto
>
> O 36 estava com o $z$, e o $z$ ficou com o menor semieixo. Divida antes de concluir.

```conta
As contas do exemplo
\frac{4x^2}{36} + \frac{9y^2}{36} + \frac{36z^2}{36} = 1 | divida cada termo por 36
\frac{x^2}{9} + \frac{y^2}{4} + \frac{z^2}{1} = 1 | simplifique as frações
\frac{x^2}{9} = 1 \;\Rightarrow\; x = \pm 3 | no eixo $x$, os outros dois são zero
\frac{y^2}{4} = 1 \;\Rightarrow\; y = \pm 2 | no eixo $y$
z^2 = 1 \;\Rightarrow\; z = \pm 1 | no eixo $z$
```

## Cortes

Trave uma letra:

- $z = 0$: a elipse maior, $\frac{x^2}{9} + \frac{y^2}{4} = 1$.
- $z = 0,6$: $\frac{x^2}{9} + \frac{y^2}{4} = 0,64$. É a **mesma forma**, encolhida para 80%.
- $z = 1$: soma zero, só o ponto do topo.
- $z = 2$: soma negativa. Nada.

```conta
Por que o corte encolhe para 80%
\frac{x^2}{9} + \frac{y^2}{4} = 1 - 0,6^2 = 0,64 | passe o $z^2$
\frac{x^2}{9 \cdot 0,64} + \frac{y^2}{4 \cdot 0,64} = 1 | divida tudo por 0,64
a' = 3 \cdot 0,8 = 2,4 | $\sqrt{0,64} = 0,8$
b' = 2 \cdot 0,8 = 1,6 | os dois encolhem na mesma proporção
```

Todos os cortes paralelos são cópias uns dos outros, em escalas diferentes. E mesmo um corte **inclinado** dá uma elipse.

## Quando dois são iguais

É uma [superfície de revolução](/conceitos/superficies-de-revolucao), a elipse girada:

- **$a = b > c$:** achatado, como um pão. É a **Terra**: o raio no equador é 6.378 km, e até o polo, 6.357. São 21 km de diferença, por causa do giro.
- **$a = b < c$:** alongado, como a bola de rúgbi.

Quando os três são iguais, é a [esfera](/conceitos/esfera).

## Volume

A esfera de raio 1 tem volume $\frac{4}{3}\pi$. Esticar por $a$, $b$ e $c$ multiplica por cada um:

$$
V = \frac{4}{3}\pi\,abc
$$

```conta
Com $a = 3$, $b = 2$, $c = 1$
V = \frac{4}{3}\pi \cdot 3 \cdot 2 \cdot 1 | os três semieixos do exemplo
V = \frac{4}{3}\pi \cdot 6 = 8\pi | $\frac{24}{3} = 8$
V \approx 25,1 | com $\pi \approx 3,14$
```

Confira o caso da esfera: com $a = b = c = r$, sai $\frac{4}{3}\pi r^3$.

Para a **área** não existe fórmula simples. É o mesmo aborrecimento do perímetro da elipse.

> [!sim] Esticar o espaço
>
> O elipsoide é a esfera vista por uma lente que estica. Muito problema difícil nele fica fácil assim: encolha tudo até virar esfera, resolva, e estique de volta. Programas de 3D fazem isso para saber se um raio acerta um ovo.

## Fora da origem e tangente

Trocar $x$ por $x - h$ muda o centro, como [sempre](/conceitos/translacao-de-eixos). E o plano tangente sai desdobrando os quadrados: em $(x_0, y_0, z_0)$,

$$
\frac{x_0 x}{a^2} + \frac{y_0 y}{b^2} + \frac{z_0 z}{c^2} = 1
$$

```conta
Tangente a $\frac{x^2}{9} + \frac{y^2}{4} + z^2 = 1$ em $\left(2, \tfrac{4}{3}, \tfrac{1}{3}\right)$
\frac{4}{9} + \frac{16/9}{4} + \frac{1}{9} = \frac{4 + 4 + 1}{9} = 1 | o ponto está no elipsoide
\frac{2x}{9} + \frac{(4/3)y}{4} + \frac{z}{3} = 1 | desdobre: um $x$ de cada $x^2$ vira o ponto
\frac{2x}{9} + \frac{y}{3} + \frac{z}{3} = 1 | $\frac{4}{3} : 4 = \frac{1}{3}$
2x + 3y + 3z = 9 | multiplique por 9
```

## Indo mais fundo: dados espalhados

Meça altura e peso de mil pessoas, e desenhe os pontos. A nuvem tem a forma de uma **elipse**: comprida na direção em que as duas medidas crescem juntas. Com três medidas, um elipsoide. Os eixos dessa figura mostram as direções em que os dados mais variam, e achá-los é o trabalho da [PCA](/conceitos/pca).

## Treine

**1.** Semieixos de $\frac{x^2}{16} + \frac{y^2}{25} + \frac{z^2}{4} = 1$.

> [!resposta] Ver a resposta
>
> $\sqrt{16} = 4$, no $x$.
>
> $\sqrt{25} = 5$, no $y$.
>
> $\sqrt{4} = 2$, no $z$.

**2.** Volume dele.

> [!resposta] Ver a resposta
>
> $abc = 4 \cdot 5 \cdot 2 = 40$.
>
> $V = \frac{4}{3}\pi \cdot 40 = \frac{160\pi}{3} \approx 167,6$.

**3.** $x^2 + y^2 + 4z^2 = 4$ é de revolução? Em torno de quê?

> [!resposta] Ver a resposta
>
> Divida por 4: $\frac{x^2}{4} + \frac{y^2}{4} + z^2 = 1$.
>
> $a = b = 2$ e $c = 1$: dois iguais.
>
> **Sim**, em torno de **$z$**, e achatado.
