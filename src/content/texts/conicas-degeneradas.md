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

> [!nao] Parece elipse, e não é
>
> “Os quadrados têm sinais iguais, logo é elipse” só vale **se** existir alguma coisa. O teste pelo $B^2 - 4AC$ dá o **tipo**, não garante que a curva exista.

## O teste do determinante

Para $Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0$, monte

$$
M = \begin{pmatrix} A & \frac{B}{2} & \frac{D}{2} \\ \frac{B}{2} & C & \frac{E}{2} \\ \frac{D}{2} & \frac{E}{2} & F \end{pmatrix}
$$

**Degenerada se, e só se, $\det M = 0$.**

No exemplo: $\begin{vmatrix} 1 & 0 & -1 \\ 0 & 4 & 8 \\ -1 & 8 & 17 \end{vmatrix} = 1(68 - 64) - 1(0 + 4) = 0$ ✓.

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

O $\Delta$ ser um quadrado perfeito é o que permite separar. Em uma cônica de verdade, a raiz não sai.

> [!sim] Quebradas, mas úteis
>
> Achar onde duas cônicas se cruzam é difícil. Entre as misturas das duas, há sempre alguma **degenerada**, e cruzar com retas é fácil. É o truque de [interseção de duas cônicas](/conceitos/intersecao-de-duas-conicas).

## Treine

**1.** O que é $4x^2 - 9y^2 = 0$?

> [!resposta] Ver a resposta
>
> As retas $y = \pm\frac{2}{3}x$.

**2.** E $x^2 + y^2 - 6x + 9 = 0$?

> [!resposta] Ver a resposta
>
> $(x - 3)^2 + y^2 = 0$: o ponto $(3, 0)$.

**3.** E $x^2 + 2xy + y^2 = 9$?

> [!resposta] Ver a resposta
>
> $x + y = \pm 3$: duas **paralelas**.
