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

A sombra é exatamente $\vec{v}$. Agora com $\vec{u} = (5, 0)$: $\frac{20}{20} = 1$ outra vez! Vetores diferentes, mesma sombra.

E com $\vec{u} = (1, 3)$: $\frac{10}{20} = 0,5$, e a sombra é $(2, 1)$.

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

Embaixo há um módulo só, sem quadrado. Se $\vec{v}$ já for [unitário](/conceitos/vetor-unitario), a divisão some: a sombra é o próprio **produto escalar**. É a melhor razão para normalizar antes.

## A rampa

**Uma caixa pesa 100 N em uma rampa de 30°. Quanto do peso puxa a caixa rampa abaixo?**

O peso é $(0, -100)$. O rumo de descida é $\hat{v} = (0,87;\; -0,5)$. A sombra é o produto escalar:

$$
0 \cdot 0,87 + (-100)(-0,5) = 50 \text{ N}
$$

Metade do peso puxa. A outra parte, perpendicular, só aperta a caixa contra a rampa: cerca de 87 N.

## Por que a fórmula é essa

A sombra é $k\vec{v}$, para algum $k$. A sobra $\vec{u} - k\vec{v}$ tem de ser perpendicular a $\vec{v}$:

$$
(\vec{u} - k\vec{v}) \cdot \vec{v} = 0 \quad\Rightarrow\quad k = \frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}}
$$

A fórmula inteira nasce de **uma exigência**: a luz bate de frente.

## O ponto mais perto

A ponta da sombra é o ponto da linha **mais próximo** da ponta de $\vec{u}$. É assim que se calcula a [distância de um ponto a uma reta](/conceitos/distancia-de-ponto-a-reta). Ajustar uma reta a dados tortos usa a mesma ideia, com mais dimensões.

## Treine

**1.** Projete $(3, 5)$ sobre $(1, 0)$.

> [!resposta] Ver a resposta
>
> $(3, 0)$: a sombra no eixo $x$ é a própria componente.

**2.** Projete $(4, 1)$ sobre $(2, 2)$.

> [!resposta] Ver a resposta
>
> $\frac{10}{8} = 1,25$. Sombra $(2,5;\; 2,5)$. Sobra $(1,5;\; -1,5)$.

**3.** Quando a projeção é o vetor nulo?

> [!resposta] Ver a resposta
>
> Quando são **perpendiculares**: vara em pé, sombra nenhuma.
