> [!definicao]
>
> Dois vetores $\vec{u}$ e $\vec{v}$ formam um **paralelogramo** cuja área é o módulo do produto vetorial. O **triângulo** é a metade:

$$
\text{Área do triângulo} = \frac{\lVert \vec{u} \times \vec{v} \rVert}{2}
$$

> [!analogia] O toldo da varanda
>
> O toldo é um triângulo de pano preso em três ganchos: um na parede, um no poste, um na árvore, cada um a uma altura. Quanto pano comprar? Não há base deitada nem altura em pé. Mas há três ganchos com endereço, e isso basta.

```figura
titulo: O toldo e o seu dobro
plano: -4 5 -4.4 3
altura: igual
eixos: nenhum
vista: 30 55
passo: Três ganchos no espaço.
eixos3 neutro: 3.6 4.6 4
ponto3 ambar: 0 0 1 | A
ponto3 ambar: 1 4 2 | B
ponto3 ambar: 3 1 3 | C
passo: Dois lados que saem do mesmo gancho.
eixos3 neutro: 3.6 4.6 4
seta3 verde: 0 0 1 1 4 2
seta3 lilas: 0 0 1 3 1 3
passo: O paralelogramo tem área igual ao módulo do produto.
eixos3 neutro: 3.6 4.6 4
poligono3 neutro: 0 0 1 1 4 2 4 5 4 3 1 3
seta3 verde: 0 0 1 1 4 2
seta3 lilas: 0 0 1 3 1 3
passo: O toldo é a metade dele.
eixos3 neutro: 3.6 4.6 4
poligono3 ambar: 0 0 1 1 4 2 3 1 3
```

## Passo a passo

**$A = (0, 0, 1)$, $B = (1, 4, 2)$, $C = (3, 1, 3)$.**

### 1. Dois lados

$\vec{u} = (1, 4, 1)$ e $\vec{v} = (3, 1, 2)$

### 2. Produto vetorial

$(7, 1, -11)$

### 3. Módulo

$\sqrt{49 + 1 + 121} = \sqrt{171} \approx 13,08$

### 4. Metade

$\approx 6,54$

O passo 2, aberto:

```conta
$(1, 4, 1) \times (3, 1, 2)$
4 \cdot 2 - 1 \cdot 1 = 7 | tampe o $x$
-(1 \cdot 2 - 1 \cdot 3) = 1 | tampe o $y$ e troque o sinal
1 \cdot 1 - 4 \cdot 3 = -11 | tampe o $z$
(7, 1, -11) | o produto
7 + 4 - 11 = 0 | confira: escalar com $(1, 4, 1)$ dá zero
```

> [!nao] O módulo do produto, e não o produto dos módulos
>
> $\lVert \vec{u} \rVert \lVert \vec{v} \rVert$ daria $\sqrt{18}\sqrt{14} \approx 15,9$. Essa seria a área se fosse um **retângulo**. Falta o seno do ângulo, que o produto vetorial já embute.

## Por que o módulo é a área

A área do paralelogramo é base vezes altura. A altura é o quanto $\vec{v}$ se levanta da base.

```conta
Base vezes altura
\text{base} = \lVert \vec{u} \rVert | deite o paralelogramo em cima de $\vec{u}$
\operatorname{sen}\theta = \frac{h}{\lVert \vec{v} \rVert} | no triângulo retângulo: cateto oposto sobre hipotenusa
h = \lVert \vec{v} \rVert \operatorname{sen}\theta | multiplique pelo tamanho de $\vec{v}$
\text{Área} = \lVert \vec{u} \rVert \lVert \vec{v} \rVert \operatorname{sen}\theta | base vezes altura
\text{Área} = \lVert \vec{u} \times \vec{v} \rVert | é o tamanho do produto vetorial
```

Multiplicando, sai exatamente o tamanho do [produto vetorial](/conceitos/produto-vetorial). A diagonal parte o paralelogramo em dois triângulos iguais, e por isso o triângulo é a metade.

## Tanto faz o vértice

Saia de $B$ em vez de $A$: os dois lados mudam, as contas mudam, e a área é a mesma. O módulo apaga também a ordem: $\vec{u} \times \vec{v}$ e $\vec{v} \times \vec{u}$ têm o mesmo tamanho.

