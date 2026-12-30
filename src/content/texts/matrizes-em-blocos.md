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

Com um bloco no canto, $\begin{pmatrix} A & B \\ 0 & D \end{pmatrix}$, o determinante **continua** $\det A \cdot \det D$.

**Exemplo:** $\begin{vmatrix} 1 & 2 & 9 & 8 \\ 3 & 4 & 7 & 6 \\ 0 & 0 & 5 & 1 \\ 0 & 0 & 2 & 3 \end{vmatrix} = (4 - 6)(15 - 2) = -26$. De cabeça.

> [!nao] Não vale para qualquer uma
>
> $\det\begin{pmatrix} A & B \\ C & D \end{pmatrix} = \det A\det D - \det B\det C$ é **falso** em geral. A fórmula certa vem abaixo.

## O complemento de Schur

Escalone por blocos: para zerar $C$, some à segunda linha $-CA^{-1}$ vezes a primeira. No lugar de $D$ aparece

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

Em $A$ grande e fácil (diagonal) com $D$ pequena, isso transforma um sistema de mil letras em um de duas.

## Mudou pouquinho? Conserte a inversa

Você tem $A^{-1}$ e chega **um** dado novo, que muda $A$ para $A + \vec{u}\vec{v}^{\,T}$. Não refaça tudo:

$$
(A + \vec{u}\vec{v}^{\,T})^{-1} = A^{-1} - \frac{A^{-1}\vec{u}\,\vec{v}^{\,T}A^{-1}}{1 + \vec{v}^{\,T}A^{-1}\vec{u}}
$$

É a fórmula de Sherman-Morrison, e sai do complemento de Schur. O piloto automático a usa a cada leitura de sensor.

> [!sim] Por que o computador adora
>
> Um bloco que cabe na memória rápida é processado inteiro antes de buscar o próximo. O mesmo número de contas, muito menos espera. Veja [multiplicar mais rápido](/conceitos/multiplicar-matrizes-mais-rapido).

## Treine

**1.** Inversa de $\begin{pmatrix} 2 & 0 & 0 \\ 0 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}$ por blocos.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 0,5 & 0 & 0 \\ 0 & 1 & -1 \\ 0 & 0 & 1 \end{pmatrix}$.

**2.** $\begin{pmatrix} I & X \\ 0 & I \end{pmatrix}^2$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} I & 2X \\ 0 & I \end{pmatrix}$.

**3.** $\det\begin{pmatrix} A & 0 \\ 0 & D \end{pmatrix}$ com $\det A = 3$ e $\det D = -2$.

> [!resposta] Ver a resposta
>
> $-6$.
