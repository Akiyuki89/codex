> [!definicao]
>
> A **derivada parcial** em relação a $x$ mede quanto $f$ muda quando **só $x$** varia. As outras variáveis ficam paradas, como se fossem números:

$$
\frac{\partial f}{\partial x} = \lim_{h \to 0} \frac{f(x + h, y) - f(x, y)}{h}
$$

> [!analogia] Os dois botões do chuveiro
>
> A temperatura da água depende de dois registros: o quente e o frio. Para saber o que **um** deles faz, gire só ele e deixe o outro **parado**. Se girar os dois juntos, não dá para saber quem causou o quê. A derivada parcial é girar um registro de cada vez.

```figura
titulo: Ande só na direção x e meça a subida
plano: -3.4 3.4 -2 3.4
altura: igual
eixos: nenhum
controle: x -1.6 1.6 -0.8 0.2
controle: y -1.6 1.6 0.4 0.2
leitura: ∂f/∂x = {-0.7*x}   ∂f/∂y = {-0.3*y}
superficie neutro: 2.2-0.35*x^2-0.15*y^2 -2 2 -2 2
curva3 verde: t y 2.2-0.35*t^2-0.15*y^2 -2 2
curva3 lilas: x t 2.2-0.35*x^2-0.15*t^2 -2 2
segmento3 ambar: x-0.8 y 2.2-0.35*x^2-0.15*y^2+0.56*x x+0.8 y 2.2-0.35*x^2-0.15*y^2-0.56*x
ponto3 ambar: x y 2.2-0.35*x^2-0.15*y^2
```

A linha verde é o corte com $y$ parado. A inclinação dela, em âmbar, é $\frac{\partial f}{\partial x}$.

## Como calcular

**$f(x, y) = x^2 y + 3y^2$.**

### 1. Em x: congele y

$y$ é um número, como 5

### 2. Derive

$\frac{\partial f}{\partial x} = 2xy$

### 3. Em y: congele x

$x^2$ é um número

### 4. Derive

$\frac{\partial f}{\partial y} = x^2 + 6y$

Cada passo, aberto:

```conta
A parcial em $x$, com o $y$ parado
f = \verde{x^2} \cdot y + 3y^2 | só o pedaço em verde depende de $x$
\frac{\partial}{\partial x}(\verde{x^2} \cdot y) = \verde{2x} \cdot y | o $y$ multiplica, como um número: fica onde está
\frac{\partial}{\partial x}(3y^2) = 0 | não tem $x$: é uma constante, e a derivada é zero
\frac{\partial f}{\partial x} = 2xy | some os dois pedaços
```

```conta
A parcial em $y$, com o $x$ parado
f = x^2 \cdot \lilas{y} + 3\lilas{y^2} | agora os dois pedaços dependem de $y$
\frac{\partial}{\partial y}(x^2 \cdot \lilas{y}) = x^2 \cdot \lilas{1} | $x^2$ é um número; $5y$ viraria 5
\frac{\partial}{\partial y}(3\lilas{y^2}) = 3 \cdot \lilas{2y} = 6y | regra da potência
\frac{\partial f}{\partial y} = x^2 + 6y | some os dois pedaços
```

## A mesma conta pela definição

A regra veio do limite. Vamos conferir, uma vez, com $f(x, y) = x^2 y + 3y^2$:

```conta
Empurrar só o $x$, de $x$ para $x + h$
f(x + h, y) = (x + h)^2 y + 3y^2 | troque $x$ por $x + h$; o $y$ não muda
= x^2 y + 2xhy + h^2 y + 3y^2 | abra o quadrado e multiplique por $y$
f(x + h, y) - f(x, y) = 2xhy + h^2 y | $x^2 y$ e $3y^2$ cancelam com os de $f(x, y)$
\frac{f(x + h, y) - f(x, y)}{h} = 2xy + hy | divida por $h$: um $h$ some em cada pedaço
h \to 0 \Rightarrow \frac{\partial f}{\partial x} = 2xy | o $hy$ vai a zero
```

