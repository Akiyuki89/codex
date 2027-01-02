> [!definicao]
>
> A função **linear**, ou **afim**, tem a forma $f(x) = ax + b$. Ela começa em $b$ e muda **sempre a mesma quantidade**, $a$, a cada passo. O gráfico é uma **reta**.

> [!analogia] A corrida de táxi
>
> Você entra e o taxímetro já marca R\$ 6. Depois, cada quilômetro soma R\$ 3. O valor de entrada é o $b$, e o preço por quilômetro é o $a$. Com 10 quilômetros: $3 \cdot 10 + 6 = 36$. Todo quilômetro custa igual, e é por isso que o gráfico não tem curvas.

```figura
titulo: O táxi: 3 por quilômetro, mais 6 de saída
plano: 0 7 0 26
altura: 250
passo: Com zero quilômetro, já são 6 reais. Esse é o b.
ponto ambar: 0 6 | b = 6 @ 0.9 4.6
passo: A cada quilômetro para a direita, sobem 3 reais. Esse é o a.
ponto ambar: 0 6
seta verde: 0 6 1 6 | 1 km @ 0.6 4.2
seta lilas: 1 6 1 9 | +3 @ 1.5 7.4
seta verde: 1 9 2 9
seta lilas: 2 9 2 12 | +3 @ 2.5 10.4
seta verde: 2 12 3 12
seta lilas: 3 12 3 15 | +3 @ 3.5 13.4
passo: Os degraus são todos iguais, então a linha é reta: y = 3x + 6.
curva verde: 3*x+6 | y = 3x + 6 @ 3 20
ponto ambar: 0 6
ponto ambar: 1 9
ponto ambar: 2 12
ponto ambar: 3 15
```

## As duas peças

$$
f(x) = \verde{a}x + \ambar{b}
$$

- **$\verde{a}$, coeficiente angular:** a **inclinação**. Quanto $y$ muda quando $x$ anda 1.
- **$\ambar{b}$, coeficiente linear:** o **ponto de partida**, o valor em $x = 0$.

```figura
titulo: Mexa na inclinação e na partida
plano: -6 6 -6 6
altura: igual
controle: a -3 3 1 0.5
controle: b -5 5 1 1
leitura: y = {a}x + {b}
curva verde: a*x+b
ponto ambar: 0 b
segmento neutro: 0 b 1 b
segmento lilas: 1 b 1 a+b
```

| O $a$ é | A reta |
| --- | --- |
| positivo | sobe |
| negativo | desce |
| zero | fica deitada: função constante |
| grande | fica íngreme |

```conta
Por que o $a$ é o que sobe por passo
f(x + 1) = a(x + 1) + b | ande 1 para a direita
= ax + a + b | abra o parêntese
f(x + 1) - f(x) = a | tire $ax + b$: sobra sempre o $a$, em qualquer lugar da reta
f(5) - f(4) = 21 - 18 = 3 | no táxi, $f(x) = 3x + 6$: o quinto quilômetro custa 3, como o primeiro
```

## Achar a reta por dois pontos

**Uma reta passa por $(1, 5)$ e $(4, 11)$. Qual é a fórmula?**

### 1. A inclinação

Quanto subiu, dividido por quanto andou:

$a = \frac{y_2 - y_1}{x_2 - x_1} = \frac{11 - 5}{4 - 1} = 2$

### 2. A partida

Use um dos pontos em $y = 2x + b$: $5 = 2 \cdot 1 + b$, então $b = 3$.

### 3. Escreva

$y = 2x + 3$

### 4. Confira no outro

$2 \cdot 4 + 3 = 11$. Certo.

```conta
As contas dos passos 1 e 2
a = \frac{11 - 5}{4 - 1} = \frac{6}{3} = 2 | subiu 6 enquanto andou 3
5 = 2 \cdot 1 + b | ponha $x = 1$ e $y = 5$ em $y = 2x + b$
b = 5 - 2 = 3 | isole
```

E de onde sai essa divisão? Do sistema com os dois pontos:

```conta
A inclinação, deduzida
y_2 = ax_2 + b \qquad y_1 = ax_1 + b | os dois pontos estão na reta
y_2 - y_1 = ax_2 - ax_1 | subtraia: o $b$ some
y_2 - y_1 = a(x_2 - x_1) | $a$ em evidência
a = \frac{y_2 - y_1}{x_2 - x_1} | divida
```

Quando você já tem a inclinação e um ponto $(x_0, y_0)$, há um atalho, a **equação ponto-inclinação**:

$$
y - y_0 = a(x - x_0)
$$

Ela é a própria inclinação, $\frac{y - y_0}{x - x_0} = a$, com a fração desfeita. Com $a = 2$ e o ponto $(1, 5)$: $y - 5 = 2(x - 1)$, então $y = 2x - 2 + 5 = 2x + 3$. A mesma reta.

> [!atencao] Mesma ordem em cima e embaixo
>
> Em $\frac{y_2 - y_1}{x_2 - x_1}$, comece pelo **mesmo ponto** nas duas contas. Trocar só uma delas troca o sinal da inclinação.

## Onde ela cruza o chão

A raiz é onde $f(x) = 0$:

