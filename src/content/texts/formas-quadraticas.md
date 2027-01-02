> [!definicao]
>
> Uma **forma quadrática** é uma expressão em que todo termo tem grau 2:

$$
q(x, y) = ax^2 + bxy + cy^2
$$

$$
= \begin{pmatrix} x & y \end{pmatrix}\begin{pmatrix} a & \frac{b}{2} \\ \frac{b}{2} & c \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix}
$$

Em geral, $q(\vec{x}) = \vec{x}^{\,T}A\vec{x}$, com $A$ [simétrica](/conceitos/teorema-espectral).

> [!analogia] A bolinha na superfície
>
> Ponha uma bolinha na origem. Em uma **tigela**, ela fica. Em um **morro**, rola para qualquer lado. Em uma **sela** de cavalo, fica quieta de um lado e cai do outro. A forma quadrática é o desenho do terreno em volta desse ponto, e a pergunta é sempre: para onde a bolinha vai?

```figura
titulo: Tigela, morro ou sela
plano: -3.8 3.8 -3.4 3.8
altura: igual
eixos: nenhum
vista: 35 25
controle: p -1 1 1 0.1
controle: r -1 1 0.6 0.1
leitura: autovalores {p} e {r}
superficie3 verde: u v 0.45*(p*u^2+r*v^2) -2 2 -2 2
```

## Da expressão para a matriz

```conta
Por que $b$ se divide em duas metades
A\vec{x} = \begin{pmatrix} ax + \frac{b}{2}y \\ \frac{b}{2}x + cy \end{pmatrix} | matriz vezes coluna: cada linha multiplica $(x, y)$ e soma
\vec{x}^{\,T}A\vec{x} = x\left(ax + \tfrac{b}{2}y\right) + y\left(\tfrac{b}{2}x + cy\right) | a linha $(x\; y)$ multiplica essa coluna
= ax^2 + \lilas{\tfrac{b}{2}xy} + \lilas{\tfrac{b}{2}yx} + cy^2 | distribua: o cruzado aparece **duas vezes**
= ax^2 + \lilas{bxy} + cy^2 | $yx$ é igual a $xy$: metade mais metade dá $b$ inteiro
```

Agora ao contrário, da expressão para a matriz, com números.

**$q = 3x^2 + 4xy + 6y^2$.**

### 1. Quadrados na diagonal

$3$ e $6$

### 2. Metade do cruzado de cada lado

$4xy$: $2$ e $2$

### 3. A matriz

$\begin{pmatrix} 3 & 2 \\ 2 & 6 \end{pmatrix}$

### 4. Confira em (1, 1)

$3 + 4 + 6 = 13$, e a soma das casas também é 13 ✓

> [!nao] Esquecer de dividir por 2
>
> Pôr $4$ nas duas casas daria $8xy$. O produto cruzado aparece **duas vezes** na conta, $xy$ e $yx$.

Com três letras é igual: em $x^2 + 5z^2 - 6xz + 2yz$, o par $xz$ põe $-3$ em duas casas, e o par $yz$ põe $1$.

```conta
A matriz de $x^2 + 5z^2 - 6xz + 2yz$
\text{diagonal: } 1,\; 0,\; 5 | os coeficientes de $x^2$, $y^2$ e $z^2$; não há $y^2$, então vai zero
xz:\; -6 \div 2 = -3 | vai na linha 1, coluna 3, e na linha 3, coluna 1
yz:\; 2 \div 2 = 1 | vai na linha 2, coluna 3, e na linha 3, coluna 2
xy:\; 0 | não há termo $xy$
A = \begin{pmatrix} 1 & 0 & -3 \\ 0 & 0 & 1 \\ -3 & 1 & 5 \end{pmatrix} | cada metade em uma casa, uma de cada lado da diagonal
```

## Eixos escondidos

Pelo teorema espectral, $A = QDQ^T$. Chame $\vec{y} = Q^T\vec{x}$, as coordenadas nos eixos próprios. O produto cruzado **some**:

```conta
O produto cruzado some
q = \vec{x}^{\,T}A\vec{x} = \vec{x}^{\,T}QDQ^T\vec{x} | troque $A$ por $QDQ^T$
= (Q^T\vec{x})^T D\,(Q^T\vec{x}) | $\vec{x}^{\,T}Q$ é a transposta de $Q^T\vec{x}$
= \vec{y}^{\,T}D\,\vec{y} | chame $Q^T\vec{x}$ de $\vec{y}$
= \lambda_1y_1^2 + \lambda_2y_2^2 | $D$ é diagonal: fora dela só há zeros, e nada se cruza
```

