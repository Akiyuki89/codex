> [!definicao]
>
> O **espelho de Householder** perpendicular a $\vec{w}$ é a matriz ortogonal

$$
H = I - 2\,\frac{\vec{w}\,\vec{w}^{\,T}}{\vec{w}^{\,T}\vec{w}}
$$

Escolhendo $\vec{w}$ direito, $H$ leva um vetor qualquer para cima de um **eixo**, zerando todas as outras coordenadas.

```conta
De onde vem a fórmula do espelho
\vec{p} = \frac{\vec{w} \cdot \vec{x}}{\vec{w} \cdot \vec{w}}\,\vec{w} | a parte de $\vec{x}$ na direção de $\vec{w}$
\vec{x} - \vec{p} | tirando-a, você chega **no** espelho
\vec{x} - 2\vec{p} | tirando duas vezes, chega do outro lado: é o reflexo
\frac{(\vec{w} \cdot \vec{x})\vec{w}}{\vec{w} \cdot \vec{w}} = \frac{\vec{w}\,\vec{w}^{\,T}}{\vec{w}^{\,T}\vec{w}}\,\vec{x} | escreva $\vec{p}$ como matriz vezes $\vec{x}$
H = I - 2\frac{\vec{w}\,\vec{w}^{\,T}}{\vec{w}^{\,T}\vec{w}} | ponha $\vec{x}$ em evidência
```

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

---

```conta
A matriz, casa a casa
\vec{w}\,\vec{w}^{\,T} = \begin{pmatrix} -2 \\ 4 \end{pmatrix}\begin{pmatrix} -2 & 4 \end{pmatrix} = \begin{pmatrix} 4 & -8 \\ -8 & 16 \end{pmatrix} | coluna vezes linha
\vec{w} \cdot \vec{w} = 4 + 16 = 20 | o número de baixo; $\frac{2}{20} = 0,1$
1 - 0,4 = 0,6 \quad 0 + 0,8 = 0,8 | a linha 1 de $H$: a identidade menos 0,1 de cada casa
0 + 0,8 = 0,8 \quad 1 - 1,6 = -0,6 | a linha 2
1,8 + 3,2 = 5 \quad 2,4 - 2,4 = 0 | $H$ vezes $(3, 4)$: o 4 virou **zero**
```

```conta
Por que esse $\vec{w}$ sempre serve
n = \lVert \vec{v} \rVert \quad \vec{w} = \vec{v} - n\,\vec{e}_1 | chame o tamanho de $n$ e a primeira casa de $\vec{v}$ de $v_1$
\vec{w} \cdot \vec{w} = n^2 - 2nv_1 + n^2 = 2(n^2 - nv_1) | abra o quadrado
\vec{w} \cdot \vec{v} = n^2 - nv_1 | o outro produto escalar: é a **metade**
2\,\frac{\vec{w} \cdot \vec{v}}{\vec{w} \cdot \vec{w}} = 1 | a fração da fórmula dá 1
H\vec{v} = \vec{v} - \vec{w} = n\,\vec{e}_1 | cai exatamente no eixo
```

## Fazer a QR

Espelho 1 zera a coluna 1 embaixo da diagonal. Espelho 2, atuando nas linhas de baixo, zera a coluna 2. E assim por diante:

$$
H_3H_2H_1A = R \;\Rightarrow\; A = \underbrace{H_1H_2H_3}_{Q}R
$$

Em uma $2 \times 2$, um espelho já termina. Com $A = \begin{pmatrix} 3 & 7 \\ 4 & 1 \end{pmatrix}$, cuja primeira coluna é o $(3, 4)$ de cima:

```conta
O espelho nas duas colunas
H(3, 4) = (5, 0) | a primeira coluna, já calculada
0,6 \cdot 7 + 0,8 \cdot 1 = 5 | a segunda coluna, $(7, 1)$: primeira casa
0,8 \cdot 7 - 0,6 \cdot 1 = 5 | segunda casa
HA = \begin{pmatrix} 5 & 5 \\ 0 & 5 \end{pmatrix} = R | o zero apareceu embaixo da diagonal
A = HR | $H$ é o inverso dele mesmo: $Q = H$
```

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

```conta
Por que a segunda casa zera
ca + sb = \frac{a^2}{r} + \frac{b^2}{r} = \frac{r^2}{r} = r | a primeira casa: $a^2 + b^2 = r^2$
-sa + cb = -\frac{ab}{r} + \frac{ab}{r} = 0 | a segunda: os dois termos são iguais, com sinais contrários
0,6 \cdot 3 + 0,8 \cdot 4 = 5 | com números
-0,8 \cdot 3 + 0,6 \cdot 4 = 0 | **zero** onde se queria
```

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
> O espelho não muda o tamanho: $\sqrt{25 + 144} = \sqrt{169} = 13$.
>
> $(13, 0)$, ou $(-13, 0)$ com o outro sinal.

**2.** Quanto é $H^2$?

> [!resposta] Ver a resposta
>
> Chame $P = \frac{\vec{w}\vec{w}^T}{\vec{w}^T\vec{w}}$, que é uma projeção: $P^2 = P$.
>
> $H^2 = (I - 2P)^2 = I - 4P + 4P^2 = I - 4P + 4P = I$.
>
> Espelhar duas vezes devolve tudo.

**3.** Determinante de um $H$.

> [!resposta] Ver a resposta
>
> A direção $\vec{w}$ inverte: fator $-1$. Todas as outras, no espelho, ficam: fator $1$.
>
> $\det H = (-1) \cdot 1 \cdots 1 = -1$. No exemplo, $-0,36 - 0,64 = -1$ ✓.
