> [!definicao]
>
> A **projeção** de $\vec{u}$ sobre $\vec{v}$ é a **sombra** de $\vec{u}$ na linha de $\vec{v}$:

$$
\operatorname{proj}_{\vec{v}} \vec{u} = \frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}}\; \vec{v}
$$

> [!analogia] A vara ao meio-dia
>
> Finque uma vara torta no chão, com o sol bem em cima. A sombra é a parte da vara que “vai pelo chão”. Uma vara deitada faz sombra do próprio tamanho. Uma vara em pé não faz sombra. Troque o chão por uma linha qualquer, até inclinada, e o sol por uma luz que bate **de frente** nessa linha.

```figura
titulo: A sombra de u na linha de v
plano: -4.6 6.4 -2.6 5.2
altura: igual
controle: g -20 200 70 1
leitura: quanto de v: {4*cos((g-20)*pi/180)/5}
tracejado neutro: -4.6 -4.6*tan(20*pi/180) 6.4 6.4*tan(20*pi/180)
seta neutro: 0 0 5*cos(20*pi/180) 5*sen(20*pi/180) | v @ 5 1.3
seta verde: 0 0 4*cos(g*pi/180) 4*sen(g*pi/180) | u @ 4.4*cos(g*pi/180) 4.4*sen(g*pi/180)
tracejado neutro: 4*cos(g*pi/180) 4*sen(g*pi/180) 4*cos((g-20)*pi/180)*cos(20*pi/180) 4*cos((g-20)*pi/180)*sen(20*pi/180)
seta ambar: 0 0 4*cos((g-20)*pi/180)*cos(20*pi/180) 4*cos((g-20)*pi/180)*sen(20*pi/180)
```

Gire $\vec{u}$. A sombra âmbar cresce, some e depois passa para o **outro lado**: aí o número é negativo.

## Passo a passo

**Projete $\vec{u} = (2, 6)$ sobre $\vec{v} = (4, 2)$.**

### 1. Produto escalar

$8 + 12 = 20$

### 2. v com v

$16 + 4 = 20$

### 3. Divida

$\frac{20}{20} = 1$

### 4. Estique v

$1 \cdot (4, 2) = (4, 2)$

A sombra é exatamente $\vec{v}$. Agora com $\vec{u} = (5, 0)$: $5 \cdot 4 + 0 \cdot 2 = 20$, e $\frac{20}{20} = 1$ outra vez! Vetores diferentes, mesma sombra.

E com um terceiro vetor:

```conta
Projetar $\vec{u} = (1, 3)$ sobre $\vec{v} = (4, 2)$
\vec{u} \cdot \vec{v} = 1 \cdot 4 + 3 \cdot 2 = 10 | o produto escalar dos dois
\vec{v} \cdot \vec{v} = 16 + 4 = 20 | o vetor que recebe a sombra, com ele mesmo
\frac{10}{20} = 0,5 | o quanto esticar $\vec{v}$: aqui, encolhe pela metade
0,5 \cdot (4, 2) = (2, 1) | a sombra
```

> [!nao] Embaixo é o vetor que recebe
>
> A sombra é **na linha de $\vec{v}$**, então embaixo vai $\vec{v} \cdot \vec{v}$, e o resultado é múltiplo de $\vec{v}$. Trocar os papéis dá outra sombra.

## A sobra

O que falta para completar $\vec{u}$ é perpendicular a $\vec{v}$:

$$
\vec{u} = \underbrace{\operatorname{proj}_{\vec{v}} \vec{u}}_{\text{ao longo}} + \underbrace{(\vec{u} - \operatorname{proj}_{\vec{v}} \vec{u})}_{\text{perpendicular}}
$$

Com $\vec{u} = (1, 3)$ e sombra $(2, 1)$, a sobra é $(-1, 2)$. Confira: $(-1, 2) \cdot (4, 2) = -4 + 4 = 0$.

> [!sim] Esta é a melhor conferência
>
> Terminou a projeção? Subtraia e faça o produto escalar da sobra com $\vec{v}$. Se não der zero, há erro.

## Só o tamanho da sombra

Às vezes basta o número, com sinal:

$$
\text{sombra} = \frac{\vec{u} \cdot \vec{v}}{\lVert \vec{v} \rVert} = \lVert \vec{u} \rVert \cos\theta
$$

