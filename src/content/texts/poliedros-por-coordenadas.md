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

```conta
O um sexto, pela pirâmide
\text{base} = \frac{1}{2}|\overrightarrow{AC} \times \overrightarrow{AD}| | um triângulo é meio paralelogramo
V = \frac{1}{3} \cdot \text{base} \cdot h | toda pirâmide
|\overrightarrow{AC} \times \overrightarrow{AD}| \cdot h = |\overrightarrow{AB} \cdot (\overrightarrow{AC} \times \overrightarrow{AD})| | o paralelepípedo inteiro
V = \frac{1}{3} \cdot \frac{1}{2} \cdot \text{paralelepípedo} = \frac{1}{6} \cdot \text{paralelepípedo} | junte as frações
```

```conta
Conferir o exemplo por base e altura
\text{base } ABC = \frac{2 \cdot 3}{2} = 3 | triângulo retângulo no chão, de catetos 2 e 3
h = 5 | $D$ está a 5 do chão
V = \frac{1}{3} \cdot 3 \cdot 5 = 5 | o mesmo volume
```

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

```conta
Por que a raiz dá 2
\varphi^2 = \varphi + 1 | a propriedade da razão áurea
1 + (\varphi - 1)^2 + \varphi^2 | o que está na raiz
= 1 + \varphi^2 - 2\varphi + 1 + \varphi^2 | abra o quadrado
= 2 + 2\varphi^2 - 2\varphi | junte
= 2 + 2(\varphi + 1) - 2\varphi = 4 | troque $\varphi^2$: a raiz de 4 é **2**
```

**O ângulo do tetraedro.** Do centro a dois vértices, $(1, 1, 1)$ e $(1, -1, -1)$:

```conta
O ângulo do metano
(1, 1, 1) \cdot (1, -1, -1) = 1 - 1 - 1 = -1 | o escalar
\sqrt{3} \cdot \sqrt{3} = 3 | os dois tamanhos
\cos\theta = -\frac{1}{3} | divida: negativo, passa de 90°
\theta \approx 109,5° | o ângulo entre duas ligações
```

É o ângulo entre os átomos de hidrogênio do metano.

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

```conta
Somar os ângulos em um vértice
60° \cdot 3 = 180°,\; 240°,\; 300° | 3, 4 ou 5 triângulos: cabem
60° \cdot 6 = 360° | seis: fica plano, não fecha
90° \cdot 3 = 270° | três quadrados: cabem; quatro dão 360°
108° \cdot 3 = 324° | três pentágonos: cabem; quatro passam
120° \cdot 3 = 360° | três hexágonos: plano
3 + 1 + 1 = 5 | os casos que sobram
```

## O volume de qualquer malha

Divida as faces em triângulos, com os vértices em sentido anti-horário vistos **de fora**. Some, para cada um, o volume **com sinal** do tetraedro que ele faz com a origem:

$$
V = \frac{1}{6}\sum \vec{a} \cdot (\vec{b} \times \vec{c})
$$

```conta
O tetraedro do exemplo, face por face
ABC: \quad \text{a origem está no plano } z = 0 | volume zero com a origem
ACD: \quad \vec{a} \cdot (\vec{d} \times \vec{c}) = -15 | com sinal, na ordem vista de fora
ABD: \quad \vec{a} \cdot (\vec{b} \times \vec{d}) = 0 | $A$ e $B$ estão alinhados com a origem
BCD: \quad \vec{b} \cdot (\vec{c} \times \vec{d}) = 45 | a face da frente
\frac{1}{6}(0 - 15 + 0 + 45) = 5 | some e divida: o mesmo volume
```

É o [cadarço](/conceitos/area-de-um-poligono-por-coordenadas) em 3D. A impressora 3D calcula assim quanto plástico vai gastar.

> [!nao] A orientação importa
>
> Uma face virada ao contrário entra com o sinal trocado, e o volume sai errado sem aviso.

## Treine

**1.** Volume do tetraedro da origem com $(6, 0, 0)$, $(0, 2, 0)$, $(0, 0, 3)$.

> [!resposta] Ver a resposta
>
> O determinante dos três vetores: $6 \cdot 2 \cdot 3 = 36$.
>
> Um sexto: $\frac{36}{6} = 6$.

**2.** Um poliedro tem 10 vértices e 15 arestas. Faces?

> [!resposta] Ver a resposta
>
> $V - A + F = 2$: $10 - 15 + F = 2$.
>
> $F = 2 - 10 + 15 = 7$.

**3.** O tetraedro dentro do cubo de lado 2 ocupa que fração?

> [!resposta] Ver a resposta
>
> O cubo tem volume 8.
>
> Cada canto cortado é um tetraedro de catetos 2: $\frac{2 \cdot 2 \cdot 2}{6} = \frac{4}{3}$.
>
> São quatro cantos: $8 - \frac{16}{3} = \frac{8}{3}$.
>
> Fração: $\frac{8/3}{8} = \frac{1}{3}$.