```conta
A mesma área, saindo de $B$
\overrightarrow{BA} = (-1, -4, -1) | $A - B$
\overrightarrow{BC} = (2, -3, 1) | $C - B$
\overrightarrow{BA} \times \overrightarrow{BC} = (-7, -1, 11) | o mesmo vetor, virado
\sqrt{49 + 1 + 121} = \sqrt{171} | o mesmo tamanho: a mesma área
```

## Estão alinhados?

No espaço, três pontos estão na mesma reta quando o produto vetorial é o **vetor nulo**: as três componentes zero. É o teste que substitui a conta em xis do plano.

## A altura, de graça

Área é base vezes altura. Então a altura é a área dividida pela base. Isso dá a **distância de um ponto $P$ a uma reta** no espaço. O paralelogramo é o das setas $\overrightarrow{AP}$ e $\vec{v}$: a base, $\vec{v}$, está deitada na reta, e a altura vai da reta até $P$.

$$
d = \frac{\lVert \overrightarrow{AP} \times \vec{v} \rVert}{\lVert \vec{v} \rVert}
$$

$A$ é um ponto da reta, $\vec{v}$ é a direção dela.

**De $P = (1, 2, 3)$ ao eixo $z$:** $A$ é a origem e $\vec{v} = (0, 0, 1)$.

```conta
De $(1, 2, 3)$ ao eixo $z$
\overrightarrow{AP} = (1, 2, 3) | de $A = (0, 0, 0)$ até $P$
(1, 2, 3) \times (0, 0, 1) = (2, -1, 0) | $2 \cdot 1 - 3 \cdot 0$; $-(1 \cdot 1 - 3 \cdot 0)$; $0$
\sqrt{4 + 1 + 0} = \sqrt{5} | a área do paralelogramo
d = \frac{\sqrt{5}}{1} \approx 2,24 | a base $\vec{v}$ mede 1
```

Confere: é a distância da sombra $(1, 2)$ até a origem, $\sqrt{1 + 4}$.

> [!sim] Em 3D não há fórmula com a, b e c
>
> No plano, a distância de ponto a reta usava a equação geral. No espaço, a reta não tem equação geral. Use esta, com o produto vetorial.

## A soma dos triângulos

Todo objeto 3D na tela é uma casca de triângulos. Somando a área de cada um, sai a **superfície** do objeto: quanto de tinta, quanto de plástico. Quando os triângulos ficam infinitamente pequenos, essa soma vira uma [integral de superfície](/conceitos/integrais-de-superficie).

> [!atencao] As sombras guardam a área
>
> As componentes do produto são as áreas das **sombras** do paralelogramo nas três paredes: 7 na parede $yz$, 1 na $xz$, 11 no chão. A área de verdade é a raiz da soma dos quadrados. É Pitágoras, com áreas no lugar de comprimentos.

## Treine

**1.** Área do paralelogramo de $(2, 0, 0)$ e $(0, 3, 0)$.

> [!resposta] Ver a resposta
>
> $(2, 0, 0) \times (0, 3, 0) = (0,\; 0,\; 2 \cdot 3 - 0) = (0, 0, 6)$.
>
> O tamanho é 6: **área 6**. É um retângulo de 2 por 3.

**2.** Área do triângulo $(1, 0, 0)$, $(0, 1, 0)$, $(0, 0, 1)$.

> [!resposta] Ver a resposta
>
> Saia de $(1, 0, 0)$: $\vec{u} = (-1, 1, 0)$ e $\vec{v} = (-1, 0, 1)$.
>
> $\vec{u} \times \vec{v} = (1, 1, 1)$, de tamanho $\sqrt{3}$.
>
> Metade: $\frac{\sqrt{3}}{2} \approx 0,87$.

**3.** $(0, 0, 0)$, $(1, 2, 3)$, $(2, 4, 6)$ formam triângulo?

> [!resposta] Ver a resposta
>
> Da origem saem $(1, 2, 3)$ e $(2, 4, 6)$.
>
> $2 \cdot 6 - 3 \cdot 4 = 0$; $-(1 \cdot 6 - 3 \cdot 2) = 0$; $1 \cdot 4 - 2 \cdot 2 = 0$.
>
> Produto nulo: **não**, estão alinhados.