Com números, em $(3, 2)$: $f(3, 2) = 18 + 12 = 30$ e $f(3,01;\ 2) = 9,0601 \cdot 2 + 12 = 30,1202$. Subiu $0,1202$ para um passo de $0,01$: inclinação $12,02$. A fórmula dá $2 \cdot 3 \cdot 2 = 12$.

> [!sim] Troque mentalmente por um número
>
> Na dúvida, pense “e se $y$ fosse 7?”. $x^2 \cdot 7$ deriva para $2x \cdot 7$. Então $x^2 y$ deriva para $2xy$.

## As regras são as mesmas

| $f$ | $\frac{\partial f}{\partial x}$ | $\frac{\partial f}{\partial y}$ |
| --- | --- | --- |
| $x^3 y^2$ | $3x^2 y^2$ | $2x^3 y$ |
| $e^{xy}$ | $y e^{xy}$ | $x e^{xy}$ |
| $\operatorname{sen}(xy)$ | $y\cos(xy)$ | $x\cos(xy)$ |
| $\frac{x}{y}$ | $\frac{1}{y}$ | $-\frac{x}{y^2}$ |
| $\ln(x^2 + y)$ | $\frac{2x}{x^2 + y}$ | $\frac{1}{x^2 + y}$ |

Duas linhas da tabela, com a conta:

```conta
As parciais de $\frac{x}{y}$
\frac{x}{y} = \verde{x} \cdot \frac{1}{y} | em $x$: o $\frac{1}{y}$ é um número que multiplica
\frac{\partial}{\partial x}\left(\frac{x}{y}\right) = \verde{1} \cdot \frac{1}{y} = \frac{1}{y} | a derivada de $x$ é 1
\frac{x}{y} = x \cdot \lilas{y^{-1}} | em $y$: escreva como potência, e o $x$ vira o número
\frac{\partial}{\partial y}\left(\frac{x}{y}\right) = x \cdot \lilas{(-1)y^{-2}} = -\frac{x}{y^2} | o expoente desce e perde 1
```

```conta
As parciais de $e^{xy}$
\frac{\partial}{\partial x} e^{\ambar{xy}} = e^{\ambar{xy}} \cdot \frac{\partial}{\partial x}(\ambar{xy}) | cadeia: a exponencial se repete, vezes a derivada de dentro
= e^{xy} \cdot y | com $y$ parado, $xy$ deriva para $y$
\frac{\partial}{\partial y} e^{\ambar{xy}} = e^{xy} \cdot x | com $x$ parado, $xy$ deriva para $x$
```

> [!nao] Esquecer a cadeia
>
> Em $e^{xy}$, a derivada de dentro em $x$ é $y$, e não 1. A [cadeia](/conceitos/regra-da-cadeia) continua obrigatória.

## Ler o resultado

Uma loja vende $V(p, a)$ unidades, com preço $p$ e gasto em anúncios $a$. Se $\frac{\partial V}{\partial p} = -20$ e $\frac{\partial V}{\partial a} = 0,5$ no ponto atual:

- subir **1 real** no preço, com o mesmo anúncio, tira **20** vendas;
- gastar **1 real** a mais em anúncios, com o mesmo preço, traz **meia** venda.

Em economia, a expressão “tudo o mais constante” quer dizer **derivada parcial**.

## Notações

$$
\frac{\partial f}{\partial x} \qquad f_x \qquad \partial_x f
$$

São a mesma coisa. O $\partial$, lido “del” ou “derrond”, avisa: *há outras variáveis, e elas ficaram paradas*. O $d$ comum se usa quando só há uma.

## Implícita também

Em $x^2 + y^2 + z^2 = 9$, o $z$ está preso na equação, mas depende de $x$ e de $y$.

