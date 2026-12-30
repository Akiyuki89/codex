> [!definicao]
>
> Um campo é **conservativo** se ele é o [gradiente](/conceitos/gradiente-de-uma-funcao) de alguma função $f$, a **função potencial**:

$$
\vec{F} = \nabla f \qquad\qquad P = f_x, \quad Q = f_y
$$

> [!analogia] A escada impossível de Escher
>
> Na gravura famosa, monges sobem degraus sem parar e voltam ao ponto de partida. No mundo real, não dá: se você só subiu, está mais alto. A gravidade é conservativa: existe uma **altura** em cada ponto, e quem volta ao início volta à mesma altura, com saldo zero. Em um campo **não** conservativo, a escada de Escher existe: dá para girar e sair ganhando em cada volta.

```figura
titulo: Dar uma volta: saldo zero ou não?
plano: -2.8 2.8 -2.3 2.3
altura: igual
passo: Puxa sempre para o centro: metade da volta ajuda, metade atrapalha. Saldo zero.
campo verde: -x -y 0.7
circulo ambar: 0.7 0.3 1.2
passo: Gira: a volta inteira a favor da corrente. Saldo positivo.
campo lilas: -y x 0.7
circulo ambar: 0 0 1.4
```

## Quatro frases que dizem o mesmo

Em uma região sem furos:

- $\vec{F} = \nabla f$ para alguma $f$;
- o trabalho entre dois pontos **não depende do caminho**;
- em toda curva fechada, $\oint \vec{F} \cdot d\vec{r} = 0$;
- $Q_x = P_y$.

Provou uma, ganhou as outras três.

## O teste rápido

$$
\frac{\partial Q}{\partial x} = \frac{\partial P}{\partial y}
$$

Por quê? Se $P = f_x$ e $Q = f_y$, então $P_y = f_{xy}$ e $Q_x = f_{yx}$. Pelo [teorema de Schwarz](/conceitos/derivadas-parciais-de-segunda-ordem), são iguais.

| Campo | $P_y$ | $Q_x$ | Conservativo? |
| --- | --- | --- | --- |
| $(2xy,\, x^2 + 1)$ | $2x$ | $2x$ | sim |
| $(y,\, 2x)$ | $1$ | $2$ | não |
| $(-y,\, x)$ | $-1$ | $1$ | não |

Em três dimensões, são três igualdades. Juntas, dizem que o [rotacional](/conceitos/rotacional) é zero.

## Achar a função potencial

**$\vec{F} = (2xy,\, x^2 + 1)$.**

### 1. Integre P em x

$f = x^2 y + g(y)$

### 2. Derive em y

$f_y = x^2 + g'(y)$

### 3. Compare com Q

$x^2 + g'(y) = x^2 + 1$, logo $g' = 1$

### 4. Feche

$g = y$: $f = x^2 y + y + C$

**Confira:** $f_x = 2xy$ e $f_y = x^2 + 1$. Certo.

> [!nao] Pôr + C no lugar de g(y)
>
> Ao integrar em $x$, a “constante” pode ser qualquer coisa que **não tenha $x$**: uma função de $y$. Escrever só $C$ perde esse pedaço.

> [!sim] Se o teste falhou, nem comece
>
> Tente achar $f$ para $(y, 2x)$: $f = xy + g(y)$, $f_y = x + g'(y) = 2x$, e $g'$ teria de conter $x$. Não fecha. O teste avisa em dez segundos.

## Por que o nome

Na física, $-f$ é a **energia potencial**. Se só agem forças conservativas, a energia de movimento mais a potencial **se conserva**. Gravidade e mola são assim. Atrito, não: ele sempre freia, e uma volta completa custa energia.

```figura
titulo: O potencial é um terreno, e o campo aponta morro acima
plano: -2.8 2.8 -2.2 2.2
altura: igual
nivel lilas: x^2*y+y -4 -2 -1 0 1 2 4
campo verde: 2*x*y x^2+1 0.7
```

As setas cruzam as curvas de nível em **ângulo reto**, sempre.

## Indo mais fundo: o furo que engana o teste

Veja este campo, um redemoinho que enfraquece longe do centro:

$$
\vec{F} = \left(\frac{-y}{x^2 + y^2},\; \frac{x}{x^2 + y^2}\right)
$$

Faça o teste: $Q_x = P_y$, em **todo** ponto onde o campo existe. Passou. Mas dê uma volta no círculo de raio 1: o trabalho é $2\pi$, e não zero. **Não é** conservativo.

O culpado é a origem, em que o campo não existe. Há um **furo** na região. Localmente, a função potencial existe: é o **ângulo** $\theta$. Só que, ao dar a volta, o ângulo volta $2\pi$ maior. É a escada de Escher, de verdade. Curvas que **não** abraçam o furo dão zero. As que abraçam dão $2\pi$ por volta.

Ou seja: calculando uma integral, sem olhar para o centro, você descobre se há um buraco lá dentro e quantas voltas deu nele. Contar furos com integrais virou um ramo da matemática, a **topologia**, e é usado hoje para achar buracos na cobertura de redes de sensores.

## Treine

**1.** $(3x^2,\, 2y)$ é conservativo? Qual o potencial?

> [!resposta] Ver a resposta
>
> Sim: $0 = 0$. $f = x^3 + y^2 + C$.

**2.** E $(x^2 y,\, x)$?

> [!resposta] Ver a resposta
>
> $P_y = x^2$ e $Q_x = 1$. Não.

**3.** Ache $a$ para que $(axy,\, x^2)$ seja conservativo.

> [!resposta] Ver a resposta
>
> $ax = 2x$: $a = 2$.
