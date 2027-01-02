> [!definicao]
>
> O **produto misto** de três vetores é o número

$$
[\vec{u}, \vec{v}, \vec{w}] = \vec{u} \cdot (\vec{v} \times \vec{w})
$$

O valor absoluto dele é o **volume** da caixa que os três formam.

> [!analogia] A pilha de papel empurrada
>
> Uma resma de papel é uma caixa reta. Empurre o topo para o lado: ela fica **torta**, mas o papel é o mesmo, e o volume também. O que conta é a área da folha vezes a **altura** da pilha. O produto vetorial dá a folha. O escalar mede a altura. Misturados, dão o volume.

```figura
titulo: Uma caixa torta
plano: -4 5 -3 4.6
altura: igual
eixos: nenhum
controle: s -1 2 1 0.25
controle: h 0 3 2.5 0.25
leitura: área da base = 9   altura = {h}   volume = {9*h}
poligono3 neutro: 0 0 0 3 0 0 3 3 0 0 3 0
poligono3 verde: 0 s h 3 s h 3 3+s h 0 3+s h
segmento3 neutro: 3 0 0 3 s h
segmento3 neutro: 3 3 0 3 3+s h
segmento3 neutro: 0 3 0 0 3+s h
seta3 lilas: 0 0 0 3 0 0
seta3 lilas: 0 0 0 0 3 0
seta3 ambar: 0 0 0 0 s h
```

Empurrar de lado, com $s$, não muda o volume. Mudar a altura, com $h$, muda. Em $h = 0$ a caixa está **amassada**.

## De onde vem o volume

Volume de caixa, reta ou torta, é área da base vezes altura. A altura se mede **reto para cima** da base.

```conta
Base vezes altura, com setas
\text{base} = \lVert \vec{v} \times \vec{w} \rVert | o produto vetorial dá a área
\vec{n} = \vec{v} \times \vec{w} | e a direção dele é reto para cima da base
\text{altura} = \frac{|\vec{u} \cdot \vec{n}|}{\lVert \vec{n} \rVert} | a sombra de $\vec{u}$ nessa direção
V = \lVert \vec{n} \rVert \cdot \frac{|\vec{u} \cdot \vec{n}|}{\lVert \vec{n} \rVert} | multiplique
V = |\vec{u} \cdot (\vec{v} \times \vec{w})| | o tamanho de $\vec{n}$ cancela
```

## Passo a passo

**$\vec{u} = (1, 2, 4)$, $\vec{v} = (2, 0, 1)$, $\vec{w} = (0, 3, 1)$.**

### 1. Vetorial dos dois últimos

$\vec{v} \times \vec{w} = (-3, -2, 6)$

### 2. Escalar com o primeiro

$-3 - 4 + 24 = 17$

### 3. Volume

$|17| = 17$

As três contas do vetorial: $0 \cdot 1 - 1 \cdot 3 = -3$; $-(2 \cdot 1 - 1 \cdot 0) = -2$; $2 \cdot 3 - 0 \cdot 0 = 6$. E dá para ver base e altura em separado:

```conta
Conferir por base e altura
\text{base} = \sqrt{9 + 4 + 36} = \sqrt{49} = 7 | o tamanho de $(-3, -2, 6)$
\text{altura} = \frac{17}{7} \approx 2,43 | o escalar dividido pelo tamanho
V = 7 \cdot \frac{17}{7} = 17 | o mesmo volume
```

> [!nao] Só há uma ordem possível
>
> $(\vec{u} \cdot \vec{v}) \times \vec{w}$ não existe: o escalar vira número, e número não faz produto vetorial. Vetorial **sempre** primeiro.

## É um determinante

Empilhe os três vetores e o produto misto é o [determinante](/conceitos/calcular-determinantes) 3 por 3:

$$
\begin{vmatrix} 1 & 2 & 4 \\ 2 & 0 & 1 \\ 0 & 3 & 1 \end{vmatrix} = 17
$$

```conta
Abrir pela primeira linha
1 \cdot (0 \cdot 1 - 1 \cdot 3) = -3 | o 1, e o que sobra sem a linha e a coluna dele
-2 \cdot (2 \cdot 1 - 1 \cdot 0) = -4 | o do meio leva o sinal de menos
4 \cdot (2 \cdot 3 - 0 \cdot 0) = 24 | o terceiro
-3 - 4 + 24 = 17 | some: são as mesmas contas do produto misto
```

No plano, o determinante 2 por 2 dava **área**. No espaço, o 3 por 3 dá **volume**.

