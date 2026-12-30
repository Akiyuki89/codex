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

## Passo a passo

**$\vec{u} = (1, 2, 4)$, $\vec{v} = (2, 0, 1)$, $\vec{w} = (0, 3, 1)$.**

### 1. Vetorial dos dois últimos

$\vec{v} \times \vec{w} = (-3, -2, 6)$

### 2. Escalar com o primeiro

$-3 - 4 + 24 = 17$

### 3. Volume

$|17| = 17$

> [!nao] Só há uma ordem possível
>
> $(\vec{u} \cdot \vec{v}) \times \vec{w}$ não existe: o escalar vira número, e número não faz produto vetorial. Vetorial **sempre** primeiro.

## É um determinante

Empilhe os três vetores e o produto misto é o [determinante](/conceitos/calcular-determinantes) 3 por 3:

$$
\begin{vmatrix} 1 & 2 & 4 \\ 2 & 0 & 1 \\ 0 & 3 & 1 \end{vmatrix} = 17
$$

No plano, o determinante 2 por 2 dava **área**. No espaço, o 3 por 3 dá **volume**.

## Quatro pontos na mesma folha?

Se a caixa tem volume zero, os três vetores cabem em um **plano**: são **coplanares**.

**$A = (0, 0, 0)$, $B = (1, 1, 0)$, $C = (0, 1, 1)$, $D = (2, 3, 1)$ estão no mesmo plano?** As setas que saem de $A$ são os próprios pontos. $\vec{C} \times \vec{D} = (-2, 2, -2)$, e o escalar com $B$ dá $-2 + 2 + 0 = 0$. **Sim.**

Uma mesa de **três** pés nunca balança, porque por três pontos sempre passa um plano. Com quatro pés, só não balança se o produto misto for zero.

## O tetraedro

A pirâmide de quatro faces triangulares, com esses três lados, ocupa **um sexto** da caixa:

$$
V = \frac{|[\vec{u}, \vec{v}, \vec{w}]|}{6}
$$

Por que um sexto? A base é meio paralelogramo, e pirâmide é um terço de base vezes altura: $\frac{1}{2} \cdot \frac{1}{3} = \frac{1}{6}$.

## O que o sinal diz

Positivo: os três seguem a regra da **mão direita**. Negativo: seguem a esquerda. Trocar dois de lugar inverte o sinal; **girar** os três na roda não muda nada:

$$
[\vec{u}, \vec{v}, \vec{w}] = [\vec{v}, \vec{w}, \vec{u}] = [\vec{w}, \vec{u}, \vec{v}]
$$

> [!sim] Volume de um objeto qualquer
>
> Ligue cada triângulo da casca à origem, forme um tetraedro e some os produtos mistos **com sinal**. As partes de fora se cancelam, e sobra o volume do objeto. É o [cadarço](/conceitos/area-de-triangulo-por-coordenadas) em 3D, e é assim que uma impressora 3D sabe quanto plástico vai gastar.

## Treine

**1.** Volume da caixa de $(2, 0, 0)$, $(0, 3, 0)$, $(0, 0, 4)$.

> [!resposta] Ver a resposta
>
> $24$.

**2.** Volume do tetraedro $(0,0,0)$, $(1, 0, 0)$, $(0, 1, 0)$, $(0, 0, 1)$.

> [!resposta] Ver a resposta
>
> $\frac{1}{6}$.

**3.** $(1, 2, 3)$, $(2, 4, 6)$ e $(5, -1, 0)$ são coplanares?

> [!resposta] Ver a resposta
>
> Os dois primeiros são paralelos: a caixa não tem volume. **Sim.**
