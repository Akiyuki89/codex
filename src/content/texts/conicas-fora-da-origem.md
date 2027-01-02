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

A mesma conta, com todas as linhas:

```conta
Arrumar a mala inteira
4x^2 - 16x + 9y^2 + 18y = 11 | os $x$ juntos, os $y$ juntos, o número do outro lado
4(x^2 - 4x) + 9(y^2 + 2y) = 11 | ponha o 4 e o 9 em evidência
4(x^2 - 4x + \verde{4}) + 9(y^2 + 2y + \lilas{1}) | metade ao quadrado: de $-4$ dá 4, de $2$ dá 1
= 11 + 4 \cdot \verde{4} + 9 \cdot \lilas{1} = 36 | compense: cada um entrou multiplicado pelo número da frente
4(x - 2)^2 + 9(y + 1)^2 = 36 | feche os quadrados
\frac{4(x - 2)^2}{36} + \frac{9(y + 1)^2}{36} = 1 | divida tudo por 36
\frac{(x - 2)^2}{9} + \frac{(y + 1)^2}{4} = 1 | $36 \div 4 = 9$ e $36 \div 9 = 4$
```

E os focos? $c^2 = 9 - 4 = 5$, na horizontal: $(2 \pm \sqrt{5},\; -1)$.

> [!nao] A compensação leva o número da frente
>
> Dentro do parêntese entrou $+4$, mas ele está **multiplicado por 4**. À direita entra $16$, e não 4. É o erro número um deste assunto.

## Uma hipérbole

**$x^2 - 4y^2 + 6x + 16y - 11 = 0$.**

```conta
Completar, com um sinal de menos no caminho
(x^2 + 6x) - 4(y^2 - 4y) = 11 | o $-4$ em evidência troca o sinal de dentro: $-4 \cdot (-4y) = 16y$
(x^2 + 6x + 9) - 4(y^2 - 4y + 4) | metade ao quadrado: de 6 dá 9, de $-4$ dá 4
= 11 + 9 - 4 \cdot 4 = 4 | o 4 do parêntese vale $-16$, por causa do $-4$ na frente
(x + 3)^2 - 4(y - 2)^2 = 4 | feche os quadrados
\frac{(x + 3)^2}{4} - (y - 2)^2 = 1 | divida tudo por 4
```

Centro $(-3, 2)$, abre para os lados, vértices em $(-1, 2)$ e $(-5, 2)$.

> [!nao] O menos em evidência inverte tudo
>
> $-4y^2 + 16y$ vira $-4(y^2 - 4y)$. E o $+4$ que entrou no parêntese vale $-16$ do outro lado.

## Uma parábola

Só **uma** das letras tem quadrado: complete só essa, e deixe a outra sozinha.

**$x^2 - 6x - 8y + 1 = 0$.**

```conta
Completar só o $x$
x^2 - 6x = 8y - 1 | o $y$ e o número vão para a direita
x^2 - 6x + 9 = 8y - 1 + 9 | metade de $-6$, ao quadrado, é 9: some dos dois lados
(x - 3)^2 = 8y + 8 | feche o quadrado
(x - 3)^2 = 8(y + 1) | ponha o 8 em evidência: o vértice é $(3, -1)$
4p = 8 \;\Rightarrow\; p = 2 | o foco fica 2 acima do vértice, e a diretriz, 2 abaixo
```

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
> $(x^2 - 2x + 1) + 4y^2 = 3 + 1$.
>
> $(x - 1)^2 + 4y^2 = 4$; divida por 4: $\frac{(x - 1)^2}{4} + y^2 = 1$.
>
> **Elipse**, centro $(1, 0)$, $a = 2$, $b = 1$.

**2.** $y^2 - 4y - 4x = 0$.

> [!resposta] Ver a resposta
>
> $y^2 - 4y + 4 = 4x + 4$.
>
> $(y - 2)^2 = 4(x + 1)$: o vértice é $(-1, 2)$.
>
> $4p = 4$, $p = 1$, abre para a direita: foco $(0, 2)$.
>
> **Parábola.**

**3.** $9x^2 - 4y^2 - 18x - 16y - 7 = 0$.

> [!resposta] Ver a resposta
>
> $9(x^2 - 2x) - 4(y^2 + 4y) = 7$.
>
> $9(x - 1)^2 - 4(y + 2)^2 = 7 + 9 - 16 = 0$.
>
> Zero na diferença: $3(x - 1) = \pm 2(y + 2)$.
>
> **Duas retas** cruzadas em $(1, -2)$.
