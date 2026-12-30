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

> [!nao] Os números saem multiplicados
>
> $(2\vec{u}) \cdot (3\vec{v}) = 6\,(\vec{u} \cdot \vec{v})$, e não 5. E $(2\vec{u}) \cdot (2\vec{u}) = 4\lVert \vec{u} \rVert^2$: dobrar o vetor **quadruplica** o quadrado do tamanho.

## O quadrado da soma

Com essas regras, o produto notável de sempre reaparece:

$$
\lVert \vec{u} + \vec{v} \rVert^2 = \lVert \vec{u} \rVert^2 + 2\,\vec{u} \cdot \vec{v} + \lVert \vec{v} \rVert^2
$$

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

$$
(\vec{u} + \vec{v}) \cdot (\vec{u} - \vec{v}) = \lVert \vec{u} \rVert^2 - \lVert \vec{v} \rVert^2 = 0
$$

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

## Treine

**1.** $\lVert \vec{v} \rVert = 7$. Quanto é $\vec{v} \cdot \vec{v}$?

> [!resposta] Ver a resposta
>
> $49$.

**2.** $\vec{u} \cdot \vec{v} = 3$. Quanto é $(4\vec{u}) \cdot (-2\vec{v})$?

> [!resposta] Ver a resposta
>
> $-8 \cdot 3 = -24$.

**3.** Módulos 6 e 8, perpendiculares. Módulo da soma?

> [!resposta] Ver a resposta
>
> $\sqrt{36 + 64} = 10$.
