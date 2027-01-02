> [!definicao]
>
> Derivando as parciais outra vez, surgem quatro **derivadas de segunda ordem**. O **teorema de Schwarz**, também chamado de Clairaut, diz que as duas mistas são **iguais**, se forem contínuas:

$$
\frac{\partial^2 f}{\partial y\, \partial x} = \frac{\partial^2 f}{\partial x\, \partial y}
$$

> [!analogia] Meia e sapato, ou chapéu e luva
>
> Com meia e sapato, a ordem importa. Com chapéu e luva, tanto faz: a pessoa termina vestida do mesmo jeito. Derivar em $x$ e em $y$ é chapéu e luva. Não é **óbvio** que seja, e por isso ganhou um teorema.

```figura
titulo: f_xy: a inclinação em x muda quando se anda em y
plano: -3.4 3.4 -2.2 3.8
altura: igual
eixos: nenhum
controle: y -1.8 1.8 -1.8 0.3
leitura: em y = {y}, a inclinação na direção x é {0.5*y}
superficie neutro: 0.6+0.5*x*y -2 2 -2 2
curva3 verde: t y 0.6+0.5*t*y -2 2
```

A superfície é uma folha torcida. Deslize o $y$: a linha verde gira de descida para subida. Essa **torção** é a derivada mista.

## As quatro

| Símbolo | Lê-se | Mede |
| --- | --- | --- |
| $f_{xx}$ | $x$ duas vezes | curvatura no corte em $x$ |
| $f_{yy}$ | $y$ duas vezes | curvatura no corte em $y$ |
| $f_{xy}$ | primeiro $x$, depois $y$ | torção |
| $f_{yx}$ | primeiro $y$, depois $x$ | a mesma torção |

> [!atencao] As duas notações se leem ao contrário
>
> $f_{xy}$ é da esquerda para a direita: $x$ primeiro. $\frac{\partial^2 f}{\partial y\, \partial x}$ é da direita para a esquerda: $x$ primeiro também. Graças a Schwarz, confundir não muda a resposta.

## Usar

**$f(x, y) = x^3 y^2 + e^{xy}$.**

### 1. Primeiras

$f_x = 3x^2 y^2 + y e^{xy}$, $f_y = 2x^3 y + x e^{xy}$

### 2. Puras

$f_{xx} = 6xy^2 + y^2 e^{xy}$, $f_{yy} = 2x^3 + x^2 e^{xy}$

### 3. Mista, por x

$f_{xy} = 6x^2 y + e^{xy} + xy e^{xy}$

### 4. Mista, por y

$f_{yx} = 6x^2 y + e^{xy} + xy e^{xy}$

As duas mistas são o passo delicado, porque $y e^{xy}$ é um **produto**. Abra a conta:

```conta
A mista por um lado: derive $f_x$ em $y$
f_x = 3x^2 \lilas{y^2} + \lilas{y}\, e^{x\lilas{y}} | o que já temos; agora o $x$ fica parado
3x^2 \lilas{y^2} \to 3x^2 \cdot 2y = 6x^2 y | regra da potência em $y$
\lilas{y}\, e^{x\lilas{y}} \to 1 \cdot e^{xy} + y \cdot x e^{xy} | regra do produto; a derivada de $e^{xy}$ em $y$ é $x e^{xy}$
f_{xy} = 6x^2 y + e^{xy} + xy e^{xy} | some os pedaços
```

```conta
A mista pelo outro lado: derive $f_y$ em $x$
f_y = 2\verde{x^3} y + \verde{x}\, e^{\verde{x}y} | agora o $y$ fica parado
2\verde{x^3} y \to 2 \cdot 3x^2 \cdot y = 6x^2 y | regra da potência em $x$
\verde{x}\, e^{\verde{x}y} \to 1 \cdot e^{xy} + x \cdot y e^{xy} | regra do produto outra vez
f_{yx} = 6x^2 y + e^{xy} + xy e^{xy} | chegou ao mesmo lugar
```

Iguais. Se não dessem, haveria erro: serve de **conferência**. Em $(1, 0)$, por exemplo, as duas valem $0 + 1 + 0 = 1$.

## Por que a ordem não importa

Olhe quatro pontos: os cantos de um retângulo pequeno, de lados $h$ e $k$. Some as alturas de dois cantos opostos e desconte as dos outros dois.

```conta
Um número só, lido de dois jeitos
D = f(x{+}h, y{+}k) - f(x{+}h, y) - f(x, y{+}k) + f(x, y) | os quatro cantos, com sinais alternados
= [f(x{+}h, y{+}k) - f(x, y{+}k)] - [f(x{+}h, y) - f(x, y)] | agrupe: subida em $x$ na borda de cima menos a da borda de baixo
\frac{D}{hk} \to \frac{\partial}{\partial y}\left(\frac{\partial f}{\partial x}\right) | dividido por $h$ e depois por $k$: primeiro $x$, depois $y$
= [f(x{+}h, y{+}k) - f(x{+}h, y)] - [f(x, y{+}k) - f(x, y)] | os mesmos quatro, agrupados pelo outro lado
\frac{D}{hk} \to \frac{\partial}{\partial x}\left(\frac{\partial f}{\partial y}\right) | agora primeiro $y$, depois $x$
f_{xy} = f_{yx} | o número $D$ é o mesmo; a continuidade garante que os dois limites se encontram
```

