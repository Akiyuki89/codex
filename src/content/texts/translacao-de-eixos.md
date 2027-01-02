> [!definicao]
>
> **Transladar** é mover sem girar nem esticar. Para levar uma curva $h$ para a direita e $k$ para cima, troque na equação

$$
x \to x - h \qquad y \to y - k
$$

> [!analogia] Mudar o sofá de lugar
>
> O sofá vai da sala para o quarto. Ele continua com o mesmo tamanho, o mesmo formato e virado para o mesmo lado. Mudou o **endereço**. As curvas também têm endereço: é o $(h, k)$ escondido nos parênteses.

```figura
titulo: Leve a elipse para onde quiser
plano: -6 6 -5 5
altura: igual
controle: h -3 3 2 0.5
controle: k -2 2 1 0.5
leitura: (x − ({h}))²/9 + (y − ({k}))²/4 = 1
parametrica neutro: 3*cos(t) 2*sen(t) 0 2*pi
parametrica verde: h+3*cos(t) k+2*sen(t) 0 2*pi
seta ambar: 0 0 h k
ponto ambar: h k
```

## Passo a passo

**Leve $x^2 = 8y$ para o vértice $(3, -1)$.**

### 1. Troque o x

$(x - 3)^2$

### 2. Troque o y

$8(y + 1)$

### 3. Junte

$(x - 3)^2 = 8(y + 1)$

### 4. Teste o vértice

$0 = 8 \cdot 0$

## Por que o sinal é ao contrário

Todo mundo estranha: foi para a **direita** e apareceu **menos**. Pense assim: o ponto $(x, y)$ da curva nova veio de um ponto da curva velha, que estava 3 casas para trás, em $x - 3$. E quem obedece à equação velha é o ponto **velho**. A conta desfaz o caminho.

```conta
A conta que desfaz o caminho
(x, y) | um ponto da curva **nova**
(x - 3,\; y + 1) | de onde ele veio: volte 3 para a esquerda e 1 para cima
(x - 3)^2 = 8(y + 1) | o ponto velho obedece à equação velha, $x^2 = 8y$
```

Com números: $(4, 2)$ está em $x^2 = 8y$, porque $16 = 16$. Movido 3 para a direita e 1 para baixo, vira $(7, 1)$. Na equação nova: $(7 - 3)^2 = 16$ e $8 \cdot (1 + 1) = 16$. Cabe.

> [!nao] $(x + 3)^2$ foi para a esquerda
>
> Pergunte o que **zera** o parêntese. $x + 3 = 0$ em $x = -3$. É ali que o centro está. Essa pergunta nunca falha.

## O que não muda

A translação leva junto tudo o que a curva tem: focos, vértices, assíntotas, diretriz.

Com a elipse $\frac{x^2}{25} + \frac{y^2}{9} = 1$:

| | Na origem | Centro $(2, 1)$ |
| --- | --- | --- |
| focos | $(\pm 4, 0)$ | $(6, 1)$, $(-2, 1)$ |
| topo | $(0, 3)$ | $(2, 4)$ |
| $e$ | $0,8$ | $0,8$ |

> [!sim] Receita sem erro
>
> Resolva tudo **como se estivesse na origem**. No fim, some $(h, k)$ a cada ponto. Só os pontos mudam. Distâncias e formas, não.

```conta
Os focos da elipse de centro $(2, 1)$
c^2 = 25 - 9 = 16 \;\Rightarrow\; c = 4 | resolva como se estivesse na origem
(4, 0) \quad\text{e}\quad (-4, 0) | os focos, na origem
(4 + 2,\; 0 + 1) = (6, 1) | some o centro ao primeiro
(-4 + 2,\; 0 + 1) = (-2, 1) | some o centro ao segundo
```

## Mover a curva ou mover os eixos?

São dois jeitos de ver a mesma conta. Em vez de carregar o sofá, você pode ficar parado e **mudar a origem** do mapa. Chame de $X = x - h$ e $Y = y - k$ as coordenadas contadas a partir do ponto $(h, k)$. No sistema novo, a curva volta a ser simples:

$$
\frac{(x - 2)^2}{25} + \frac{(y - 1)^2}{9} = 1 \quad\longrightarrow\quad \frac{X^2}{25} + \frac{Y^2}{9} = 1
$$

Escolher bem a origem é metade do trabalho em geometria.

## Vale para qualquer equação

Não só cônicas. Reta, seno, um rabisco: trocar $x$ por $x - h$ empurra a figura $h$ para a direita. É a mesma regra de [deslocar gráficos](/conceitos/deslocar-esticar-e-refletir-graficos), agora com as duas letras tratadas **igual**. Na função $y = f(x) + k$, o $k$ parecia ter o sinal certo só porque estava do outro lado: $y - k = f(x)$.

```conta
A reta $3x + 2y = 6$, 1 para a direita e 4 para cima
3(x - 1) + 2(y - 4) = 6 | troque $x$ por $x - 1$ e $y$ por $y - 4$
3x - 3 + 2y - 8 = 6 | abra os parênteses
3x + 2y = 17 | passe $-3$ e $-8$ para a direita: $6 + 11$
```

Confira: $(2, 0)$ estava na reta velha, e vai para $(3, 4)$: $9 + 8 = 17$. Os coeficientes 3 e 2 ficaram: a direção é a mesma, só o $c$ mudou.

## Treine

**1.** Leve $x^2 + y^2 = 4$ para o centro $(-5, 2)$.

> [!resposta] Ver a resposta
>
> 5 para a esquerda: $x \to x + 5$.
>
> 2 para cima: $y \to y - 2$.
>
> **$(x + 5)^2 + (y - 2)^2 = 4$**.

**2.** Onde está o vértice de $(y - 3)^2 = 12(x + 1)$?

> [!resposta] Ver a resposta
>
> Pergunte o que zera cada parêntese.
>
> $y - 3 = 0$ em $y = 3$, e $x + 1 = 0$ em $x = -1$.
>
> Em **$(-1, 3)$**.

**3.** E o foco dela?

> [!resposta] Ver a resposta
>
> $4p = 12$, então $p = 3$.
>
> Com $y^2 = 12x$, na origem, o foco seria $(3, 0)$.
>
> Some o vértice: $(3 - 1,\; 0 + 3)$ = **$(2, 3)$**.