```conta
Da seta para o tamanho dela
\frac{\vec{u}\cdot\vec{v}}{\lVert\vec{v}\rVert^2} \cdot \lVert\vec{v}\rVert | o tamanho de $k\vec{v}$ é $k$ vezes o de $\vec{v}$; aqui o sinal de $k$ fica, para dizer o lado
= \frac{\vec{u}\cdot\vec{v}}{\lVert\vec{v}\rVert} | um dos dois fatores de baixo cancela com o de cima
= \frac{\lVert\vec{u}\rVert\lVert\vec{v}\rVert\cos\theta}{\lVert\vec{v}\rVert} | troque o produto escalar pela forma geométrica
= \lVert\vec{u}\rVert\cos\theta | o $\lVert\vec{v}\rVert$ cancela: é o cateto encostado no ângulo
```

Com $\vec{u} = (1, 3)$ e $\vec{v} = (4, 2)$: $\frac{10}{\sqrt{20}} \approx 2,24$. E a seta $(2, 1)$ mede $\sqrt{5} \approx 2,24$. Confere.

Embaixo há um módulo só, sem quadrado. Se $\vec{v}$ já for [unitário](/conceitos/vetor-unitario), a divisão some: a sombra é o próprio **produto escalar**. É a melhor razão para normalizar antes.

## A rampa

**Uma caixa pesa 100 N em uma rampa de 30°. Quanto do peso puxa a caixa rampa abaixo?**

O peso é $(0, -100)$. O rumo de descida é $\hat{v} = (0,87;\; -0,5)$. A sombra é o produto escalar:

$$
0 \cdot 0,87 + (-100)(-0,5) = 50 \text{ N}
$$

Metade do peso puxa. A outra parte, perpendicular, aperta a caixa contra a rampa. Ela sai de Pitágoras:

```conta
A parte que aperta
100^2 = 50^2 + F^2 | o peso é a hipotenusa; as duas partes são os catetos
F^2 = 10000 - 2500 = 7500 | isole o $F^2$
F = \sqrt{7500} \approx 87 | em newtons
```

## Por que a fórmula é essa

A sombra é $k\vec{v}$, para algum $k$. A sobra $\vec{u} - k\vec{v}$ tem de ser perpendicular a $\vec{v}$:

```conta
Achar o quanto esticar
(\vec{u} - k\vec{v}) \cdot \vec{v} = 0 | sobra perpendicular a $\vec{v}$: produto escalar zero
\vec{u} \cdot \vec{v} - k\,(\vec{v} \cdot \vec{v}) = 0 | distributiva; o número $k$ sai do produto
\vec{u} \cdot \vec{v} = k\,(\vec{v} \cdot \vec{v}) | passe o segundo termo para o outro lado
k = \frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}} | divida por $\vec{v}\cdot\vec{v}$, que não é zero
\text{sombra} = k\vec{v} = \frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}}\,\vec{v} | estique $\vec{v}$ esse tanto
```

A fórmula inteira nasce de **uma exigência**: a luz bate de frente.

## O ponto mais perto

A ponta da sombra é o ponto da linha **mais próximo** da ponta de $\vec{u}$. É assim que se calcula a [distância de um ponto a uma reta](/conceitos/distancia-de-ponto-a-reta). Ajustar uma reta a dados tortos usa a mesma ideia, com mais dimensões.

## Treine

**1.** Projete $(3, 5)$ sobre $(1, 0)$.

> [!resposta] Ver a resposta
>
> $(3, 5) \cdot (1, 0) = 3$ e $(1, 0) \cdot (1, 0) = 1$.
>
> $\frac{3}{1} \cdot (1, 0) = (3, 0)$.
>
> **$(3, 0)$**: a sombra no eixo $x$ é a própria componente.

**2.** Projete $(4, 1)$ sobre $(2, 2)$.

> [!resposta] Ver a resposta
>
> $4 \cdot 2 + 1 \cdot 2 = 10$ e $2 \cdot 2 + 2 \cdot 2 = 8$.
>
> $\frac{10}{8} = 1,25$, e $1,25 \cdot (2, 2)$ = **$(2,5;\; 2,5)$**.
>
> Confira a sobra: $(4 - 2,5;\; 1 - 2,5) = (1,5;\; -1,5)$, e $1,5 \cdot 2 - 1,5 \cdot 2 = 0$.

**3.** Quando a projeção é o vetor nulo?

> [!resposta] Ver a resposta
>
> O número que estica é $\frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}}$. Ele só é zero se $\vec{u} \cdot \vec{v} = 0$.
>
> Ou seja, quando são **perpendiculares**: vara em pé, sombra nenhuma. Por exemplo, $(0, 5)$ sobre $(1, 0)$.