```conta
Os eixos de $3x^2 + 4xy + 6y^2$
(3 - \lambda)(6 - \lambda) - 2 \cdot 2 = 0 | autovalores: $\det(A - \lambda I) = 0$
\lambda^2 - 9\lambda + 14 = 0 | $18 - 4 = 14$, e os termos do meio somam $-9\lambda$
\lambda = 7 \text{ ou } \lambda = 2 | $7 + 2 = 9$ e $7 \cdot 2 = 14$
\lambda = 7:\; -4x + 2y = 0 \Rightarrow (1, 2) | primeira linha de $(A - 7I)\vec{v} = \vec{0}$
\lambda = 2:\; x + 2y = 0 \Rightarrow (2, -1) | primeira linha de $(A - 2I)\vec{v} = \vec{0}$
y_1 = \frac{x + 2y}{\sqrt{5}}, \quad y_2 = \frac{2x - y}{\sqrt{5}} | os dois vetores têm tamanho $\sqrt{5}$: divida por ele
q = 7y_1^2 + 2y_2^2 | cada autovalor multiplica o seu quadrado
```

```conta
Conferindo: abra os quadrados
7y_1^2 = \frac{7x^2 + 28xy + 28y^2}{5} | $(x + 2y)^2 = x^2 + 4xy + 4y^2$, vezes 7
2y_2^2 = \frac{8x^2 - 8xy + 2y^2}{5} | $(2x - y)^2 = 4x^2 - 4xy + y^2$, vezes 2
7y_1^2 + 2y_2^2 = \frac{15x^2 + 20xy + 30y^2}{5} | some termo a termo
= 3x^2 + 4xy + 6y^2 | divida por 5: voltou a expressão do começo
```

Olhando do ângulo certo, é $7y_1^2 + 2y_2^2$. Uma tigela, mais íngreme de um lado.

## Os formatos

| Autovalores | Nome | Desenho |
| --- | --- | --- |
| todos $> 0$ | [positiva definida](/conceitos/matrizes-positivas-definidas) | tigela |
| todos $< 0$ | negativa definida | morro |
| dos dois sinais | indefinida | sela |
| $\geq 0$, com zero | semidefinida | calha |

> [!nao] Coeficientes positivos enganam
>
> $x^2 + 4xy + y^2$ só tem sinais de mais, e é uma **sela**: em $(1, -1)$ vale $1 - 4 + 1 = -2$. Autovalores: 3 e $-1$.

## Completar quadrados também serve

```conta
Completar o quadrado em $x^2 + 4xy + 7y^2$
x^2 + 4xy = x^2 + 2 \cdot x \cdot (2y) | procure o formato $a^2 + 2ab$, com $a = x$ e $b = 2y$
(x + 2y)^2 = x^2 + 4xy + 4y^2 | o quadrado completo tem um $4y^2$ a mais
x^2 + 4xy = (x + 2y)^2 - 4y^2 | tire o que sobrou
q = (x + 2y)^2 - 4y^2 + 7y^2 | ponha no lugar e traga o $7y^2$
q = (x + 2y)^2 + 3y^2 | dois quadrados com sinal de **mais**: positiva
```

Com $x^2 + 4xy + y^2$, a última conta é $-4y^2 + y^2 = -3y^2$. Fica $(x + 2y)^2 - 3y^2$: um sinal de cada, **sela**.

O número de positivos e negativos é sempre o mesmo, não importa **como** você complete os quadrados. É a lei da inércia de Sylvester.

## Onde aparece

- **[Hessiana](/conceitos/teste-da-hessiana):** perto de um ponto crítico, toda função parece uma forma quadrática. Tigela é mínimo.
- **Energia:** $\frac{1}{2}mv^2$, e $\frac{1}{2}kx^2$ da mola.
- **Risco:** em finanças, o risco de uma carteira é $\vec{w}^{\,T}\Sigma\vec{w}$.
- **[Cônicas](/conceitos/conicas-com-autovalores):** $q = 1$ é uma elipse ou uma hipérbole.

## Treine

**1.** Matriz de $x^2 - 6xy + 2y^2$.

> [!resposta] Ver a resposta
>
> Diagonal: $1$ e $2$. O cruzado, $-6 \div 2 = -3$, vai nas duas casas.
>
> $$
> \begin{pmatrix} 1 & -3 \\ -3 & 2 \end{pmatrix}
> $$

**2.** Expressão de $\begin{pmatrix} 5 & 1 \\ 1 & -2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Os quadrados saem da diagonal: $5x^2$ e $-2y^2$.
>
> O cruzado soma as duas casas: $1 + 1 = 2$.
>
> Resultado: **$5x^2 + 2xy - 2y^2$**.

**3.** $2xy$: que formato?

> [!resposta] Ver a resposta
>
> A matriz é $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.
>
> $$
> \lambda^2 - 1 = 0 \Rightarrow \lambda = \pm 1
> $$
>
> Um sinal de cada: **sela**. Confira: em $(1, 1)$ vale 2, e em $(1, -1)$ vale $-2$.
