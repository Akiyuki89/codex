> [!definicao]
>
> Um **poliedro** é um sólido de faces planas. O mais simples é o **tetraedro**, com 4 vértices, e o volume dele é

$$
V = \frac{1}{6}\left|\overrightarrow{AB} \cdot (\overrightarrow{AC} \times \overrightarrow{AD})\right|
$$

> [!analogia] O átomo dos sólidos
>
> No plano, todo polígono se corta em triângulos. No espaço, todo poliedro se corta em **tetraedros**: pirâmides de base triangular. Quem sabe medir um tetraedro sabe medir um diamante, uma casa ou um dinossauro de computador.

```figura
titulo: Os três mais simples
plano: -3 3 -2.6 3
altura: igual
eixos: nenhum
vista: 35 22
passo: Cubo: 8 vértices.
poligono3 verde: 1.2 1.2 1.2 -1.2 1.2 1.2 -1.2 -1.2 1.2 1.2 -1.2 1.2
poligono3 verde: 1.2 1.2 -1.2 -1.2 1.2 -1.2 -1.2 -1.2 -1.2 1.2 -1.2 -1.2
poligono3 verde: 1.2 1.2 1.2 1.2 1.2 -1.2 1.2 -1.2 -1.2 1.2 -1.2 1.2
poligono3 verde: -1.2 1.2 1.2 -1.2 1.2 -1.2 -1.2 -1.2 -1.2 -1.2 -1.2 1.2
poligono3 verde: 1.2 1.2 1.2 1.2 1.2 -1.2 -1.2 1.2 -1.2 -1.2 1.2 1.2
poligono3 verde: 1.2 -1.2 1.2 1.2 -1.2 -1.2 -1.2 -1.2 -1.2 -1.2 -1.2 1.2
passo: Tetraedro: quatro cantos alternados do cubo.
segmento3 neutro: 1.2 1.2 1.2 1.2 1.2 -1.2
segmento3 neutro: 1.2 1.2 1.2 1.2 -1.2 1.2
segmento3 neutro: 1.2 1.2 1.2 -1.2 1.2 1.2
segmento3 neutro: 1.2 1.2 -1.2 1.2 -1.2 -1.2
segmento3 neutro: 1.2 1.2 -1.2 -1.2 1.2 -1.2
segmento3 neutro: 1.2 -1.2 1.2 1.2 -1.2 -1.2
segmento3 neutro: 1.2 -1.2 1.2 -1.2 -1.2 1.2
segmento3 neutro: 1.2 -1.2 -1.2 -1.2 -1.2 -1.2
segmento3 neutro: -1.2 1.2 1.2 -1.2 1.2 -1.2
segmento3 neutro: -1.2 1.2 1.2 -1.2 -1.2 1.2
segmento3 neutro: -1.2 1.2 -1.2 -1.2 -1.2 -1.2
segmento3 neutro: -1.2 -1.2 1.2 -1.2 -1.2 -1.2
poligono3 ambar: 1.2 1.2 1.2 1.2 -1.2 -1.2 -1.2 1.2 -1.2
poligono3 ambar: 1.2 1.2 1.2 1.2 -1.2 -1.2 -1.2 -1.2 1.2
poligono3 ambar: 1.2 1.2 1.2 -1.2 1.2 -1.2 -1.2 -1.2 1.2
poligono3 ambar: 1.2 -1.2 -1.2 -1.2 1.2 -1.2 -1.2 -1.2 1.2
passo: Octaedro: os seis pontos dos eixos.
poligono3 lilas: 1.9 0 0 0 1.9 0 0 0 1.9
poligono3 lilas: 1.9 0 0 0 1.9 0 0 0 -1.9
poligono3 lilas: 1.9 0 0 0 -1.9 0 0 0 1.9
poligono3 lilas: 1.9 0 0 0 -1.9 0 0 0 -1.9
poligono3 lilas: -1.9 0 0 0 1.9 0 0 0 1.9
poligono3 lilas: -1.9 0 0 0 1.9 0 0 0 -1.9
poligono3 lilas: -1.9 0 0 0 -1.9 0 0 0 1.9
poligono3 lilas: -1.9 0 0 0 -1.9 0 0 0 -1.9
```

