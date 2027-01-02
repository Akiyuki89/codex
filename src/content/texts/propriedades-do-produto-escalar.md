> [!definicao]
>
> O produto escalar tem **quatro propriedades** básicas. A mais usada liga o produto ao tamanho:

$$
\vec{v} \cdot \vec{v} = \lVert \vec{v} \rVert^2
$$

> [!analogia] O primo da multiplicação
>
> Ele tem a cara da multiplicação, o mesmo jeito de andar e atende por um nome parecido. Quem não presta atenção trata os dois como a mesma pessoa. Na maior parte do tempo dá certo. Este tópico mostra onde são parecidos e, principalmente, **onde não são**.

```figura
titulo: A sombra da soma é a soma das sombras
plano: -0.6 7.4 -1 5
altura: igual
eixos: nenhum
passo: Dois vetores em fila, e um chão.
segmento neutro: 0 0 7 0
seta verde: 0 0 3 2
seta lilas: 3 2 6 4
passo: Cada um faz uma sombra no chão: 3 e 3.
segmento verde: 0 0 3 0 | 3 @ 1.5 -0.5
segmento lilas: 3 0 6 0 | 3 @ 4.5 -0.5
seta verde: 0 0 3 2
seta lilas: 3 2 6 4
tracejado neutro: 3 2 3 0
tracejado neutro: 6 4 6 0
passo: A soma faz sombra 6. É a propriedade distributiva.
segmento ambar: 0 0 6 0 | 6 @ 3 -0.5
seta neutro: 0 0 3 2
seta neutro: 3 2 6 4
seta ambar: 0 0 6 4
tracejado neutro: 6 4 6 0
```

## As que valem

| Nome | Regra |
| --- | --- |
| comutativa | $\vec{u} \cdot \vec{v} = \vec{v} \cdot \vec{u}$ |
| distributiva | $\vec{u} \cdot (\vec{v} + \vec{w}) = \vec{u} \cdot \vec{v} + \vec{u} \cdot \vec{w}$ |
| número sai | $(k\vec{u}) \cdot \vec{v} = k(\vec{u} \cdot \vec{v})$ |
| consigo mesmo | $\vec{v} \cdot \vec{v} = \lVert \vec{v} \rVert^2 \geq 0$ |

Cada uma vem de abrir em componentes. Veja as duas mais usadas, com $\vec{u} = (a, b)$, $\vec{v} = (c, d)$ e $\vec{w} = (e, f)$:

```conta
Por que se distribui na soma
\vec{v} + \vec{w} = (c + e,\; d + f) | some primeiro o que está no parêntese
\vec{u} \cdot (\vec{v} + \vec{w}) = a(c + e) + b(d + f) | $x$ com $x$, $y$ com $y$
= ac + ae + bd + bf | distributiva dos números
= (ac + bd) + (ae + bf) | troque a ordem: junte o que é de $\vec{v}$ e o que é de $\vec{w}$
= \vec{u} \cdot \vec{v} + \vec{u} \cdot \vec{w} | cada parêntese é um produto escalar
```

```conta
Por que $\vec{v} \cdot \vec{v}$ é o tamanho ao quadrado
\vec{v} \cdot \vec{v} = c \cdot c + d \cdot d | o vetor com ele mesmo
= c^2 + d^2 | é o que aparece dentro da raiz do módulo
= \lVert \vec{v} \rVert^2 | o módulo é $\sqrt{c^2 + d^2}$; ao quadrado, a raiz some
```

Com números: $\vec{u} = (2, 1)$, $\vec{v} = (3, 4)$ e $\vec{w} = (1, -2)$. Somando antes: $(2, 1) \cdot (4, 2) = 10$. Separado: $10 + 0 = 10$. E $\vec{v} \cdot \vec{v} = 9 + 16 = 25 = 5^2$.

> [!nao] Os números saem multiplicados
>
> $(2\vec{u}) \cdot (3\vec{v}) = 6\,(\vec{u} \cdot \vec{v})$, e não 5. E $(2\vec{u}) \cdot (2\vec{u}) = 4\lVert \vec{u} \rVert^2$: dobrar o vetor **quadruplica** o quadrado do tamanho.

## O quadrado da soma

Com essas regras, o produto notável de sempre reaparece:

$$
\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\,\vec{u} \cdot \vec{v} + \lVert \vec{v} \rVert^2
$$

```conta
Abrir o quadrado da soma
\lVert \vec{u} + \vec{v} \rVert^2 = (\vec{u} + \vec{v}) \cdot (\vec{u} + \vec{v}) | tamanho ao quadrado é o vetor vezes ele mesmo
= \vec{u}\cdot\vec{u} + \vec{u}\cdot\vec{v} + \vec{v}\cdot\vec{u} + \vec{v}\cdot\vec{v} | distributiva: cada um com cada um
= \vec{u}\cdot\vec{u} + 2\,\vec{u}\cdot\vec{v} + \vec{v}\cdot\vec{v} | os dois do meio são iguais, porque a ordem é livre
= \lVert \vec{u} \rVert^2 + 2\,\vec{u}\cdot\vec{v} + \lVert \vec{v} \rVert^2 | escreva as pontas como tamanhos
```

**Os módulos são 3 e 5, e $\vec{u} \cdot \vec{v} = 4$. Qual é o módulo da soma?**

### 1. Quadrados

$9$ e $25$

### 2. Dobro do produto

