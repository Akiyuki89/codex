> [!definicao]
>
> Uma matriz **em blocos** é uma matriz cortada por linhas horizontais e verticais, em que cada pedaço é tratado como uma casa:

$$
M = \begin{pmatrix} A & B \\ C & D \end{pmatrix}
$$

> [!analogia] A mudança em caixas
>
> Você não carrega 3 mil objetos: carrega 40 caixas. “Cozinha” é uma caixa, “livros” é outra. Só abre quando precisa. A matriz de $1000 \times 1000$ vira uma de $2 \times 2$ cujas casas são caixas.

```figura
titulo: Corte, multiplique por blocos
plano: -0.3 10.9 -0.9 4.6
altura: igual
eixos: nenhum
passo: Duas matrizes cortadas do mesmo jeito.
retangulo verde: 0 2 2.4 2 | A
retangulo lilas: 2.4 2 1.6 2 | B
retangulo neutro: 0 0 2.4 2 | 0
retangulo ambar: 2.4 0 1.6 2 | D
retangulo verde: 5.4 2 2.4 2 | E
retangulo lilas: 7.8 2 1.6 2 | F
retangulo neutro: 5.4 0 2.4 2 | 0
retangulo ambar: 7.8 0 1.6 2 | H
passo: O produto, com as mesmas regras: linha por coluna.
retangulo verde: 0 2 3 2 | AE
retangulo lilas: 3 2 4.6 2 | AF + BH
retangulo neutro: 0 0 3 2 | 0
retangulo ambar: 3 0 4.6 2 | DH
```

## Multiplicar

$$
\begin{pmatrix} A & B \\ C & D \end{pmatrix}\begin{pmatrix} E & F \\ G & H \end{pmatrix}
$$

é igual a

$$
\begin{pmatrix} AE + BG & AF + BH \\ CE + DG & CF + DH \end{pmatrix}
$$

É a fórmula do $2 \times 2$. Única exigência: os cortes das **colunas** da primeira batem com os das **linhas** da segunda.

```conta
Um produto 3 × 3 feito por blocos
M = \left(\begin{array}{rr|r} 1 & 0 & 2 \\ 0 & 1 & 3 \\ 0 & 0 & 1 \end{array}\right) | corte em 2 + 1: $A = I$, $B$ é a coluna $(2, 3)$, $C = 0$ e $D = 1$
N = \left(\begin{array}{rr|r} 1 & 1 & 0 \\ 2 & 0 & 1 \\ 1 & 1 & 2 \end{array}\right) | o mesmo corte: $E$ é o bloco $2 \times 2$, $F = (0, 1)$, $G = \begin{pmatrix} 1 & 1 \end{pmatrix}$, $H = 2$
AE + BG = \begin{pmatrix} 1 & 1 \\ 2 & 0 \end{pmatrix} + \begin{pmatrix} 2 \\ 3 \end{pmatrix} \begin{pmatrix} 1 & 1 \end{pmatrix} | o bloco de cima, à esquerda: $A$ é a identidade
= \begin{pmatrix} 1 & 1 \\ 2 & 0 \end{pmatrix} + \begin{pmatrix} 2 & 2 \\ 3 & 3 \end{pmatrix} = \begin{pmatrix} 3 & 3 \\ 5 & 3 \end{pmatrix} | coluna vezes linha dá uma tabela; some
AF + BH = \begin{pmatrix} 0 \\ 1 \end{pmatrix} + 2\begin{pmatrix} 2 \\ 3 \end{pmatrix} = \begin{pmatrix} 4 \\ 7 \end{pmatrix} | o bloco de cima, à direita
CE + DG = \begin{pmatrix} 1 & 1 \end{pmatrix}, \; CF + DH = 2 | embaixo: $C$ é zero e $D$ é 1, então sobram $G$ e $H$
MN = \left(\begin{array}{rr|r} 3 & 3 & 4 \\ 5 & 3 & 7 \\ 1 & 1 & 2 \end{array}\right) | os quatro blocos no lugar
```

> [!nao] A ordem é sagrada
>
> Com números, tanto faz $AE$ ou $EA$. Com blocos, não. Copie sempre na ordem.

## Você já usa sem saber