```conta
Achar $\frac{\partial z}{\partial x}$ sem isolar o $z$
2x + 0 + 2z \cdot \frac{\partial z}{\partial x} = 0 | derive em $x$: $y^2$ e 9 dão zero; em $z^2$ entra a cadeia
2z \cdot \frac{\partial z}{\partial x} = -2x | passe o $2x$ para o outro lado
\frac{\partial z}{\partial x} = -\frac{2x}{2z} = -\frac{x}{z} | divida por $2z$; o 2 cancela
(1, 2, 2): \; \frac{\partial z}{\partial x} = -\frac{1}{2} | neste ponto da esfera: $1 + 4 + 4 = 9$
```

Prova, com o $z$ isolado: $z = \sqrt{9 - x^2 - y^2}$. Em $y = 2$, $z(1) = 2$ e $z(1,01) = \sqrt{3,9799} = 1,99497$. Caiu $0,00503$ em um passo de $0,01$: perto de $-\frac{1}{2}$.

> [!nao] Parcial não se simplifica como fração
>
> Na lei dos gases, $PV = T$, vale $\frac{\partial P}{\partial V} \cdot \frac{\partial V}{\partial T} \cdot \frac{\partial T}{\partial P} = \mathbf{-1}$. Se fosse fração, daria 1.

```conta
De onde vem esse $-1$
P = \frac{T}{V} \Rightarrow \frac{\partial P}{\partial V} = -\frac{T}{V^2} | isole $P$ e derive com $T$ parado
V = \frac{T}{P} \Rightarrow \frac{\partial V}{\partial T} = \frac{1}{P} | isole $V$ e derive com $P$ parado
T = PV \Rightarrow \frac{\partial T}{\partial P} = V | agora com $V$ parado
-\frac{T}{V^2} \cdot \frac{1}{P} \cdot V = -\frac{T}{PV} | multiplique os três; um $V$ cancela
= -\frac{T}{T} = -1 | $PV$ é o próprio $T$
```

## Indo mais fundo: existir não basta

Em uma variável, ter derivada garante continuidade. Aqui, **não**. A função $\frac{xy}{x^2 + y^2}$, com valor 0 na origem, é zero em cima dos dois eixos. Então as duas parciais existem na origem e valem 0. Mas ela nem **contínua** é ali: pela diagonal, vale sempre $\frac{1}{2}$.

O motivo é simples: as parciais só olham para **duas direções**, leste e norte. Pode haver um precipício a nordeste, e elas não veem. Para dizer que a superfície é lisa de verdade, exige-se mais: que exista um [plano tangente](/conceitos/plano-tangente). Há um critério prático: se as parciais existem **e são contínuas** em volta do ponto, está tudo bem. Nas funções do dia a dia, isso quase sempre acontece.

## Treine

**1.** As parciais de $f(x, y) = 4x^3 - 2xy + y^2$.

> [!resposta] Ver a resposta
>
> Em $x$, com $y$ parado: $4x^3 \to 12x^2$, $-2xy \to -2y$ e $y^2 \to 0$.
>
> **$f_x = 12x^2 - 2y$**.
>
> Em $y$, com $x$ parado: $4x^3 \to 0$, $-2xy \to -2x$ e $y^2 \to 2y$.
>
> **$f_y = -2x + 2y$**.

**2.** $\frac{\partial}{\partial y}$ de $x\cos(xy)$.

> [!resposta] Ver a resposta
>
> O $x$ da frente é um número e espera. A derivada do cosseno é **menos** seno, e a de dentro, $xy$ em $y$, é $x$.
>
> $$
> x \cdot (-\operatorname{sen}(xy)) \cdot x
> $$
>
> Junte os dois $x$: **$-x^2\operatorname{sen}(xy)$**.

**3.** $f(x, y, z) = xy^2 z^3$. Quanto é $f_z(1, 2, 1)$?

> [!resposta] Ver a resposta
>
> Só o $z^3$ muda: $f_z = xy^2 \cdot 3z^2 = 3xy^2z^2$.
>
> Em $(1, 2, 1)$: $3 \cdot 1 \cdot 4 \cdot 1$ = **12**.
