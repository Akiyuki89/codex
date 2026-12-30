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
A = \begin{pmatrix} 1 & x_1 \\ 1 & x_2 \\ \vdots & \vdots \end{pmatrix} \qquad A^TA = \begin{pmatrix} n & \sum x \\ \sum x & \sum x^2 \end{pmatrix}
$$

$$
A^T\vec{y} = \begin{pmatrix} \sum y \\ \sum xy \end{pmatrix}
$$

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

$$
y = 0,6 + x
$$

## A fórmula direta

$$
b = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sum (x_i - \bar{x})^2} \qquad a = \bar{y} - b\bar{x}
$$

A segunda diz que a reta passa pelo **ponto médio** $(\bar{x}, \bar{y})$. Aqui, $(3;\; 3,6)$: $0,6 + 3 = 3,6$ ✓.

> [!sim] Desconte a média antes
>
> Com os $x$ centrados em zero, $\sum x = 0$, a matriz $A^TA$ fica **diagonal**, e as duas contas se separam. É ortogonalizar as colunas.

## Quão boa ficou?

$$
R^2 = 1 - \frac{\text{soma dos erros}^2}{\text{soma dos desvios de } y \text{ ao quadrado}}
$$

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
> Estão alinhados: $y = 1 + 2x$, erro zero.

**2.** $\bar{x} = 4$, $\bar{y} = 10$, $b = 2$. Quanto é $a$?

> [!resposta] Ver a resposta
>
> $10 - 8 = 2$.

**3.** Melhor reta **horizontal** para os dados da figura.

> [!resposta] Ver a resposta
>
> $y = 3,6$: a média.
