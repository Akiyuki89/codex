> [!definicao]
>
> Se $B = \{\vec{b}_1, \vec{b}_2\}$ é uma [base](/conceitos/base-de-um-espaco-vetorial) e $\vec{v} = c_1\vec{b}_1 + c_2\vec{b}_2$, então $c_1$ e $c_2$ são as **coordenadas de $\vec{v}$ na base $B$**:

$$
[\vec{v}]_B = \begin{pmatrix} c_1 \\ c_2 \end{pmatrix}
$$

> [!analogia] Metro ou passo
>
> A sala tem 6 metros. Ou 8 passos seus. Ou 24 pés de criança. A sala **não mudou**: mudou a régua. $(3, 4)$ é o endereço de uma seta na grade de sempre. Desenhe outra grade embaixo, torta, e a mesma seta passa a ter outro endereço.

```figura
titulo: A mesma seta em duas grades
plano: -3.4 5 -1.6 5
altura: igual
passo: Na grade comum, a seta é (1, 4).
seta neutro: 0 0 1 0
seta neutro: 0 0 0 1
seta ambar: 0 0 1 4 | (1, 4) @ 1.9 4.3
passo: Na base verde e lilás: 2 da verde e 1 da lilás.
segmento neutro: -2 -5 7 4
segmento neutro: -3 -3 6 6
segmento neutro: -4 -1 5 8
segmento neutro: -5 1 4 10
segmento neutro: -4 5 2 -7
segmento neutro: -3 6 3 -6
segmento neutro: -2 7 4 -5
segmento neutro: -1 8 5 -4
segmento neutro: 0 9 6 -3
seta verde: 0 0 1 1
seta verde: 1 1 2 2
seta lilas: 2 2 1 4
seta ambar: 0 0 1 4 | (2, 1) @ 1.9 4.3
```

## Achar as coordenadas

**$\vec{v} = (1, 4)$ na base $\vec{b}_1 = (1, 1)$, $\vec{b}_2 = (-1, 2)$.**

### 1. A receita

$c_1(1, 1) + c_2(-1, 2) = (1, 4)$

### 2. O sistema

$c_1 - c_2 = 1$ e $c_1 + 2c_2 = 4$

### 3. Resolva

$c_2 = 1$, $c_1 = 2$

### 4. Resposta

$[\vec{v}]_B = (2, 1)$

## O caminho de volta

Das coordenadas para o vetor não é preciso sistema: é só **misturar**. Se $[\vec{v}]_B = (3, -1)$, então $\vec{v} = 3(1, 1) - (-1, 2) = (4, 1)$.

Com a matriz $P$ que tem os vetores da base em **colunas**:

$$
\vec{v} = P\,[\vec{v}]_B \qquad\qquad [\vec{v}]_B = P^{-1}\vec{v}
$$

> [!nao] Qual vai para qual?
>
> $P$ leva o endereço **da base $B$** ao endereço comum. Muita gente espera o contrário. Teste com $[\vec{v}]_B = (1, 0)$: tem de sair $\vec{b}_1$, e sai, porque $P$ vezes $(1, 0)$ é a primeira coluna.

## Quando a base é boazinha

Se os vetores da base são **perpendiculares e de tamanho 1**, cada coordenada é um [produto escalar](/conceitos/produto-escalar), sem sistema nenhum:

$$
c_1 = \vec{v} \cdot \vec{b}_1 \qquad c_2 = \vec{v} \cdot \vec{b}_2
$$

**$\vec{b}_1 = (0,6;\; 0,8)$ e $\vec{b}_2 = (-0,8;\; 0,6)$, com $\vec{v} = (5, 5)$:** $c_1 = 7$ e $c_2 = -1$. Confira: $7(0,6;\; 0,8) - (-0,8;\; 0,6) = (5, 5)$ ✓. São as [bases ortonormais](/conceitos/bases-ortonormais).

## O que não depende da base

O endereço muda. Estas coisas, não:

- somar: $[\vec{u} + \vec{v}]_B = [\vec{u}]_B + [\vec{v}]_B$;
- ser zero: o zero é $(0, 0)$ em **qualquer** base;
- ser LI ou LD;
- a [dimensão](/conceitos/dimensao-de-um-espaco-vetorial).

Já o **comprimento** calculado com $\sqrt{c_1^2 + c_2^2}$ só dá certo em base ortonormal.

> [!sim] Tudo vira lista de números
>
> Escolhida uma base, um polinômio, uma matriz, qualquer vetor de um espaço de dimensão $n$ vira uma lista de $n$ números. É por isso que basta estudar $\mathbb{R}^n$: os outros são ele com [outra roupa](/conceitos/isomorfismos).

## Endereços com significado

O computador guarda uma cor como $(r, g, b)$. A televisão usa outra base: **claridade** e duas diferenças de cor. A cor é a mesma. Na segunda base, porém, dá para economizar: o olho nota pouco as diferenças de cor, e os aparelhos as guardam com menos detalhe. O formato JPEG começa por essa troca.

## Treine

**1.** $[\vec{v}]_B = (2, 3)$, com $\vec{b}_1 = (1, 0)$ e $\vec{b}_2 = (1, 1)$. Quem é $\vec{v}$?

> [!resposta] Ver a resposta
>
> $(2, 0) + (3, 3) = (5, 3)$.

**2.** Coordenadas de $(4, 0)$ na base $(1, 1)$, $(1, -1)$.

> [!resposta] Ver a resposta
>
> $(2, 2)$.

**3.** Coordenadas de $\vec{b}_2$ na própria base $B$.

> [!resposta] Ver a resposta
>
> $(0, 1)$, sempre.
