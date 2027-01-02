> [!definicao]
>
> Para achar $A^{-1}$ em qualquer tamanho, escalone o bloco

$$
(A \mid I) \;\longrightarrow\; (I \mid A^{-1})
$$

com [operações de linha](/conceitos/operacoes-elementares), até a esquerda virar a identidade.

> [!analogia] O gravador ligado
>
> Você vai desmontar um móvel e quer saber remontar. Então liga uma câmera antes de começar. Cada parafuso tirado fica **gravado**. A identidade ao lado é a câmera: ela sofre as mesmas operações que $A$, e no fim guarda, inteirinho, o filme do que foi feito para levar $A$ à identidade. Esse filme **é** a inversa.

```figura
titulo: Da esquerda para a direita
plano: -0.4 7.4 -0.4 3.4
altura: igual
eixos: nenhum
passo: A de um lado, a identidade do outro.
retangulo verde: 0.4 1.5 1.3 1.2 | 1
retangulo verde: 1.7 1.5 1.3 1.2 | 2
retangulo verde: 0.4 0.3 1.3 1.2 | 3
retangulo verde: 1.7 0.3 1.3 1.2 | 5
retangulo neutro: 4 1.5 1.3 1.2 | 1
retangulo neutro: 5.3 1.5 1.3 1.2 | 0
retangulo neutro: 4 0.3 1.3 1.2 | 0
retangulo neutro: 5.3 0.3 1.3 1.2 | 1
passo: L2 menos 3 vezes L1, nos dois lados.
retangulo verde: 0.4 1.5 1.3 1.2 | 1
retangulo verde: 1.7 1.5 1.3 1.2 | 2
retangulo ambar: 0.4 0.3 1.3 1.2 | 0
retangulo ambar: 1.7 0.3 1.3 1.2 | −1
retangulo neutro: 4 1.5 1.3 1.2 | 1
retangulo neutro: 5.3 1.5 1.3 1.2 | 0
retangulo ambar: 4 0.3 1.3 1.2 | −3
retangulo ambar: 5.3 0.3 1.3 1.2 | 1
passo: L2 vezes −1.
retangulo verde: 0.4 1.5 1.3 1.2 | 1
retangulo verde: 1.7 1.5 1.3 1.2 | 2
retangulo ambar: 0.4 0.3 1.3 1.2 | 0
retangulo ambar: 1.7 0.3 1.3 1.2 | 1
retangulo neutro: 4 1.5 1.3 1.2 | 1
retangulo neutro: 5.3 1.5 1.3 1.2 | 0
retangulo ambar: 4 0.3 1.3 1.2 | 3
retangulo ambar: 5.3 0.3 1.3 1.2 | −1
passo: L1 menos 2 vezes L2. A esquerda é a identidade, e a direita é a inversa.
retangulo neutro: 0.4 1.5 1.3 1.2 | 1
retangulo neutro: 1.7 1.5 1.3 1.2 | 0
retangulo neutro: 0.4 0.3 1.3 1.2 | 0
retangulo neutro: 1.7 0.3 1.3 1.2 | 1
retangulo lilas: 4 1.5 1.3 1.2 | −5
retangulo lilas: 5.3 1.5 1.3 1.2 | 2
retangulo lilas: 4 0.3 1.3 1.2 | 3
retangulo lilas: 5.3 0.3 1.3 1.2 | −1
```

O exemplo da figura, com todas as contas:

```conta
Inverter uma 2 × 2 por linhas
\left(\begin{array}{rr|rr} 1 & 2 & 1 & 0 \\ 3 & 5 & 0 & 1 \end{array}\right) | a matriz à esquerda, a identidade à direita
\left(\begin{array}{rr|rr} 1 & 2 & 1 & 0 \\ 0 & -1 & -3 & 1 \end{array}\right) | $L_2 \to L_2 - 3L_1$: $3 - 3$, $5 - 6$, $0 - 3$ e $1 - 0$
\left(\begin{array}{rr|rr} 1 & 2 & 1 & 0 \\ 0 & 1 & 3 & -1 \end{array}\right) | $L_2 \to -L_2$: o pivô precisa ser 1
\left(\begin{array}{rr|rr} 1 & 0 & -5 & 2 \\ 0 & 1 & 3 & -1 \end{array}\right) | $L_1 \to L_1 - 2L_2$: $2 - 2$, $1 - 6$ e $0 + 2$
A^{-1} = \begin{pmatrix} -5 & 2 \\ 3 & -1 \end{pmatrix} | a esquerda virou a identidade: leia a direita
```

