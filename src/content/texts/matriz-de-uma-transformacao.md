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

---

```conta
Os dois destinos, calculados
T(1, 0) = (3 \cdot 1 - 0, \; 2 \cdot 0, \; 1 + 4 \cdot 0) | troque $x$ por 1 e $y$ por 0
= (3, 0, 1) | a primeira coluna
T(0, 1) = (3 \cdot 0 - 1, \; 2 \cdot 1, \; 0 + 4 \cdot 1) | agora $x = 0$ e $y = 1$
= (-1, 2, 4) | a segunda coluna
```

```conta
Conferir com o ponto $(2, 5)$
T(2, 5) = (6 - 5, \; 10, \; 2 + 20) = (1, 10, 22) | pela fórmula
2(3, 0, 1) + 5(-1, 2, 4) | pela matriz: a mistura das colunas
= (6, 0, 2) + (-5, 10, 20) | multiplique
= (1, 10, 22) | some: o mesmo resultado
```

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

```conta
Testar as duas em $(3, 1)$
3(0, 1) + 1(1, 0) = (1, 3) | espelho em $y = x$: as coordenadas trocam de lugar
3(0, 1) + 1(-1, 0) = (-1, 3) | giro de 90° para a esquerda
3 \cdot (-1) + 1 \cdot 3 = 0 | a seta $(3, 1)$ e a girada são perpendiculares, como tinha de ser
```

## Por que funciona

$(x, y) = x\,\vec{e}_1 + y\,\vec{e}_2$. Pela [linearidade](/conceitos/propriedades-das-transformacoes-lineares), $T(x, y) = x\,T(\vec{e}_1) + y\,T(\vec{e}_2)$. Isso é a mistura das colunas com receita $(x, y)$, que é a definição de [matriz vezes vetor](/conceitos/multiplicacao-de-matrizes). O produto de matrizes foi inventado **para isto**.

```conta
Com letras no lugar dos destinos
T(1, 0) = (a, c) \quad T(0, 1) = (b, d) | dê nomes aos dois destinos
T(x, y) = x(a, c) + y(b, d) | a mistura passa por dentro
= (ax + by, \; cx + dy) | some casa a casa
= \begin{pmatrix} a & b \\ c & d \end{pmatrix}\begin{pmatrix} x \\ y \end{pmatrix} | é a conta linha vezes coluna: a matriz tem os destinos nas **colunas**
```

## Ler uma matriz desconhecida

$\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$: a seta horizontal fica, a vertical vira zero. É a **sombra no eixo $x$**.

$\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$: as duas dobram. **Ampliação.**

$\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$: a horizontal fica, a vertical deita. [Cisalhamento](/conceitos/cisalhamento).

Veja o que cada uma faz com o ponto $(3, 2)$:

```conta
O mesmo ponto nas três
3(1, 0) + 2(0, 0) = (3, 0) | sombra: a altura sumiu
3(2, 0) + 2(0, 2) = (6, 4) | ampliação: as duas coordenadas dobraram
3(1, 0) + 2(1, 1) = (5, 2) | cisalhamento: andou 2 para o lado, na mesma altura
```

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

```conta
Derivar $7 - 3x + 5x^2$ pela tabela
7 - 3x + 5x^2 \;\to\; (7, -3, 5) | as coordenadas na base $1, x, x^2$
0 \cdot 7 + 1 \cdot (-3) + 0 \cdot 5 = -3 | linha 1 da matriz
0 \cdot 7 + 0 \cdot (-3) + 2 \cdot 5 = 10 | linha 2
(-3, 10) \;\to\; -3 + 10x | de volta, na base $1, x$
(7 - 3x + 5x^2)' = -3 + 10x | pela regra da potência: igual
```

A mesma transformação, em bases diferentes, tem matrizes diferentes. O que elas têm em comum é o tema das [matrizes semelhantes](/conceitos/matrizes-semelhantes).

## Treine

**1.** Matriz de $T(x, y) = (y, 0)$.

> [!resposta] Ver a resposta
>
> $T(1, 0) = (0, 0)$ é a coluna 1, e $T(0, 1) = (1, 0)$ é a coluna 2.
>
> $$
> \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}
> $$
>
> Confira em $(3, 7)$: $3(0, 0) + 7(1, 0) = (7, 0)$ ✓.

**2.** Tamanho da matriz de uma $T: \mathbb{R}^5 \to \mathbb{R}^2$.

> [!resposta] Ver a resposta
>
> São 5 vetores na base da entrada: 5 colunas. Cada destino tem 2 números: 2 linhas.
>
> $2 \times 5$.

**3.** O que faz $\begin{pmatrix} -1 & 0 \\ 0 & 1 \end{pmatrix}$?

> [!resposta] Ver a resposta
>
> As colunas contam: $(1, 0) \to (-1, 0)$ inverte, e $(0, 1) \to (0, 1)$ fica.
>
> Em um ponto qualquer, $(x, y) \to (-x, y)$.
>
> Espelha no eixo $y$: inverte só o $x$.
