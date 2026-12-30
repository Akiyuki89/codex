> [!definicao]
>
> A reta que passa por $P_0 = (x_0, y_0, z_0)$ na direção $\vec{v} = (a, b, c)$ é

$$
x = x_0 + at \qquad y = y_0 + bt \qquad z = z_0 + ct
$$

> [!analogia] O voo em linha reta
>
> Um avião está em um ponto do céu e segue sempre na mesma direção, com a mesma velocidade. Diga onde ele está **agora** e para onde aponta, e você sabe onde estará daqui a 10 minutos. E onde esteve há 5. O $t$ é o relógio do avião.

```figura
titulo: A posição do avião no instante t
plano: -4.4 5.4 -3.4 5
altura: igual
eixos: nenhum
controle: t -1 2 1 0.25
leitura: t = {t}   ({2-t}, {1+1.5*t}, {1+t})
eixos3 neutro: 4 5 4.4
segmento3 neutro: 3 -0.5 0 0 4 3
seta3 lilas: 2 1 1 1 2.5 2
ponto3 neutro: 2 1 1
tracejado3 neutro: 2-t 1+1.5*t 0 2-t 1+1.5*t 1+t
ponto3 ambar: 2-t 1+1.5*t 1+t
```

O tracejado é a altura até o chão: ajuda a ver onde o ponto está.

## Por dois pontos

**$A = (1, 2, 3)$ e $B = (4, 0, 5)$.**

### 1. Direção

$B - A = (3, -2, 2)$

### 2. Ponto

$A = (1, 2, 3)$

### 3. Escreva

$(1 + 3t,\; 2 - 2t,\; 3 + 2t)$

### 4. Teste

$t = 1$: $(4, 0, 5)$

## O ponto está na reta?

**$(7, -2, 7)$ está nela?** Cada coordenada pede um $t$: $1 + 3t = 7$ dá $2$; $2 - 2t = -2$ dá $2$; $3 + 2t = 7$ dá $2$. **Os três iguais: está.** Se um só fosse diferente, não estaria.

## As equações simétricas

Isole o $t$ nas três e iguale:

$$
\frac{x - 1}{3} = \frac{y - 2}{-2} = \frac{z - 3}{2}
$$

É a **forma simétrica**. O ponto aparece em cima, com sinal trocado; a direção, embaixo. São **duas** igualdades, ou seja, dois planos cruzados. A reta é a quina entre eles.

> [!nao] E se a direção tiver zero?
>
> Em $(5 + 2t,\; 1,\; 4t)$ o $y$ não anda. Não se divide por zero: escreva $\frac{x - 5}{2} = \frac{z}{4}$ **e** $y = 1$.

## Por que não há mais y = mx + n

Porque uma equação sozinha, no espaço, descreve uma **superfície**. $y = 2x + 1$, em 3D, é uma parede em pé, com o $z$ livre. E “quanto sobe por passo” também perde o sentido: passo para onde? Há infinitos lados. A direção inteira, com três números, toma o lugar da inclinação.

## A mesma reta, outra roupa

$(1 + 3t, 2 - 2t, 3 + 2t)$ e $(4 - 6t, 4t, 5 - 4t)$ são a **mesma** reta. Para conferir: as direções são paralelas? $(-6, 4, -4)$ é $-2$ vezes $(3, -2, 2)$. Sim. Um ponto de uma está na outra? $(4, 0, 5)$ é o $B$. Sim.

## Segmento e semirreta

- $t$ livre: a **reta** inteira.
- $0 \leq t \leq 1$: o **segmento** de $A$ a $B$.
- $t \geq 0$: a **semirreta**, que sai de $A$ e não volta. É o modelo do **raio de luz** em gráficos 3D.

> [!sim] Direção de tamanho 1 ajuda
>
> Se $\vec{v}$ é [unitário](/conceitos/vetor-unitario), o $t$ vira a **distância** andada. $t = 7$ quer dizer 7 metros.

## Distância de um ponto a ela

Use a área do paralelogramo dividida pela base, como em [área com produto vetorial](/conceitos/area-com-produto-vetorial):

$$
d = \frac{\lVert \overrightarrow{AP} \times \vec{v} \rVert}{\lVert \vec{v} \rVert}
$$

## Treine

**1.** Reta por $(0, 0, 0)$ e $(2, -1, 5)$.

> [!resposta] Ver a resposta
>
> $(2t, -t, 5t)$.

**2.** Onde a reta $(1 + t, 2t, 6 - 3t)$ fura o chão?

> [!resposta] Ver a resposta
>
> $z = 0$ em $t = 2$: $(3, 4, 0)$.

**3.** Qual é a direção de $\frac{x + 1}{4} = \frac{y}{3} = \frac{z - 2}{-1}$, e um ponto dela?

> [!resposta] Ver a resposta
>
> Direção $(4, 3, -1)$, ponto $(-1, 0, 2)$.
