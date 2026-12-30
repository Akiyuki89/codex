> [!definicao]
>
> Toda transformação linear $T: \mathbb{R}^n \to \mathbb{R}^m$ é multiplicar por **uma** matriz $m \times n$. As **colunas** são os destinos dos vetores da base:

$$
A = \begin{pmatrix} | & | \\ T(\vec{e}_1) & T(\vec{e}_2) \\ | & | \end{pmatrix}
$$

> [!analogia] A legenda do mapa
>
> Para ler qualquer mapa você só precisa da legenda: “1 cm para a direita vale isto, 1 cm para cima vale aquilo”. Duas informações, e o mapa inteiro fica legível. A matriz é a legenda da transformação: cada coluna diz quanto vale um passo em cada direção.

```figura
titulo: Leia as colunas na figura
plano: -2.6 4.4 -1.4 3.6
altura: igual
controle: a -2 3 2 0.5
controle: c -1 3 1 0.5
controle: b -2 3 -1 0.5
controle: d -1 3 1.5 0.5
leitura: coluna 1 = ({a}, {c})   coluna 2 = ({b}, {d})
poligono neutro: 0 0 1 0 1 1 0 1
poligono verde: 0 0 a c a+b c+d b d
seta ambar: 0 0 a c
seta lilas: 0 0 b d
```

## Achar a matriz

**$T(x, y) = (3x - y,\; 2y,\; x + 4y)$.**

### 1. Destino de (1, 0)

$(3, 0, 1)$: coluna 1

### 2. Destino de (0, 1)

$(-1, 2, 4)$: coluna 2

### 3. Monte

$\begin{pmatrix} 3 & -1 \\ 0 & 2 \\ 1 & 4 \end{pmatrix}$

> [!sim] O jeito mais rápido
>
> As **linhas** da matriz são os coeficientes de cada saída: $3x - y$ dá a linha $3, -1$. Colunas para entender, linhas para copiar.

> [!nao] O tamanho é saída por entrada
>
> Do plano para o espaço é $3 \times 2$, e não $2 \times 3$. Confira: a matriz tem de aceitar um vetor de 2 números.

## A partir de uma descrição

**“Espelhe na reta $y = x$.”** Desenhe. $(1, 0)$ vai para $(0, 1)$. $(0, 1)$ vai para $(1, 0)$.

$$
\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}
$$

**“Gire 90° para a esquerda.”** $(1, 0) \to (0, 1)$ e $(0, 1) \to (-1, 0)$.

$$
\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}
$$

Nenhuma fórmula decorada: só olhar para onde vão **duas setas**.

## Por que funciona

$(x, y) = x\,\vec{e}_1 + y\,\vec{e}_2$. Pela [linearidade](/conceitos/propriedades-das-transformacoes-lineares), $T(x, y) = x\,T(\vec{e}_1) + y\,T(\vec{e}_2)$. Isso é a mistura das colunas com receita $(x, y)$, que é a definição de [matriz vezes vetor](/conceitos/multiplicacao-de-matrizes). O produto de matrizes foi inventado **para isto**.

## Ler uma matriz desconhecida

$\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$: a seta horizontal fica, a vertical vira zero. É a **sombra no eixo $x$**.

$\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$: as duas dobram. **Ampliação.**

$\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$: a horizontal fica, a vertical deita. [Cisalhamento](/conceitos/cisalhamento).

## Com outras bases

Se a entrada usa uma base $B$ e a saída usa uma base $C$, a regra é a mesma, traduzida: a coluna $j$ é $T(\vec{b}_j)$ **escrito na base $C$**.

**A derivada, de $P_2$ para $P_1$,** com as bases $1, x, x^2$ e $1, x$:

- $1 \to 0$: coluna $(0, 0)$;
- $x \to 1$: coluna $(1, 0)$;
- $x^2 \to 2x$: coluna $(0, 2)$.

$$
\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 2 \end{pmatrix}
$$

Derivar virou uma tabela $2 \times 3$.

A mesma transformação, em bases diferentes, tem matrizes diferentes. O que elas têm em comum é o tema das [matrizes semelhantes](/conceitos/matrizes-semelhantes).

## Treine

**1.** Matriz de $T(x, y) = (y, 0)$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$.

**2.** Tamanho da matriz de uma $T: \mathbb{R}^5 \to \mathbb{R}^2$.

> [!resposta] Ver a resposta
>
> $2 \times 5$.

**3.** O que faz $\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> Espelha no eixo $y$: inverte só o $x$.