| Corte | Leitura |
| --- | --- |
| $A$ em colunas | $A\vec{x}$ é mistura das colunas |
| $B$ em colunas | $AB = (A\vec{b}_1 \;\; A\vec{b}_2 \dots)$ |
| $A$ em linhas | cada linha faz um produto escalar |
| $(A \mid I)$ | a conta da [inversa](/conceitos/calcular-a-matriz-inversa) |

## Diagonal em blocos

$$
\begin{pmatrix} A & 0 \\ 0 & D \end{pmatrix}
$$

Dois problemas que não se falam. A inversa é $\begin{pmatrix} A^{-1} & 0 \\ 0 & D^{-1} \end{pmatrix}$; a potência, bloco a bloco; o determinante, $\det A \cdot \det D$; os autovalores, os dos dois juntos.

```conta
Por que a inversa é bloco a bloco
\begin{pmatrix} A & 0 \\ 0 & D \end{pmatrix} \begin{pmatrix} A^{-1} & 0 \\ 0 & D^{-1} \end{pmatrix} | a matriz vezes a suposta inversa
= \begin{pmatrix} AA^{-1}+0 & 0+0 \\ 0+0 & 0+DD^{-1} \end{pmatrix} | a regra do $2 \times 2$, com blocos
= \begin{pmatrix} I & 0 \\ 0 & I \end{pmatrix} | cada bloco vira a sua identidade: está provado
```

Com um bloco no canto, $\begin{pmatrix} A & B \\ 0 & D \end{pmatrix}$, o determinante **continua** $\det A \cdot \det D$.

```conta
Um 4 × 4 de cabeça
\begin{vmatrix} 1 & 2 & 9 & 8 \\ 3 & 4 & 7 & 6 \\ 0 & 0 & 5 & 1 \\ 0 & 0 & 2 & 3 \end{vmatrix} | embaixo, à esquerda, um bloco só de zeros
\det A = 1 \cdot 4 - 2 \cdot 3 = -2 | o bloco de cima, à esquerda
\det D = 5 \cdot 3 - 1 \cdot 2 = 13 | o bloco de baixo, à direita
-2 \cdot 13 = -26 | multiplique; o bloco $9, 8, 7, 6$ não entra na conta
```

> [!nao] Não vale para qualquer uma
>
> $\det\begin{pmatrix} A & B \\ C & D \end{pmatrix} = \det A\det D - \det B\det C$ é **falso** em geral. A fórmula certa vem abaixo.

## O complemento de Schur

Escalone por blocos: para zerar $C$, some à segunda linha $-CA^{-1}$ vezes a primeira.

```conta
De onde vem o $S$
C - CA^{-1} \cdot A | o que acontece com o bloco $C$
= C - C(A^{-1}A) = C - C = 0 | zerou, como se queria
D - CA^{-1} \cdot B | o que acontece com o bloco $D$: é o $S$
\begin{pmatrix} A & B \\ C & D \end{pmatrix} \to \begin{pmatrix} A & B \\ 0 & S \end{pmatrix} | a matriz ficou triangular em blocos
\det M = \det A \cdot \det S | jogada de soma não muda o determinante
```

No lugar de $D$ aparece

$$
S = D - CA^{-1}B
$$

Com números, é $d - \frac{cb}{a}$: o segundo **pivô**. E então

$$
\det M = \det A \cdot \det S
$$

### 1. Um caso

$A = \begin{pmatrix} 2 & 0 \\ 0 & 4 \end{pmatrix}$, $B = \begin{pmatrix} 2 \\ 4 \end{pmatrix}$, $C = \begin{pmatrix} 1 & 1 \end{pmatrix}$, $D = 5$

### 2. CA⁻¹B

$1 + 1 = 2$

### 3. S

$5 - 2 = 3$

### 4. Determinante

$8 \cdot 3 = 24$

---

