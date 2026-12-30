> [!definicao]
>
> O **espelho de Householder** perpendicular a $\vec{w}$ é a matriz ortogonal

$$
H = I - 2\,\frac{\vec{w}\,\vec{w}^{\,T}}{\vec{w}^{\,T}\vec{w}}
$$

Escolhendo $\vec{w}$ direito, $H$ leva um vetor qualquer para cima de um **eixo**, zerando todas as outras coordenadas.

> [!analogia] O raio de luz e o espelho
>
> O sol entra pela janela, inclinado. Você quer o raio batendo exatamente na planta do canto. Não precisa mover o sol nem a planta: basta achar o **ângulo do espelho**. O espelho fica bem no meio, entre de onde vem e para onde vai.

```figura
titulo: O espelho que joga o vetor no eixo
plano: -2.4 6 -2.6 4.6
altura: igual
controle: g 20 160 53 1
leitura: o vetor tem ângulo {g}° e tamanho 5; o espelho fica a {g/2}°
segmento neutro: -7*cos(g*pi/360) -7*sen(g*pi/360) 7*cos(g*pi/360) 7*sen(g*pi/360)
seta verde: 0 0 5*cos(g*pi/180) 5*sen(g*pi/180) | v
seta ambar: 0 0 5 0 | Hv @ 4.4 -0.5
tracejado lilas: 5*cos(g*pi/180) 5*sen(g*pi/180) 5 0
```

## Achar o espelho

O destino é $(\lVert \vec{v} \rVert, 0, \dots)$: mesmo tamanho, em cima do eixo. A seta que liga um ao outro é perpendicular ao espelho:

$$
\vec{w} = \vec{v} - \lVert \vec{v} \rVert\,\vec{e}_1
$$

**$\vec{v} = (3, 4)$.**

### 1. Tamanho

$5$: destino $(5, 0)$

### 2. w

$(3 - 5,\; 4) = (-2, 4)$

### 3. H

$I - \frac{2}{20}\begin{pmatrix} 4 & -8 \\ -8 & 16 \end{pmatrix} = \begin{pmatrix} 0,6 & 0,8 \\ 0,8 & -0,6 \end{pmatrix}$

### 4. Confira

$H\vec{v} = (5, 0)$ ✓

## Fazer a QR

Espelho 1 zera a coluna 1 embaixo da diagonal. Espelho 2, atuando nas linhas de baixo, zera a coluna 2. E assim por diante:

$$
H_3H_2H_1A = R \;\Rightarrow\; A = \underbrace{H_1H_2H_3}_{Q}R
$$

É o [escalonamento](/conceitos/escalonamento), com **espelhos** no lugar de cisalhamentos. O cisalhamento pode ampliar erros. O espelho, nunca.

> [!sim] Nunca monte H
>
> Para aplicar o espelho, faça $H\vec{x} = \vec{x} - 2\frac{\vec{w} \cdot \vec{x}}{\vec{w} \cdot \vec{w}}\vec{w}$. São dois produtos escalares no lugar de uma matriz inteira.

> [!nao] O sinal que evita desastre
>
> Se $\vec{v}$ já está quase no eixo, $\vec{v} - \lVert \vec{v} \rVert\vec{e}_1$ subtrai números quase iguais, e o resultado é puro ruído. Os programas escolhem mandar para o lado **oposto**, $-\lVert \vec{v} \rVert\vec{e}_1$. O eixo é o mesmo.

## Givens: um zero de cada vez

Às vezes só há **um** número incomodando. Um [giro](/conceitos/rotacao-com-matrizes) em duas coordenadas resolve:

$$
r = \sqrt{a^2 + b^2} \qquad c = \frac{a}{r} \qquad s = \frac{b}{r}
$$

$$
\begin{pmatrix} c & s \\ -s & c \end{pmatrix}\begin{pmatrix} a \\ b \end{pmatrix} = \begin{pmatrix} r \\ 0 \end{pmatrix}
$$

Com $(3, 4)$: $c = 0,6$, $s = 0,8$, e sai $(5, 0)$.

| | Householder | Givens |
| --- | --- | --- |
| Zera | a coluna toda | uma casa |
| Melhor para | matriz cheia | matriz quase pronta |
| É | espelho | giro |

## Quem usa

Quando um programa calcula mínimos quadrados, autovalores ou a SVD, ele quase certamente está empilhando espelhos de Householder. Givens entra quando chega **um dado novo** e não se quer refazer tudo, como em um sensor que não para de medir.

## Treine

**1.** Para onde Householder leva $(5, 12)$?

> [!resposta] Ver a resposta
>
> $(13, 0)$, ou $(-13, 0)$ com o outro sinal.

**2.** Quanto é $H^2$?

> [!resposta] Ver a resposta
>
> $I$: espelhar duas vezes.

**3.** Determinante de um $H$.

> [!resposta] Ver a resposta
>
> $-1$: é um espelho.
