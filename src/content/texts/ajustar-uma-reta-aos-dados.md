> [!definicao]
>
> Dados $(x_1, y_1), \dots, (x_n, y_n)$, a **reta de mínimos quadrados** $y = a + bx$ é a que torna mínima a soma dos quadrados das distâncias **verticais** até ela.

> [!analogia] O varal
>
> Você quer esticar um varal reto no meio de um pomar, passando o mais perto possível das árvores. Não vai encostar em todas. Se puxar para uma, afasta da outra. A melhor posição é um **acordo**, em que ninguém fica muito prejudicado.

```figura
titulo: Tente achar a melhor reta
plano: -0.6 6.6 -0.8 7
altura: igual
controle: a -1 3 0.5 0.1
controle: b 0 2 0.5 0.1
leitura: y = {a} + {b}x   soma dos erros² = {(a+b-2)^2+(a+2*b-2)^2+(a+3*b-4)^2+(a+4*b-4)^2+(a+5*b-6)^2}   a menor é 1,2
curva verde: a+b*x
segmento erro: 1 2 1 a+b
segmento erro: 2 2 2 a+2*b
segmento erro: 3 4 3 a+3*b
segmento erro: 4 4 4 a+4*b
segmento erro: 5 6 5 a+5*b
ponto ambar: 1 2
ponto ambar: 2 2
ponto ambar: 3 4
ponto ambar: 4 4
ponto ambar: 5 6
```

## Montar

Cada ponto pede $a + bx_i = y_i$. É um sistema com duas letras e muitas equações:

$$
A = \begin{pmatrix} 1 & x_1 \\ 1 & x_2 \\ \vdots & \vdots \end{pmatrix}
$$

$$
A^TA = \begin{pmatrix} n & \sum x \\ \sum x & \sum x^2 \end{pmatrix}
$$

$$
A^T\vec{y} = \begin{pmatrix} \sum y \\ \sum xy \end{pmatrix}
$$

```conta
De onde saem as somas
1 \cdot 1 + 1 \cdot 1 + \dots = n | a coluna de uns com ela mesma: conta os pontos
1 \cdot x_1 + 1 \cdot x_2 + \dots = \sum x | a coluna de uns com a dos $x$
x_1 \cdot x_1 + x_2 \cdot x_2 + \dots = \sum x^2 | a dos $x$ com ela mesma
1 \cdot y_1 + 1 \cdot y_2 + \dots = \sum y | a de uns com os $y$
x_1 \cdot y_1 + x_2 \cdot y_2 + \dots = \sum xy | a dos $x$ com os $y$
```

Mil pontos ou dez, o sistema final é sempre $2 \times 2$.

## Passo a passo

**Os pontos da figura: $(1, 2)$, $(2, 2)$, $(3, 4)$, $(4, 4)$, $(5, 6)$.**

### 1. As somas

$n = 5$, $\sum x = 15$, $\sum x^2 = 55$

### 2. Mais duas

$\sum y = 18$, $\sum xy = 64$

### 3. O sistema

$5a + 15b = 18$ e $15a + 55b = 64$

### 4. Resolva

$b = 1$ e $a = 0,6$

---

```conta
As quatro somas
1 + 2 + 3 + 4 + 5 = 15 | $\sum x$
1 + 4 + 9 + 16 + 25 = 55 | $\sum x^2$: cada $x$ ao quadrado, depois some
2 + 2 + 4 + 4 + 6 = 18 | $\sum y$
2 + 4 + 12 + 16 + 30 = 64 | $\sum xy$: cada $x$ vezes o seu $y$, depois some
```

```conta
Resolver o sistema
15a + 45b = 54 | a primeira equação vezes 3
(15a + 55b) - (15a + 45b) = 64 - 54 | tire da segunda: o $a$ se cancela
10b = 10 \;\Rightarrow\; b = 1 | a inclinação
5a + 15 = 18 \;\Rightarrow\; a = \frac{3}{5} = 0,6 | volte na primeira: o começo da reta
```

$$
y = 0,6 + x
$$

## A fórmula direta

$$
b = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2} \qquad a = \bar{y} - b\bar{x}
$$

A segunda diz que a reta passa pelo **ponto médio** $(\bar{x}, \bar{y})$. Aqui, $(3;\; 3,6)$: $0,6 + 3 = 3,6$ ✓.