$$
ax + b = 0 \quad\Rightarrow\quad x = -\frac{b}{a}
$$

Em $y = 2x + 3$: $2x = -3$, e a raiz é $x = -\frac{3}{2} = -1,5$. Confira: $2 \cdot (-1,5) + 3 = 0$.

## Paralelas e perpendiculares

- **Paralelas** sobem no mesmo ritmo: $a_1 = a_2$, com partidas diferentes.
- **Perpendiculares** se cruzam em ângulo reto: $a_1 \cdot a_2 = -1$.

A perpendicular a $y = 2x + 3$ tem inclinação $-\frac{1}{2}$: **inverta** a fração e **troque** o sinal.

```figura
titulo: Girar 90 graus troca subida por caminhada
plano: -5 5 -4 4
altura: igual
passo: Inclinação 2: anda 1, sobe 2.
curva verde: 2*x
segmento ambar: 0 0 1 0 | 1 @ 0.5 -0.5
segmento ambar: 1 0 1 2 | 2 @ 1.5 1
passo: Gire o triângulo 90 graus: agora anda 2 para a esquerda e sobe 1.
curva neutro: 2*x
curva lilas: -x/2
segmento ambar: 0 0 -2 0 | 2 @ -1 -0.5
segmento ambar: -2 0 -2 1 | 1 @ -2.5 0.6
arco neutro: 0 0 0.7 63.4 153.4
```

```conta
Por que o produto é $-1$
(1, a) | partindo da origem, a reta de inclinação $a$ anda 1 e sobe $a$
(-a, 1) | gire 90 graus: a subida vira caminhada para trás, e a caminhada vira subida
\frac{1}{-a} = -\frac{1}{a} | a inclinação da reta girada
a \cdot \left(-\frac{1}{a}\right) = -1 | multiplique as duas
2 \cdot \left(-\frac{1}{2}\right) = -1 | com a reta do exemplo
```

**Perpendicular a $y = 2x + 3$ passando por $(4, 1)$:** $y - 1 = -\frac{1}{2}(x - 4)$, então $y = -\frac{1}{2}x + 2 + 1 = -\frac{1}{2}x + 3$.

## Linear ou proporcional

Se $b = 0$, sobra $y = ax$: a [proporção direta](/conceitos/regra-de-tres). Dobrou o $x$, dobrou o $y$. Com $b \neq 0$, isso **falha**: 10 km de táxi custam 36, e 20 km custam 66, e não 72.

> [!nao] O nome confunde até livro
>
> Muitos textos brasileiros chamam de **linear** só a que tem $b = 0$ e de **afim** a que tem qualquer $b$. Em outros, “linear” é toda reta. Quando ler a palavra, veja se o $b$ está lá.

## Indo mais fundo: comparar dois planos

**Plano A:** R\$ 40 fixos mais R\$ 2 por gigabyte. **Plano B:** R\$ 10 fixos mais R\$ 5 por gigabyte. Qual é melhor?

As duas retas se cruzam onde os preços empatam:

```conta
Onde empatam
2x + 40 = 5x + 10 | o preço do A igual ao do B
40 - 10 = 5x - 2x | números de um lado, $x$ do outro
30 = 3x \Rightarrow x = 10 | divida por 3
2 \cdot 10 + 40 = 60 \quad 5 \cdot 10 + 10 = 60 | os dois custam 60
x = 4: \; 48 \text{ e } 30 \qquad x = 15: \; 70 \text{ e } 85 | A e B, antes e depois do empate
```

```figura
titulo: O melhor plano depende de quanto você usa
plano: 0 20 0 110
altura: 250
marcas: 5 20
curva verde: 2*x+40 | A @ 18.5 70
curva lilas: 5*x+10 | B @ 17 105
ponto ambar: 10 60 | empate: 10 GB @ 13.8 48
```

Antes de 10 GB, o B está por baixo e é mais barato. Depois, o A. Quem tem o maior valor de partida perde no começo, e quem tem a maior inclinação perde **sempre** no fim.

## Treine

**1.** Ache a reta que passa por $(0, 4)$ e $(2, 0)$.

> [!resposta] Ver a resposta
>
> Inclinação: $a = \frac{0 - 4}{2 - 0} = \frac{-4}{2} = -2$.
>
> O ponto $(0, 4)$ já dá a partida: $b = 4$.
>
> **$y = -2x + 4$**. Prova no outro ponto: $-2 \cdot 2 + 4 = 0$.

**2.** Uma vela de 20 cm queima 2,5 cm por hora. Escreva a altura em função do tempo. Quando acaba?

> [!resposta] Ver a resposta
>
> Começa em 20 e perde 2,5 por hora: $h(t) = 20 - 2,5t$.
>
> Acaba quando $h = 0$: $20 = 2,5t$.
>
> $t = \frac{20}{2,5}$ = **8 horas**.

**3.** Qual reta passa por $(3, 1)$ e é paralela a $y = 4x - 7$?

> [!resposta] Ver a resposta
>
> Paralela: mesma inclinação, $a = 4$.
>
> Ponto-inclinação: $y - 1 = 4(x - 3) = 4x - 12$.
>
> Some 1: **$y = 4x - 11$**. Prova: $4 \cdot 3 - 11 = 1$.
