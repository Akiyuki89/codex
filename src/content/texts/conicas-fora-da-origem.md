> [!definicao]
>
> Uma cônica com eixos alinhados, mas **fora da origem**, chega aberta. **Completar quadrados** a leva à forma em que se lê o centro:

$$
Ax^2 + Cy^2 + Dx + Ey + F = 0
$$

> [!analogia] A mala desarrumada
>
> Está tudo lá dentro: camisa, meia, livro. Você não precisa comprar nada. Precisa **separar** por tipo e dobrar. A equação aberta é a mala. Separar os $x$ dos $y$ e completar quadrados é arrumar. No fim, você vê o que tinha.

```figura
titulo: A elipse que estava escondida
plano: -3 7 -5 3
altura: igual
passo: 4x² + 9y² − 16x + 18y − 11 = 0. O que é isto?
nivel verde: 4*x^2+9*y^2-16*x+18*y-11 0
passo: Centro em (2, −1): os quadrados completos contaram.
nivel verde: 4*x^2+9*y^2-16*x+18*y-11 0
ponto ambar: 2 -1 | (2, −1) @ 2 -1.7
passo: Vai 3 para os lados e 2 para cima e para baixo.
nivel verde: 4*x^2+9*y^2-16*x+18*y-11 0
ponto ambar: 2 -1
seta lilas: 2 -1 5 -1 | 3 @ 3.5 -0.5
seta lilas: 2 -1 2 1 | 2 @ 1.6 0.2
```

## Passo a passo

**$4x^2 + 9y^2 - 16x + 18y - 11 = 0$.**

### 1. Separe

$4(x^2 - 4x) + 9(y^2 + 2y) = 11$

### 2. Complete

$+4$ no x, $+1$ no y

### 3. Compense

$11 + 4 \cdot 4 + 9 \cdot 1 = 36$

### 4. Divida por 36

$\frac{(x - 2)^2}{9} + \frac{(y + 1)^2}{4} = 1$

Elipse de centro $(2, -1)$, $a = 3$, $b = 2$.

> [!nao] A compensação leva o número da frente
>
> Dentro do parêntese entrou $+4$, mas ele está **multiplicado por 4**. À direita entra $16$, e não 4. É o erro número um deste assunto.

## Uma hipérbole

**$x^2 - 4y^2 + 6x + 16y - 11 = 0$.**

$$
(x^2 + 6x) - 4(y^2 - 4y) = 11
$$

$$
(x + 3)^2 - 4(y - 2)^2 = 11 + 9 - 16 = 4
$$

$$
\frac{(x + 3)^2}{4} - (y - 2)^2 = 1
$$

Centro $(-3, 2)$, abre para os lados, vértices em $(-1, 2)$ e $(-5, 2)$.

> [!nao] O menos em evidência inverte tudo
>
> $-4y^2 + 16y$ vira $-4(y^2 - 4y)$. E o $+4$ que entrou no parêntese vale $-16$ do outro lado.

## Uma parábola

Só **uma** das letras tem quadrado: complete só essa, e deixe a outra sozinha.

**$x^2 - 6x - 8y + 1 = 0$.**

$$
x^2 - 6x + 9 = 8y - 1 + 9 \quad\Rightarrow\quad (x - 3)^2 = 8(y + 1)
$$

Vértice $(3, -1)$, $4p = 8$, foco em $(3, 1)$ e diretriz $y = -3$.

## Quando não sobra curva

Depois de completar, olhe o número da direita **antes** de dividir:

| À direita | Soma | Diferença |
| --- | --- | --- |
| positivo | elipse | hipérbole |
| zero | um ponto | duas retas |
| negativo | nada | hipérbole virada |

> [!sim] Confira com um ponto
>
> Pegue o ponto mais à direita da elipse, $(5, -1)$, e ponha na equação **original**: $100 + 9 - 80 - 18 - 11 = 0$. Bateu: está tudo certo.

## Treine

**1.** $x^2 + 4y^2 - 2x - 3 = 0$.

> [!resposta] Ver a resposta
>
> $(x - 1)^2 + 4y^2 = 4$: elipse, centro $(1, 0)$, $a = 2$, $b = 1$.

**2.** $y^2 - 4y - 4x = 0$.

> [!resposta] Ver a resposta
>
> $(y - 2)^2 = 4(x + 1)$: parábola, vértice $(-1, 2)$, foco $(0, 2)$.

**3.** $9x^2 - 4y^2 - 18x - 16y - 7 = 0$.

> [!resposta] Ver a resposta
>
> $9(x - 1)^2 - 4(y + 2)^2 = 7 + 9 - 16 = 0$: **duas retas** cruzadas em $(1, -2)$.