```conta
O mesmo caso, com as contas abertas
M = \left(\begin{array}{rr|r} 2 & 0 & 2 \\ 0 & 4 & 4 \\ 1 & 1 & 5 \end{array}\right) | os quatro blocos juntos
CA^{-1} = \begin{pmatrix} 1 & 1 \end{pmatrix} \begin{pmatrix} \frac{1}{2} & 0 \\ 0 & \frac{1}{4} \end{pmatrix} = \begin{pmatrix} \frac{1}{2} & \frac{1}{4} \end{pmatrix} | a inversa da diagonal é inverter cada número
CA^{-1}B = \frac{1}{2} \cdot 2 + \frac{1}{4} \cdot 4 = 2 | linha com coluna
S = 5 - 2 = 3 | um número só
\det M = (2 \cdot 4) \cdot 3 = 24 | $\det A$ vezes $S$
40 + 0 + 0 - 8 - 8 - 0 = 24 | confira por Sarrus: bateu
```

Em $A$ grande e fácil (diagonal) com $D$ pequena, isso transforma um sistema de mil letras em um de duas.

## Mudou pouquinho? Conserte a inversa

Você tem $A^{-1}$ e chega **um** dado novo, que muda $A$ para $A + \vec{u}\vec{v}^{\,T}$. Não refaça tudo:

$$
(A + \vec{u}\vec{v}^{\,T})^{-1} = A^{-1} - \frac{A^{-1}\vec{u}\,\vec{v}^{\,T}A^{-1}}{1 + \vec{v}^{\,T}A^{-1}\vec{u}}
$$

É a fórmula de Sherman-Morrison, e sai do complemento de Schur. O piloto automático a usa a cada leitura de sensor.

```conta
Com números: $A = I$, $\vec{u} = (1, 1)$, $\vec{v} = (1, 2)$
\vec{u}\vec{v}^T = \begin{pmatrix} 1 \\ 1 \end{pmatrix} \begin{pmatrix} 1 & 2 \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 1 & 2 \end{pmatrix} | a mudança: coluna vezes linha
A + \vec{u}\vec{v}^T = \begin{pmatrix} 2 & 2 \\ 1 & 3 \end{pmatrix} | a matriz nova
1 + \vec{v}^T\vec{u} = 1 + 1 + 2 = 4 | o número de baixo da fração
I - \frac{1}{4}\begin{pmatrix} 1 & 2 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} \frac{3}{4} & -\frac{1}{2} \\ -\frac{1}{4} & \frac{1}{2} \end{pmatrix} | a fórmula: a inversa velha, que é $I$, menos a correção
\begin{pmatrix} 2 & 2 \\ 1 & 3 \end{pmatrix} \begin{pmatrix} \frac{3}{4} & -\frac{1}{2} \\ -\frac{1}{4} & \frac{1}{2} \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | confira: $\frac{6}{4} - \frac{2}{4} = 1$ e $\frac{3}{4} - \frac{3}{4} = 0$
```

> [!sim] Por que o computador adora
>
> Um bloco que cabe na memória rápida é processado inteiro antes de buscar o próximo. O mesmo número de contas, muito menos espera. Veja [multiplicar mais rápido](/conceitos/multiplicar-matrizes-mais-rapido).

## Treine

**1.** Inversa de $\begin{pmatrix} 2 & 0 & 0 \\ 0 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}$ por blocos.

> [!resposta] Ver a resposta
>
> Dois blocos na diagonal: o número 2 e a matriz $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$.
>
> A inversa de 2 é $0,5$. A da matriz troca o sinal do canto: $\begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix}$.
>
> $$
> \begin{pmatrix} 0,5 & 0 & 0 \\ 0 & 1 & -1 \\ 0 & 0 & 1 \end{pmatrix}
> $$

**2.** $\begin{pmatrix} I & X \\ 0 & I \end{pmatrix}^2$.

> [!resposta] Ver a resposta
>
> Em cima, à esquerda: $I \cdot I + X \cdot 0 = I$.
>
> Em cima, à direita: $I \cdot X + X \cdot I = 2X$.
>
> Embaixo: $0$ e $0 \cdot X + I \cdot I = I$.
>
> $$
> \begin{pmatrix} I & 2X \\ 0 & I \end{pmatrix}
> $$

**3.** $\det\begin{pmatrix} A & 0 \\ 0 & D \end{pmatrix}$ com $\det A = 3$ e $\det D = -2$.

> [!resposta] Ver a resposta
>
> O determinante da diagonal em blocos é o produto: $3 \cdot (-2) =$ **$-6$**.