## Volume, passo a passo

**$A(1, 0, 0)$, $B(3, 0, 0)$, $C(1, 3, 0)$, $D(1, 1, 5)$.**

### 1. Três vetores de A

$(2, 0, 0)$, $(0, 3, 0)$, $(0, 1, 5)$

### 2. Determinante

$2 \cdot 3 \cdot 5 = 30$

### 3. Um sexto

$V = 5$

Por que um sexto? O paralelepípedo dos três vetores se corta em **seis** tetraedros de mesmo volume.

## As coordenadas dos regulares

| Sólido | Vértices |
| --- | --- |
| **cubo** | $(\pm 1, \pm 1, \pm 1)$ |
| **tetraedro** | os do cubo com número par de $-1$ |
| **octaedro** | $(\pm 1, 0, 0)$ e trocas |
| **icosaedro** | $(0, \pm 1, \pm\varphi)$ e giros |
| **dodecaedro** | cubo, mais $(0, \pm\frac{1}{\varphi}, \pm\varphi)$ e giros |

com $\varphi = \frac{1 + \sqrt{5}}{2}$, a razão áurea.

**Confira o icosaedro:** de $(0, 1, \varphi)$ a $(0, -1, \varphi)$ são $2$. De $(0, 1, \varphi)$ a $(1, \varphi, 0)$: $\sqrt{1 + (\varphi - 1)^2 + \varphi^2} = 2$ ✓. Toda aresta mede 2.

**O ângulo do tetraedro.** Do centro a dois vértices, $(1, 1, 1)$ e $(1, -1, -1)$: $\cos = -\frac{1}{3}$, cerca de **109,5°**. É o ângulo entre os átomos de hidrogênio do metano.

## A conta que sempre dá 2

$$
V - A + F = 2
$$

| | $V$ | $A$ | $F$ |
| --- | --- | --- | --- |
| tetraedro | 4 | 6 | 4 |
| cubo | 8 | 12 | 6 |
| octaedro | 6 | 12 | 8 |
| dodecaedro | 20 | 30 | 12 |
| icosaedro | 12 | 30 | 20 |

A última linha testada é a bola de futebol clássica: 60 vértices, 90 costuras, 32 gomos. É a **fórmula de Euler**, e vale para qualquer poliedro sem furo. Com um furo, como uma moldura, dá **0**.

> [!nao] Só sem furo
>
> Se a sua conta não dá 2, ou você contou errado, ou o sólido tem buraco. É um teste que programas 3D usam para achar malhas defeituosas.

## Só cinco

Em cada vértice, os ângulos das faces somam **menos** de 360°, senão fica plano, como nos [mosaicos](/conceitos/mosaicos). Triângulos: 3, 4 ou 5 por vértice. Quadrados: 3. Pentágonos: 3. Hexágonos: nem 3 cabem. São **cinco**, e acabou. É o final do livro de Euclides.

## O volume de qualquer malha

Divida as faces em triângulos, com os vértices em sentido anti-horário vistos **de fora**. Some, para cada um, o volume **com sinal** do tetraedro que ele faz com a origem:

$$
V = \frac{1}{6}\sum \vec{a} \cdot (\vec{b} \times \vec{c})
$$

É o [cadarço](/conceitos/area-de-um-poligono-por-coordenadas) em 3D. A impressora 3D calcula assim quanto plástico vai gastar.

> [!nao] A orientação importa
>
> Uma face virada ao contrário entra com o sinal trocado, e o volume sai errado sem aviso.

## Treine

**1.** Volume do tetraedro da origem com $(6, 0, 0)$, $(0, 2, 0)$, $(0, 0, 3)$.

> [!resposta] Ver a resposta
>
> $6$.

**2.** Um poliedro tem 10 vértices e 15 arestas. Faces?

> [!resposta] Ver a resposta
>
> $7$.

**3.** O tetraedro dentro do cubo de lado 2 ocupa que fração?

> [!resposta] Ver a resposta
>
> $\frac{1}{3}$: o cubo perde quatro cantos de $\frac{1}{6}$.
