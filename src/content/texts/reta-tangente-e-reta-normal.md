> [!definicao]
>
> A **reta tangente** passa por um ponto da curva com a mesma inclinação que a curva tem ali. A **reta normal** passa pelo mesmo ponto, **perpendicular** à tangente.

$$
\verde{y - f(a) = f'(a)(x - a)} \qquad\qquad \lilas{y - f(a) = -\frac{1}{f'(a)}(x - a)}
$$

> [!analogia] O carro na curva à noite
>
> Um carro faz uma curva. Os **faróis** apontam reto para a frente: essa é a direção **tangente**. Se o pneu perde o contato no gelo, é por essa reta que ele escapa. Já o **poste** na beira da pista sai em ângulo reto dela: é a **normal**.

```figura
titulo: Tangente e normal de y = x²/2 em x = 1
plano: -2 3.5 -1 3.4
altura: igual
curva neutro: 0.5*x^2
passo: O ponto: x = 1, altura 0,5.
ponto ambar: 1 0.5
passo: A derivada ali é 1. A tangente sobe 1 para cada 1.
ponto ambar: 1 0.5
curva verde: 0.5+(x-1) | tangente @ 2.6 1.3
passo: A normal faz 90° com ela: inclinação −1.
ponto ambar: 1 0.5
curva verde: 0.5+(x-1) | tangente @ 2.6 1.3
curva lilas: 0.5-(x-1) | normal @ -1.3 2.2
```

## A receita

**Tangente a $f(x) = x^2 - 3x$ em $x = 4$.**

### 1. O ponto

$f(4) = 16 - 12 = 4$

### 2. A inclinação

$f'(x) = 2x - 3$, então $f'(4) = 5$

### 3. A reta

$y - 4 = 5(x - 4)$

### 4. Arrume

$y = 5x - 16$

> [!sim] Confira
>
> Em $x = 4$, a reta tem de dar o mesmo que a curva: $5 \cdot 4 - 16 = 4$. Certo.

**A normal** no mesmo ponto: inclinação $-\frac{1}{5}$, então $y - 4 = -\frac{1}{5}(x - 4)$.

## Por que menos um dividido

Girar uma reta $90°$ **troca** o quanto anda pelo quanto sobe, e vira um dos sinais. Uma reta que sobe 5 a cada 1 passa a **descer** 1 a cada 5. O produto das duas inclinações é sempre $-1$:

$$
5 \cdot \left(-\frac{1}{5}\right) = -1
$$

> [!atencao] Tangente deitada
>
> Se $f'(a) = 0$, a tangente é horizontal, $y = f(a)$, e a normal é **em pé**, $x = a$. Não tente dividir por zero.

## Onde a tangente tem uma inclinação pedida

**Em que pontos de $f(x) = x^3 - 12x$ a tangente é horizontal?** Iguale a derivada a zero:

$$
3x^2 - 12 = 0 \;\Rightarrow\; x = \pm 2
$$

**E onde ela é paralela a $y = 15x$?** Paralela quer dizer mesma inclinação: $3x^2 - 12 = 15$, então $x = \pm 3$.

## Tangente por um ponto de fora

**Que tangentes a $y = x^2$ passam por $(1, -3)$?** O ponto não está na curva. Chame de $a$ o lugar do contato. A tangente ali é $y = 2ax - a^2$. Ela precisa passar por $(1, -3)$:

$$
-3 = 2a - a^2 \;\Rightarrow\; a^2 - 2a - 3 = 0 \;\Rightarrow\; a = 3 \text{ ou } a = -1
$$

São **duas**: $y = 6x - 9$ e $y = -2x - 1$.

```figura
titulo: Duas tangentes saindo do mesmo ponto
plano: -3 5 -5 12
altura: 290
curva neutro: x^2
curva verde: 6*x-9
curva lilas: -2*x-1
ponto ambar: 1 -3 | (1, −3) @ 2.4 -3.6
ponto verde: 3 9
ponto lilas: -1 1
```

> [!nao] “A tangente só toca a curva em um ponto”
>
> Vale para o círculo. Em outras curvas, a tangente pode **cruzar** a curva mais adiante, ou até no próprio ponto. O que a define é a **inclinação**, não o número de encontros.

> [!nao] Usar a derivada sem trocar x
>
> $y - 4 = (2x - 3)(x - 4)$ está errado. Isso nem é uma reta. Troque $x$ por 4 na derivada **antes**.

## Indo mais fundo: o espelho parabólico

A luz bate em um espelho e volta com o mesmo ângulo em relação à **normal**. Em um espelho com forma de parábola, algo notável acontece: todo raio que chega paralelo ao eixo é refletido para o **mesmo ponto**, o foco.

```figura
titulo: Todos os raios se encontram no foco
plano: -3.2 3.2 -0.4 4.2
altura: igual
eixos: nenhum
curva neutro: 0.25*x^2
seta ambar: -2.4 4 -2.4 1.44
seta ambar: 1.4 4 1.4 0.49
seta ambar: 2.8 4 2.8 1.96
segmento verde: -2.4 1.44 0 1
segmento verde: 1.4 0.49 0 1
segmento verde: 2.8 1.96 0 1
ponto lilas: 0 1 | foco @ -0.1 1.45
```

A prova usa só a inclinação da tangente em cada ponto. É por causa dela que antenas, telescópios e faróis de carro têm esse formato. No farol, a luz faz o caminho contrário: sai do foco e segue reta.

## Treine

**1.** Tangente a $f(x) = x^3$ em $x = 1$.

> [!resposta] Ver a resposta
>
> Ponto $(1, 1)$, inclinação $3$: $y = 3x - 2$.

**2.** Normal à mesma curva no mesmo ponto.

> [!resposta] Ver a resposta
>
> Inclinação $-\frac{1}{3}$: $y - 1 = -\frac{1}{3}(x - 1)$.

**3.** Em que ponto de $y = x^2 - 6x$ a tangente é horizontal?

> [!resposta] Ver a resposta
>
> $2x - 6 = 0$, em $x = 3$. O ponto é $(3, -9)$, o vértice.