```conta
De onde vêm as duas
na + b\sum x = \sum y | a primeira equação do sistema
a + b\bar{x} = \bar{y} \;\Rightarrow\; a = \bar{y} - b\bar{x} | divida por $n$: a média é a soma sobre $n$
y_i - \bar{y} = b(x_i - \bar{x}) | descontadas as médias, o $a$ some: sobra uma coluna só
b = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2} | mínimos quadrados com uma coluna: é uma **projeção**
```

```conta
Usar nos cinco pontos
(-2, -1, 0, 1, 2) | os $x$ menos a média 3
(-1,6; \; -1,6; \; 0,4; \; 0,4; \; 2,4) | os $y$ menos a média 3,6
3,2 + 1,6 + 0 + 0,4 + 4,8 = 10 | em cima: multiplique par a par e some
4 + 1 + 0 + 1 + 4 = 10 | embaixo: os quadrados dos primeiros
b = \frac{10}{10} = 1 | a inclinação
a = 3,6 - 1 \cdot 3 = 0,6 | o mesmo resultado, sem sistema
```

> [!sim] Desconte a média antes
>
> Com os $x$ centrados em zero, $\sum x = 0$, a matriz $A^TA$ fica **diagonal**, e as duas contas se separam. É ortogonalizar as colunas.

## Quão boa ficou?

$$
R^2 = 1 - \frac{\text{soma dos erros}^2}{\text{soma dos desvios de } y \text{ ao quadrado}}
$$

```conta
As duas somas do exemplo
(1,6; \; 2,6; \; 3,6; \; 4,6; \; 5,6) | o que a reta prevê em cada $x$
(0,4; \; -0,6; \; 0,4; \; -0,6; \; 0,4) | os erros: $y$ menos a previsão
0,16 + 0,36 + 0,16 + 0,36 + 0,16 = 1,2 | os erros ao quadrado
2,56 + 2,56 + 0,16 + 0,16 + 5,76 = 11,2 | os desvios de $y$ em relação a 3,6, ao quadrado
1 - \frac{1,2}{11,2} \approx 1 - 0,107 = 0,893 | o $R^2$
```

No exemplo, $1 - \frac{1,2}{11,2} \approx 0,89$: a reta explica 89% da variação. $R^2 = 1$ é ajuste perfeito. $0$ é o mesmo que chutar a média.

## Olhe sempre o desenho

> [!nao] Um R² alto não prova que é reta
>
> Pontos em **curva** podem dar $R^2 = 0,95$. Desenhe os erros: se formam um arco, está faltando uma [curva](/conceitos/ajustar-outras-curvas). Se parecem poeira espalhada, está bom.

> [!nao] Prever longe é aposta
>
> A reta vale onde há dados. Uma criança cresce 6 cm por ano; seguindo a reta, aos 40 teria 3 metros.

> [!nao] Juntas não quer dizer uma causa a outra
>
> Sorvete vendido e afogamentos sobem juntos. Quem causa os dois é o verão.

## Distância vertical, e não a prumo

O erro é medido **na vertical** porque se supõe que $x$ é conhecido e o que balança é $y$. Trocar os papéis dá outra reta. Para tratar os dois por igual, minimiza-se a distância perpendicular, e aí a resposta vem da [PCA](/conceitos/pca).

## Treine

**1.** Reta por $(0, 1)$, $(1, 3)$, $(2, 5)$.

> [!resposta] Ver a resposta
>
> De um ponto ao outro, $x$ sobe 1 e $y$ sobe 2, sempre: estão alinhados.
>
> Em $x = 0$, $y = 1$. Então $y = 1 + 2x$, com erro zero.
>
> Pelo sistema: $3a + 3b = 9$ e $3a + 5b = 13$ dão $2b = 4$, $b = 2$ e $a = 1$ ✓.

**2.** $\bar{x} = 4$, $\bar{y} = 10$, $b = 2$. Quanto é $a$?

> [!resposta] Ver a resposta
>
> $a = \bar{y} - b\bar{x} = 10 - 2 \cdot 4 = 10 - 8 = 2$.

**3.** Melhor reta **horizontal** para os dados da figura.

> [!resposta] Ver a resposta
>
> Uma reta horizontal é $y = a$: só a coluna de uns.
>
> $5a = 18$, então $a = 3,6$.
>
> $y = 3,6$: a média.