Com $f = x^2 y^2$, no ponto $(1, 1)$ e passos de $0,1$: $D = 1,4641 - 1,21 - 1,21 + 1 = 0,0441$. Dividido por $0,01$, dá $4,41$. As mistas valem $4xy = 4$, e com passos menores a conta chega lá.

## Escolha a ordem mais fácil

**$f_{xy}$ de $f(x, y) = xy + \frac{e^{x^2}}{\ln x + \operatorname{arctg} x}$.** Derivar o segundo pedaço em $x$ é um pesadelo. Mas ele não tem $y$.

```conta
Começar pelo lado curto
f_y = x + 0 | em $y$: $xy$ vira $x$, e o pedaço feio, sem $y$, vira **zero**
f_{yx} = 1 | agora derive $x$ em $x$
f_{xy} = f_{yx} = 1 | por Schwarz, a outra ordem daria o mesmo, com uma página de conta
```

## Terceira ordem e além

Também não importa a ordem: $f_{xxy} = f_{xyx} = f_{yxx}$. Só conta **quantas vezes** cada letra aparece.

```conta
Conferir com $f = x^3 y^2$
f_x = 3x^2 y^2 \to f_{xx} = 6x y^2 \to f_{xxy} = 12xy | $x$, $x$, $y$
f_x = 3x^2 y^2 \to f_{xy} = 6x^2 y \to f_{xyx} = 12xy | $x$, $y$, $x$
f_y = 2x^3 y \to f_{yx} = 6x^2 y \to f_{yxx} = 12xy | $y$, $x$, $x$: três caminhos, uma resposta
```

## A hessiana

As quatro, arrumadas em uma tabela 2 por 2, formam a **matriz hessiana**:

$$
H = \begin{pmatrix} f_{xx} & f_{xy} \\ f_{yx} & f_{yy} \end{pmatrix}
$$

Por Schwarz, ela é **simétrica**. Ela faz o papel da segunda derivada e decide se um ponto é topo, vale ou sela, no [teste da hessiana](/conceitos/teste-da-hessiana).

> [!nao] Misturar a mista com o produto
>
> $f_{xy}$ não é $f_x \cdot f_y$. É derivar o resultado **de novo**.

## Indo mais fundo: quando falha, e o que isso denuncia

Existe uma função em que as mistas são diferentes, a de **Peano**: $f(x, y) = xy\frac{x^2 - y^2}{x^2 + y^2}$, com valor 0 na origem. Ali, $f_{xy} = -1$ e $f_{yx} = 1$. As mistas existem, mas não são contínuas, e a condição do teorema faz falta.

O teorema também serve de **detector**. Alguém lhe dá $P = 2xy$ e $Q = 3x$ e afirma que são as parciais de uma função. Se fossem, $\frac{\partial P}{\partial y}$ seria igual a $\frac{\partial Q}{\partial x}$. Mas $2x \neq 3$. A função **não existe**. Com uma conta de uma linha, descobre-se se um [campo é conservativo](/conceitos/campos-conservativos) ou se uma [equação é exata](/conceitos/equacoes-exatas).

Na termodinâmica, a mesma igualdade troca medidas dificílimas por medidas fáceis. As **relações de Maxwell**, que permitem descobrir como a entropia muda medindo só pressão e temperatura, são o teorema de Schwarz, aplicado quatro vezes.

## Treine

**1.** As quatro segundas derivadas de $x^2 y^3$.

> [!resposta] Ver a resposta
>
> Primeiras: $f_x = 2xy^3$ e $f_y = 3x^2y^2$.
>
> De $f_x$: em $x$, **$f_{xx} = 2y^3$**; em $y$, **$f_{xy} = 2x \cdot 3y^2 = 6xy^2$**.
>
> De $f_y$: em $y$, **$f_{yy} = 3x^2 \cdot 2y = 6x^2y$**; em $x$, **$f_{yx} = 6xy^2$**.
>
> As mistas bateram.

**2.** Existe $f$ com $f_x = 3x^2 y$ e $f_y = x^3 + 2y$?

> [!resposta] Ver a resposta
>
> Derive a primeira em $y$: $3x^2$. Derive a segunda em $x$: $3x^2$. Iguais: **existe**.
>
> Integre $3x^2y$ em $x$: $f = x^3y + g(y)$.
>
> A derivada disso em $y$ é $x^3 + g'(y)$, que tem de ser $x^3 + 2y$. Então $g'(y) = 2y$ e $g(y) = y^2$.
>
> **$f = x^3y + y^2 + C$**.

**3.** $f_{xyy}$ de $x\operatorname{sen} y$.

> [!resposta] Ver a resposta
>
> Em $x$: $f_x = \operatorname{sen} y$.
>
> Em $y$: $f_{xy} = \cos y$.
>
> Em $y$ de novo: $f_{xyy}$ = **$-\operatorname{sen} y$**.
