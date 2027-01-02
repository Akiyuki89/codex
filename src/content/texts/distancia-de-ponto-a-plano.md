> [!definicao]
>
> A distância do ponto $P = (x_0, y_0, z_0)$ ao plano $ax + by + cz = d$ é

$$
\text{dist} = \frac{|a x_0 + b y_0 + c z_0 - d|}{\sqrt{a^2 + b^2 + c^2}}
$$

> [!analogia] A mosca e a mesa
>
> A mosca paira sobre a mesa. A que distância? Ninguém mede em diagonal até a borda. Mede-se **reto para baixo**. Se a mesa estiver inclinada, o “reto” inclina junto: é sempre na direção do pé da mesa, a [normal](/conceitos/equacao-do-plano).

```figura
titulo: Siga a normal até encostar
plano: -4 4.6 -2.6 4.2
altura: igual
eixos: nenhum
controle: a -2 2 0.5 0.5
controle: b -2 2 2 0.5
leitura: caminho torto: {raiz(9+a^2+b^2)}   distância: 3
superficie3 verde: u v 0 -2.4 2.4 -2.4 2.4
segmento3 ambar: 0 0 3 0 0 0
tracejado3 lilas: 0 0 3 a b 0
ponto3 lilas: a b 0
ponto3 neutro: 0 0 3 | P
```

## Passo a passo

**De $(3, 1, -2)$ a $2x - y + 2z = 7$.**

### 1. Substitua

$6 - 1 - 4 = 1$

### 2. Subtraia o d

$1 - 7 = -6$

### 3. Tamanho da normal

$\sqrt{4 + 1 + 4} = 3$

### 4. Divida

$\frac{6}{3} = 2$

> [!nao] O d muda de lado
>
> Com $ax + by + cz = d$, subtraia o $d$. Com $ax + by + cz + d = 0$, some. Para não errar, passe tudo para a esquerda e ponha o ponto **ali**.

## De onde vem

Ligue um ponto $Q$ qualquer do plano até $P$. A distância é a [sombra](/conceitos/projecao-de-um-vetor-em-outro) dessa seta na normal:

$$
\frac{|\overrightarrow{QP} \cdot \vec{n}|}{\lVert \vec{n} \rVert}
$$

```conta
Abrir a conta
\overrightarrow{QP} = (x_0 - x_Q,\; y_0 - y_Q,\; z_0 - z_Q) | de $Q$, no plano, até $P$
\overrightarrow{QP} \cdot \vec{n} = ax_0 + by_0 + cz_0 - (ax_Q + by_Q + cz_Q) | multiplique em pares e separe
ax_Q + by_Q + cz_Q = d | porque $Q$ está no plano
\overrightarrow{QP} \cdot \vec{n} = ax_0 + by_0 + cz_0 - d | o $Q$ some
\text{dist} = \frac{|ax_0 + by_0 + cz_0 - d|}{\lVert \vec{n} \rVert} | tire o sinal e divida pelo tamanho
```

Confira o passo a passo por outro caminho, **andando** de $(3, 1, -2)$ na direção da normal até furar $2x - y + 2z = 7$:

```conta
Ir até o plano
(3 + 2t,\; 1 - t,\; -2 + 2t) | saia de $P$ na direção $(2, -1, 2)$
2(3 + 2t) - (1 - t) + 2(-2 + 2t) = 7 | substitua no plano
1 + 9t = 7 \;\Rightarrow\; t = \frac{2}{3} | junte e isole
\frac{2}{3} \cdot 3 = 2 | $t$ vezes o tamanho da normal: **a mesma distância**
```

É palavra por palavra a história da [reta no plano](/conceitos/distancia-de-ponto-a-reta).

## O sinal é útil

Sem as barras, o resultado tem sinal. Positivo: o ponto está no lado para onde a normal **aponta**. Negativo: do outro lado.

```conta
O segmento fura $2x - y + 2z = 7$?
A = (3, 1, -2): \quad 6 - 1 - 4 - 7 = -6 | negativo: de um lado
B = (5, 0, 1): \quad 10 - 0 + 2 - 7 = 5 | positivo: do outro
-6 \cdot 5 < 0 | sinais contrários: **fura**
```

Dois pontos com sinais contrários estão separados pelo plano: o segmento entre eles o fura. Um jogo descobre assim se a bola atravessou a parede entre um quadro e o seguinte.

> [!sim] Origem é de graça
>
> A distância da origem ao plano é $\frac{|d|}{\lVert \vec{n} \rVert}$. Se a normal for **unitária**, o próprio $d$ é a distância. É por isso que programas guardam planos com a normal normalizada.

## A altura de uma pirâmide

**Base no plano $x + 2y + 2z = 6$, topo em $(5, 5, 4)$. Qual é a altura?**

$$
\frac{|5 + 10 + 8 - 6|}{3} = \frac{17}{3} \approx 5,67
$$

Com a área da base, sai o volume: um terço de base vezes altura.

Se a base tiver área 12, por exemplo:

```conta
O volume da pirâmide
V = \frac{1}{3} \cdot \text{base} \cdot h | a fórmula da pirâmide
V = \frac{1}{3} \cdot 12 \cdot \frac{17}{3} | ponha os valores
V = \frac{204}{9} \approx 22,7 | multiplique
```

## Entre dois planos paralelos

Pegue um ponto de um e meça até o outro. Ou use o atalho: com a **mesma** normal nas duas equações, $\frac{|d_1 - d_2|}{\lVert \vec{n} \rVert}$.

**De $2x - y + 2z = 7$ a $2x - y + 2z = 1$:**

```conta
Com um ponto do primeiro plano
(0, -7, 0): \quad 0 + 7 + 0 = 7 | um ponto do primeiro
\frac{|7 - 1|}{3} = 2 | a distância dele ao segundo
\frac{|d_1 - d_2|}{\lVert \vec{n} \rVert} = \frac{|7 - 1|}{3} = 2 | o atalho: **igual**
```

## Ao contrário

**Que planos paralelos a $x + 2y - 2z = 0$ estão a 5 de distância?** $\frac{|d|}{3} = 5$, então $d = \pm 15$. Um de cada lado.

## Onde aparece

- **Usinagem:** uma face é plana se todos os pontos medidos estão a menos de 0,01 mm do plano ideal.
- **Classificação:** em aprendizado de máquina, um plano separa “spam” de “não spam”. A distância ao plano é a **confiança** da resposta: colado nele é dúvida, longe é certeza.
- **Câmera 3D:** seis planos cercam o que ela enxerga. Um objeto com distância negativa a algum deles nem é desenhado.

## Treine

**1.** De $(1, 2, 3)$ a $2x + 2y + z = 0$.

> [!resposta] Ver a resposta
>
> Substitua: $2 \cdot 1 + 2 \cdot 2 + 3 - 0 = 9$.
>
> Tamanho da normal: $\sqrt{4 + 4 + 1} = 3$.
>
> $\frac{9}{3} = 3$.

**2.** Da origem a $3x + 4z = 10$.

> [!resposta] Ver a resposta
>
> Substitua: $0 + 0 - 10 = -10$; sem o sinal, 10.
>
> Tamanho da normal $(3, 0, 4)$: $\sqrt{9 + 0 + 16} = 5$.
>
> $\frac{10}{5} = 2$.

**3.** De $(4, 7, 9)$ a $z = 5$.

> [!resposta] Ver a resposta
>
> A normal é $(0, 0, 1)$, de tamanho 1.
>
> $|9 - 5| = 4$.
>
> **4**: a diferença de altura.