## Um 3 × 3 inteiro

$$
\left(\begin{array}{rrr|rrr} 1 & 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 2 & 0 & 1 & 0 \\ 1 & 1 & 4 & 0 & 0 & 1 \end{array}\right)
$$

### 1. Limpe a coluna 1

$L_3 - L_1$: $\;0\;1\;3 \mid -1\;0\;1$

### 2. Limpe a coluna 2

$L_3 - L_2$: $\;0\;0\;1 \mid -1\;-1\;1$

### 3. Suba para L2

$L_2 - 2L_3$: $\;0\;1\;0 \mid 2\;3\;-2$

### 4. Suba para L1

$L_1 - L_3$: $\;1\;0\;0 \mid 2\;1\;-1$

---

A matriz inteira em cada passo:

```conta
Limpar para baixo
\left(\begin{array}{rrr|rrr} 1 & 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 2 & 0 & 1 & 0 \\ 1 & 1 & 4 & 0 & 0 & 1 \end{array}\right) | o ponto de partida
\left(\begin{array}{rrr|rrr} 1 & 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 2 & 0 & 1 & 0 \\ 0 & 1 & 3 & -1 & 0 & 1 \end{array}\right) | $L_3 \to L_3 - L_1$: o 1 do canto de baixo some
\left(\begin{array}{rrr|rrr} 1 & 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 2 & 0 & 1 & 0 \\ 0 & 0 & 1 & -1 & -1 & 1 \end{array}\right) | $L_3 \to L_3 - L_2$: a escada está pronta
```

```conta
Limpar para cima
\left(\begin{array}{rrr|rrr} 1 & 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 2 & 0 & 1 & 0 \\ 0 & 0 & 1 & -1 & -1 & 1 \end{array}\right) | todos os pivôs já valem 1
\left(\begin{array}{rrr|rrr} 1 & 0 & 1 & 1 & 0 & 0 \\ 0 & 1 & 0 & 2 & 3 & -2 \\ 0 & 0 & 1 & -1 & -1 & 1 \end{array}\right) | $L_2 \to L_2 - 2L_3$: $0 + 2$, $1 + 2$ e $0 - 2$
\left(\begin{array}{rrr|rrr} 1 & 0 & 0 & 2 & 1 & -1 \\ 0 & 1 & 0 & 2 & 3 & -2 \\ 0 & 0 & 1 & -1 & -1 & 1 \end{array}\right) | $L_1 \to L_1 - L_3$: $1 + 1$, $0 + 1$ e $0 - 1$
```

A inversa ficou à direita:

$$
A^{-1} = \begin{pmatrix} 2 & 1 & -1 \\ 2 & 3 & -2 \\ -1 & -1 & 1 \end{pmatrix}
$$

## Por que funciona

A coluna 1 da inversa é a solução de $A\vec{x} = (1, 0, 0)$. A coluna 2, de $A\vec{x} = (0, 1, 0)$. E assim por diante. São **três sistemas** com a mesma matriz. Em vez de escalonar três vezes, escalona-se uma, com os três lados direitos juntos. Os três, lado a lado, são a identidade.

```conta
Testar a primeira coluna, $(2, 2, -1)$
1 \cdot 2 + 0 \cdot 2 + 1 \cdot (-1) = 1 | linha 1 de $A$: tinha de dar 1
0 \cdot 2 + 1 \cdot 2 + 2 \cdot (-1) = 0 | linha 2: tinha de dar 0
1 \cdot 2 + 1 \cdot 2 + 4 \cdot (-1) = 0 | linha 3: tinha de dar 0. A coluna está certa
```

> [!nao] Só linhas, e nos dois lados
>
> Mexer em uma coluna no meio do caminho estraga tudo, sem aviso. E esquecer de fazer a operação à direita também.

## Descobrir que não há

**$\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$:** $L_2 - 2L_1$ dá $0\;0 \mid -2\;1$. À esquerda, uma **linha de zeros**: nunca virará identidade. Pare aí: a matriz é singular.

