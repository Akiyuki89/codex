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

Iguais. Se não dessem, haveria erro: serve de **conferência**.

## Escolha a ordem mais fácil

**$f_{xy}$ de $f(x, y) = xy + \frac{e^{x^2}}{\ln x + \operatorname{arctg} x}$.** Derivar o segundo pedaço em $x$ é um pesadelo. Mas ele não tem $y$. Comece por $y$: $f_y = x$. Depois em $x$: **1**.

## Terceira ordem e além

Também não importa a ordem: $f_{xxy} = f_{xyx} = f_{yxx}$. Só conta **quantas vezes** cada letra aparece.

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
> $f_{xx} = 2y^3$, $f_{yy} = 6x^2 y$, $f_{xy} = f_{yx} = 6xy^2$.

**2.** Existe $f$ com $f_x = 3x^2 y$ e $f_y = x^3 + 2y$?

> [!resposta] Ver a resposta
>
> As mistas são $3x^2$ e $3x^2$: sim. É $x^3 y + y^2$.

**3.** $f_{xyy}$ de $x\operatorname{sen} y$.

> [!resposta] Ver a resposta
>
> $-\operatorname{sen} y$.