$2 \cdot 4 = 8$

### 3. Some

$9 + 8 + 25 = 42$

### 4. Raiz

$\sqrt{42} \approx 6,48$

Ninguém disse quais eram os vetores, e nem precisou.

E um presente: quando são **perpendiculares**, $\vec{u} \cdot \vec{v} = 0$ e sobra $\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + \lVert \vec{v} \rVert^2$. É o [teorema de Pitágoras](/conceitos/teorema-de-pitagoras).

## As que não valem

**1. Produto zero não obriga ninguém a ser zero.** Com números, $ab = 0$ exige um zero. Aqui, $(1, 0) \cdot (0, 1) = 0$, e os dois são setas de verdade. Zero quer dizer **perpendicular**.

**2. Não se cancela.** De $\vec{u} \cdot \vec{v} = \vec{u} \cdot \vec{w}$ **não** sai $\vec{v} = \vec{w}$. Exemplo: $(1, 0) \cdot (2, 3) = 2$ e $(1, 0) \cdot (2, 9) = 2$. O vetor $(1, 0)$ só enxerga o $x$: os dois fazem a mesma sombra nele.

**3. Não há produto de três.** $(\vec{u} \cdot \vec{v}) \cdot \vec{w}$ não existe: o parêntese já virou número, e número não faz produto escalar com seta. O que existe é $(\vec{u} \cdot \vec{v})\,\vec{w}$, um número esticando $\vec{w}$.

## Provar geometria

**As diagonais de um losango são perpendiculares.** Os lados são $\vec{u}$ e $\vec{v}$, de mesmo tamanho. As diagonais são a soma e a diferença:

```conta
Uma diagonal vezes a outra
(\vec{u} + \vec{v}) \cdot (\vec{u} - \vec{v}) | a soma com a diferença
= \vec{u}\cdot\vec{u} - \vec{u}\cdot\vec{v} + \vec{v}\cdot\vec{u} - \vec{v}\cdot\vec{v} | distributiva, com os sinais
= \lVert \vec{u} \rVert^2 - \lVert \vec{v} \rVert^2 | os dois do meio são iguais e se cancelam
= 0 | os lados do losango têm o mesmo tamanho
```

Com números: lados $\vec{u} = (3, 4)$ e $\vec{v} = (5, 0)$, os dois de tamanho 5. As diagonais são $(8, 4)$ e $(-2, 4)$, e $8 \cdot (-2) + 4 \cdot 4 = -16 + 16 = 0$.

Lados iguais, resultado zero, ângulo reto. Para **qualquer** losango.

> [!sim] Quando houver módulo de soma, eleve ao quadrado
>
> $\lVert \vec{u} + \vec{v} \rVert$ sozinho não abre. Ao quadrado, abre em pedaços conhecidos. É o primeiro movimento em quase toda prova.

## Indo mais fundo

Se você conhece só os **tamanhos** das setas, já conhece os produtos:

$$
\vec{u} \cdot \vec{v} = \frac{\lVert \vec{u} + \vec{v} \rVert^2 - \lVert \vec{u} - \vec{v} \rVert^2}{4}
$$

Régua e transferidor são o mesmo instrumento: quem mede todos os comprimentos descobre todos os ângulos. Isso se chama **identidade de polarização**.

```conta
De onde vem a fórmula
\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\,\vec{u}\cdot\vec{v} + \lVert \vec{v} \rVert^2 | o quadrado da soma
\lVert \vec{u} - \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 - 2\,\vec{u}\cdot\vec{v} + \lVert \vec{v} \rVert^2 | o da diferença: só o meio troca de sinal
\lVert \vec{u} + \vec{v} \rVert^2 - \lVert \vec{u} - \vec{v} \rVert^2 = 4\,\vec{u}\cdot\vec{v} | subtraia: os quadrados cancelam, e $2 - (-2) = 4$
\vec{u}\cdot\vec{v} = \frac{\lVert \vec{u} + \vec{v} \rVert^2 - \lVert \vec{u} - \vec{v} \rVert^2}{4} | divida por 4
\frac{80 - 20}{4} = 15 | com $\vec{u} = (3, 4)$ e $\vec{v} = (5, 0)$: soma $(8, 4)$, diferença $(-2, 4)$. E $3 \cdot 5 + 4 \cdot 0 = 15$
```

## Treine

**1.** $\lVert \vec{v} \rVert = 7$. Quanto é $\vec{v} \cdot \vec{v}$?

> [!resposta] Ver a resposta
>
> Um vetor vezes ele mesmo é o tamanho ao quadrado:
>
> $$
> \vec{v} \cdot \vec{v} = 7^2 = 49
> $$
>
> **49**.

**2.** $\vec{u} \cdot \vec{v} = 3$. Quanto é $(4\vec{u}) \cdot (-2\vec{v})$?

> [!resposta] Ver a resposta
>
> Os números saem multiplicados: $4 \cdot (-2) = -8$.
>
> $$
> -8\,(\vec{u} \cdot \vec{v}) = -8 \cdot 3
> $$
>
> **$-24$**.

**3.** Módulos 6 e 8, perpendiculares. Módulo da soma?

> [!resposta] Ver a resposta
>
> Perpendiculares: o termo do meio, $2\,\vec{u} \cdot \vec{v}$, é zero.
>
> $$
> 6^2 + 0 + 8^2 = 36 + 64 = 100
> $$
>
> A raiz de 100 é **10**.
