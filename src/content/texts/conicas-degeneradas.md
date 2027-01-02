> [!definicao]
>
> Uma equação do 2º grau em $x$ e $y$ pode desenhar, em vez de uma cônica, **duas retas**, **uma reta**, **um ponto** ou **nada**. São as **degeneradas**.

> [!analogia] Cortar o cone na pontinha
>
> Corte um cone de papel em qualquer lugar e sai uma curva. Corte **exatamente na ponta**: deitado, sobra só um ponto. Em pé, duas retas. Encostado na lateral, uma reta. São as mesmas cônicas, encolhidas até quebrar.

```figura
titulo: Leve k até zero
plano: -4 4 -3 3
altura: igual
controle: k -4 4 2 0.5
leitura: x² − y² = {k}. Em zero, a hipérbole quebra em duas retas
nivel verde: x*x-y*y k
tracejado neutro: -3 -3 3 3
tracejado neutro: -3 3 3 -3
```

## A lista

| Equação | O que é |
| --- | --- |
| $x^2 - y^2 = 0$ | duas retas que se cruzam |
| $x^2 - 4 = 0$ | duas paralelas |
| $(x + y)^2 = 0$ | uma reta, “dupla” |
| $x^2 + y^2 = 0$ | um **ponto** |
| $x^2 + y^2 = -3$ | **nada** |

As que dão retas são as que se **fatoram**: $x^2 - y^2 = (x - y)(x + y)$. Produto zero, um dos dois é zero.

```conta
As três que dão retas
x^2 - y^2 = 0 \;\Rightarrow\; (x - y)(x + y) = 0 | diferença de quadrados
y = x \quad\text{ou}\quad y = -x | um fator zero, ou o outro: duas retas que se cruzam
x^2 - 4 = 0 \;\Rightarrow\; (x - 2)(x + 2) = 0 | outra diferença de quadrados
x = 2 \quad\text{ou}\quad x = -2 | duas retas em pé, paralelas
(x + y)^2 = 0 \;\Rightarrow\; y = -x | o mesmo fator duas vezes: uma reta só
```

## Descobrir completando quadrados

**$x^2 + 4y^2 - 2x + 16y + 17 = 0$.**

### 1. Agrupe

$(x^2 - 2x) + 4(y^2 + 4y) = -17$

### 2. Complete

$(x - 1)^2 + 4(y + 2)^2 = -17 + 1 + 16$

### 3. Olhe a direita

$0$

### 4. Conclua

só o ponto $(1, -2)$

Se desse 4, seria elipse. Se desse $-1$, nada. **O número da direita decide.**

```conta
As três possibilidades, com o mesmo lado esquerdo
(x - 1)^2 + 4(y + 2)^2 = 4 | divida por 4: $\frac{(x-1)^2}{4} + (y+2)^2 = 1$, uma elipse
(x - 1)^2 + 4(y + 2)^2 = 0 | dois números que não são negativos somam zero só se os dois forem zero
x = 1 \quad\text{e}\quad y = -2 | um ponto
(x - 1)^2 + 4(y + 2)^2 = -1 | uma soma que não pode ser negativa: nada
```

> [!nao] Parece elipse, e não é
>
> “Os quadrados têm sinais iguais, logo é elipse” só vale **se** existir alguma coisa. O teste pelo $B^2 - 4AC$ dá o **tipo**, não garante que a curva exista.

## O teste do determinante

Para $Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$, monte

$$
M = \begin{pmatrix} A & \frac{B}{2} & \frac{D}{2} \\ \frac{B}{2} & C & \frac{E}{2} \\ \frac{D}{2} & \frac{E}{2} & F \end{pmatrix}
$$

**Degenerada se, e só se, $\det M = 0$.**

No exemplo, $A = 1$, $B = 0$, $C = 4$, $D = -2$, $E = 16$ e $F = 17$:

```conta
O determinante do exemplo
\begin{vmatrix} 1 & 0 & -1 \\ 0 & 4 & 8 \\ -1 & 8 & 17 \end{vmatrix} | $D$ e $E$ entram pela metade: $-1$ e $8$
= 1 \cdot (4 \cdot 17 - 8 \cdot 8) - 0 + (-1) \cdot (0 \cdot 8 - 4 \cdot (-1)) | abra pela primeira linha
= 1 \cdot 4 - 1 \cdot 4 | $68 - 64 = 4$ e $0 + 4 = 4$
= 0 | degenerada, como já se tinha visto
```

> [!atencao] E o conjunto vazio?
>
> $x^2 + y^2 = -3$ tem determinante $3 \neq 0$. Ela é uma elipse de verdade, só que com pontos **complexos**: chama-se elipse imaginária.

## Fatorar quando há duas retas

**$x^2 + xy - 2y^2 + 3y - 1 = 0$.** Trate como equação do 2º grau em $x$:

### 1. Delta em x

$y^2 - 4(-2y^2 + 3y - 1) = 9y^2 - 12y + 4$

### 2. É um quadrado

$(3y - 2)^2$

### 3. Isole x

$x = \frac{-y \pm (3y - 2)}{2}$

### 4. As retas

$x = y - 1$ e $x = -2y + 1$

```conta
Separar os dois sinais
x = \frac{-y + (3y - 2)}{2} = \frac{2y - 2}{2} = y - 1 | com o sinal de mais
x = \frac{-y - (3y - 2)}{2} = \frac{-4y + 2}{2} = -2y + 1 | com o de menos: troca os dois sinais do parêntese
(x - y + 1)(x + 2y - 1) = 0 | as duas retas, como um produto
```

O $\Delta$ ser um quadrado perfeito é o que permite separar. Em uma cônica de verdade, a raiz não sai.

> [!sim] Quebradas, mas úteis
>
> Achar onde duas cônicas se cruzam é difícil. Entre as misturas das duas, há sempre alguma **degenerada**, e cruzar com retas é fácil. É o truque de [interseção de duas cônicas](/conceitos/intersecao-de-duas-conicas).

## Treine

**1.** O que é $4x^2 - 9y^2 = 0$?

> [!resposta] Ver a resposta
>
> Diferença de quadrados: $(2x - 3y)(2x + 3y) = 0$.
>
> $3y = 2x$ ou $3y = -2x$.
>
> As retas **$y = \pm\frac{2}{3}x$**.

**2.** E $x^2 + y^2 - 6x + 9 = 0$?

> [!resposta] Ver a resposta
>
> $x^2 - 6x + 9 = (x - 3)^2$, e fica $(x - 3)^2 + y^2 = 0$.
>
> Os dois quadrados têm de ser zero.
>
> O ponto **$(3, 0)$**.

**3.** E $x^2 + 2xy + y^2 = 9$?

> [!resposta] Ver a resposta
>
> $x^2 + 2xy + y^2 = (x + y)^2$, e fica $(x + y)^2 = 9$.
>
> $x + y = 3$ ou $x + y = -3$.
>
> Duas **paralelas**.
