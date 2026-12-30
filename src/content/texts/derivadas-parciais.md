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

No passo 2, $3y^2$ sumiu: sem $x$, é constante. No passo 3, $x^2 y$ virou $x^2$, como $5y$ vira 5.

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

Em $x^2 + y^2 + z^2 = 9$, $z$ depende de $x$ e $y$. Derive em $x$, com $y$ parado: $2x + 2z\frac{\partial z}{\partial x} = 0$, então $\frac{\partial z}{\partial x} = -\frac{x}{z}$.

> [!nao] Parcial não se simplifica como fração
>
> Na lei dos gases, $PV = T$, vale $\frac{\partial P}{\partial V} \cdot \frac{\partial V}{\partial T} \cdot \frac{\partial T}{\partial P} = \mathbf{-1}$. Se fosse fração, daria 1.

## Indo mais fundo: existir não basta

Em uma variável, ter derivada garante continuidade. Aqui, **não**. A função $\frac{xy}{x^2 + y^2}$, com valor 0 na origem, é zero em cima dos dois eixos. Então as duas parciais existem na origem e valem 0. Mas ela nem **contínua** é ali: pela diagonal, vale sempre $\frac{1}{2}$.

O motivo é simples: as parciais só olham para **duas direções**, leste e norte. Pode haver um precipício a nordeste, e elas não veem. Para dizer que a superfície é lisa de verdade, exige-se mais: que exista um [plano tangente](/conceitos/plano-tangente). Há um critério prático: se as parciais existem **e são contínuas** em volta do ponto, está tudo bem. Nas funções do dia a dia, isso quase sempre acontece.

## Treine

**1.** As parciais de $f(x, y) = 4x^3 - 2xy + y^2$.

> [!resposta] Ver a resposta
>
> $f_x = 12x^2 - 2y$ e $f_y = -2x + 2y$.

**2.** $\frac{\partial}{\partial y}$ de $x\cos(xy)$.

> [!resposta] Ver a resposta
>
> $-x^2\operatorname{sen}(xy)$.

**3.** $f(x, y, z) = xy^2 z^3$. Quanto é $f_z(1, 2, 1)$?

> [!resposta] Ver a resposta
>
> $3xy^2z^2 = 12$.