```conta
O método avisa
\left(\begin{array}{rr|rr} 1 & 2 & 1 & 0 \\ 2 & 4 & 0 & 1 \end{array}\right) | a matriz ao lado da identidade
\left(\begin{array}{rr|rr} 1 & 2 & 1 & 0 \\ 0 & 0 & -2 & 1 \end{array}\right) | $L_2 \to L_2 - 2L_1$: $2 - 2$, $4 - 4$, $0 - 2$ e $1 - 0$
0x + 0y = -2 | a linha 2 do primeiro sistema: **impossível**, não há inversa
```

Não é preciso testar antes. O método avisa.

## A fórmula com cofatores

Existe uma fórmula fechada, com a transposta da matriz dos [cofatores](/conceitos/cofatores-e-teorema-de-laplace), chamada **adjunta**:

$$
A^{-1} = \frac{1}{\det A}\,\text{adj}(A)
$$

Ela é boa para provar coisas e para matrizes com letras. Para números, em $3 \times 3$ já pede nove determinantes. O escalonamento ganha.

No tamanho $2 \times 2$, ela é a fórmula que você já conhece. Cada cofator é um número só:

```conta
A adjunta de $\begin{pmatrix} 4 & 7 \\ 1 & 2 \end{pmatrix}$
C_{11} = 2 \quad C_{12} = -1 | risque linha e coluna; o sinal segue o xadrez $+\,-$
C_{21} = -7 \quad C_{22} = 4 | na linha 2 o xadrez começa com $-$
\text{adj}(A) = \begin{pmatrix} 2 & -1 \\ -7 & 4 \end{pmatrix}^T = \begin{pmatrix} 2 & -7 \\ -1 & 4 \end{pmatrix} | transponha a tabela dos cofatores
\det A = 8 - 7 = 1 | o número de baixo da fração
A^{-1} = \frac{1}{1}\begin{pmatrix} 2 & -7 \\ -1 & 4 \end{pmatrix} | a mesma inversa que a fórmula do 2 × 2 deu
```

## Na prática, evite

> [!sim] Um segredo de quem programa
>
> Quase nunca se calcula a inversa. Para resolver $A\vec{x} = \vec{b}$, escalonar custa cerca de um **terço** das contas e erra menos. A inversa vive nas fórmulas. Na hora da conta, resolve-se o sistema.

Se há muitos $\vec{b}$ com a mesma $A$, guarda-se a [decomposição LU](/conceitos/decomposicao-lu).

## Conferir

Multiplique $A \cdot A^{-1}$. Não precisa fazer tudo: uma linha e uma coluna já pegam quase todos os erros.

## Treine

**1.** Inversa de $\begin{pmatrix} 1 & 3 \\ 0 & 1 \end{pmatrix}$ por linhas.

> [!resposta] Ver a resposta
>
> Uma jogada resolve, $L_1 \to L_1 - 3L_2$:
>
> $$
> \left(\begin{array}{rr|rr} 1 & 3 & 1 & 0 \\ 0 & 1 & 0 & 1 \end{array}\right) \to \left(\begin{array}{rr|rr} 1 & 0 & 1 & -3 \\ 0 & 1 & 0 & 1 \end{array}\right)
> $$
>
> A inversa é a parte da direita, $\begin{pmatrix} 1 & -3 \\ 0 & 1 \end{pmatrix}$.

**2.** Inversa de $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> O pivô é zero: troque as linhas, $L_1 \leftrightarrow L_2$.
>
> $$
> \left(\begin{array}{rr|rr} 0 & 1 & 1 & 0 \\ 1 & 0 & 0 & 1 \end{array}\right) \to \left(\begin{array}{rr|rr} 1 & 0 & 0 & 1 \\ 0 & 1 & 1 & 0 \end{array}\right)
> $$
>
> A inversa é **ela mesma**: trocar duas vezes volta ao começo.

**3.** À esquerda apareceu a linha $0\;0\;0$. O que concluir?

> [!resposta] Ver a resposta
>
> A identidade não tem linha de zeros, e nenhuma jogada tira uma linha de zeros dali: multiplicada por qualquer número, continua zero.
>
> A matriz **não tem** inversa.
