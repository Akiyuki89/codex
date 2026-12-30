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

A inversa ficou à direita:

$$
A^{-1} = \begin{pmatrix} 2 & 1 & -1 \\ 2 & 3 & -2 \\ -1 & -1 & 1 \end{pmatrix}
$$

## Por que funciona

A coluna 1 da inversa é a solução de $A\vec{x} = (1, 0, 0)$. A coluna 2, de $A\vec{x} = (0, 1, 0)$. E assim por diante. São **três sistemas** com a mesma matriz. Em vez de escalonar três vezes, escalona-se uma, com os três lados direitos juntos. Os três, lado a lado, são a identidade.

> [!nao] Só linhas, e nos dois lados
>
> Mexer em uma coluna no meio do caminho estraga tudo, sem aviso. E esquecer de fazer a operação à direita também.

## Descobrir que não há

**$\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}$:** $L_2 - 2L_1$ dá $0\;0 \mid -2\;1$. À esquerda, uma **linha de zeros**: nunca virará identidade. Pare aí: a matriz é singular.

Não é preciso testar antes. O método avisa.

## A fórmula com cofatores

Existe uma fórmula fechada, com a transposta da matriz dos [cofatores](/conceitos/cofatores-e-teorema-de-laplace), chamada **adjunta**:

$$
A^{-1} = \frac{1}{\det A}\,\text{adj}(A)
$$

Ela é boa para provar coisas e para matrizes com letras. Para números, em $3 \times 3$ já pede nove determinantes. O escalonamento ganha.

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
> $L_1 - 3L_2$: $\begin{pmatrix} 1 & -3 \\ 0 & 1 \end{pmatrix}$.

**2.** Inversa de $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> Ela mesma: trocar duas vezes volta ao começo.

**3.** À esquerda apareceu a linha $0\;0\;0$. O que concluir?

> [!resposta] Ver a resposta
>
> A matriz **não tem** inversa.