## Quatro pontos na mesma folha?

Se a caixa tem volume zero, os três vetores cabem em um **plano**: são **coplanares**.

**$A = (0, 0, 0)$, $B = (1, 1, 0)$, $C = (0, 1, 1)$, $D = (2, 3, 1)$ estão no mesmo plano?** As setas que saem de $A$ são os próprios pontos.

```conta
O volume da caixa
(0, 1, 1) \times (2, 3, 1) | as setas até $C$ e até $D$
= (1 - 3,\; -(0 - 2),\; 0 - 2) | tampe cada coluna
= (-2, 2, -2) | o produto vetorial
(1, 1, 0) \cdot (-2, 2, -2) = -2 + 2 + 0 | escalar com a seta até $B$
= 0 | sem volume: **sim**, os quatro estão no mesmo plano
```

Uma mesa de **três** pés nunca balança, porque por três pontos sempre passa um plano. Com quatro pés, só não balança se o produto misto for zero.

## O tetraedro

A pirâmide de quatro faces triangulares, com esses três lados, ocupa **um sexto** da caixa:

$$
V = \frac{|[\vec{u}, \vec{v}, \vec{w}]|}{6}
$$

Por que um sexto?

```conta
Da caixa para o tetraedro
\text{base} = \frac{1}{2}\lVert \vec{v} \times \vec{w} \rVert | a base é um triângulo: meio paralelogramo
V = \frac{1}{3} \cdot \text{base} \cdot h | toda pirâmide é um terço de base vezes altura
V = \frac{1}{3} \cdot \frac{1}{2} \cdot \lVert \vec{v} \times \vec{w} \rVert \cdot h | troque a base
V = \frac{1}{6} \cdot \text{volume da caixa} | $\lVert \vec{v} \times \vec{w} \rVert \cdot h$ é a caixa inteira
V = \frac{17}{6} \approx 2,83 | com os três vetores do passo a passo
```

## O que o sinal diz

Positivo: os três seguem a regra da **mão direita**. Negativo: seguem a esquerda. Trocar dois de lugar inverte o sinal; **girar** os três na roda não muda nada:

$$
[\vec{u}, \vec{v}, \vec{w}] = [\vec{v}, \vec{w}, \vec{u}] = [\vec{w}, \vec{u}, \vec{v}]
$$

```conta
Girar e trocar, com os mesmos números
\vec{w} \times \vec{u} = (10, 1, -3) | girado: agora $\vec{v}$ vem na frente
\vec{v} \cdot (10, 1, -3) = 20 + 0 - 3 = 17 | o mesmo 17
\vec{w} \times \vec{v} = (3, 2, -6) | trocado: $\vec{v}$ e $\vec{w}$ mudaram de lugar
\vec{u} \cdot (3, 2, -6) = 3 + 4 - 24 = -17 | o sinal virou
```

> [!sim] Volume de um objeto qualquer
>
> Ligue cada triângulo da casca à origem, forme um tetraedro e some os produtos mistos **com sinal**. As partes de fora se cancelam, e sobra o volume do objeto. É o [cadarço](/conceitos/area-de-triangulo-por-coordenadas) em 3D, e é assim que uma impressora 3D sabe quanto plástico vai gastar.

## Treine

**1.** Volume da caixa de $(2, 0, 0)$, $(0, 3, 0)$, $(0, 0, 4)$.

> [!resposta] Ver a resposta
>
> $(0, 3, 0) \times (0, 0, 4) = (12, 0, 0)$.
>
> $(2, 0, 0) \cdot (12, 0, 0) = 24$.
>
> **24**: é uma caixa reta de $2 \cdot 3 \cdot 4$.

**2.** Volume do tetraedro $(0,0,0)$, $(1, 0, 0)$, $(0, 1, 0)$, $(0, 0, 1)$.

> [!resposta] Ver a resposta
>
> $(0, 1, 0) \times (0, 0, 1) = (1, 0, 0)$.
>
> $(1, 0, 0) \cdot (1, 0, 0) = 1$: a caixa é um cubo de lado 1.
>
> O tetraedro é um sexto: $\frac{1}{6}$.

**3.** $(1, 2, 3)$, $(2, 4, 6)$ e $(5, -1, 0)$ são coplanares?

> [!resposta] Ver a resposta
>
> O segundo é o dobro do primeiro, então $(1, 2, 3) \times (2, 4, 6) = (0, 0, 0)$.
>
> O escalar com o terceiro é 0: a caixa não tem volume.
>
> **Sim.**
