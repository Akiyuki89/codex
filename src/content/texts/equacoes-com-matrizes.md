> [!definicao]
>
> Uma **equação matricial** tem uma matriz desconhecida $X$. Resolve-se isolando, com duas mudanças: não existe divisão, e a **ordem** importa.

> [!analogia] Tirar o casaco e o sapato
>
> Para tirar o casaco, você precisa ter acesso a ele: não dá para puxar o que está embaixo da jaqueta. Em $AXB$, o $A$ cobre $X$ pela esquerda e o $B$ pela direita. Tire $A$ **pela esquerda** e $B$ **pela direita**. Por dentro, nada passa.

```figura
titulo: Tire cada um pelo seu lado
plano: -0.4 10.4 -0.6 3
altura: igual
eixos: nenhum
passo: AXB = C. O X está entre os dois.
retangulo verde: 0.4 0.6 2 1.6 | A
retangulo ambar: 2.4 0.6 2 1.6 | X
retangulo lilas: 4.4 0.6 2 1.6 | B
retangulo neutro: 7.8 0.6 2 1.6 | C
texto neutro: 7.1 1.4 | =
passo: A inversa de A entra pela esquerda; a de B, pela direita, nos dois lados.
retangulo ambar: 0.4 0.6 1.8 1.6 | X
texto neutro: 2.8 1.4 | =
retangulo verde: 3.4 0.6 2 1.6 | A⁻¹
retangulo neutro: 5.4 0.6 2 1.6 | C
retangulo lilas: 7.4 0.6 2 1.6 | B⁻¹
```

## As quatro básicas

| Equação | Solução |
| --- | --- |
| $X + A = B$ | $X = B - A$ |
| $AX = B$ | $X = A^{-1}B$ |
| $XA = B$ | $X = BA^{-1}$ |
| $AXB = C$ | $X = A^{-1}CB^{-1}$ |

(quando as inversas existem)

> [!nao] $\frac{B}{A}$ não existe
>
> Porque há duas respostas possíveis, $A^{-1}B$ e $BA^{-1}$, e elas são **diferentes**. Escreva sempre com a inversa, do lado certo.

## Passo a passo

**$AX + B = C$, com $A = \begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}$, $B = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$, $C = \begin{pmatrix} 5 & 1 \\ 11 & 4 \end{pmatrix}$.**

### 1. Subtraia B

$AX = \begin{pmatrix} 4 & 1 \\ 11 & 3 \end{pmatrix}$

### 2. Inversa de A

$\det = 1$: $A^{-1} = \begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}$

### 3. Pela esquerda

$X = \begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix}$

### 4. Confira

$AX + B = \begin{pmatrix} 5 & 1 \\ 11 & 4 \end{pmatrix}$ ✓

## Pôr em evidência

$$
AX + 3X = B \;\Rightarrow\; (A + 3I)X = B
$$

O número 3 precisa virar $3I$. E o $X$ tem de estar **do mesmo lado** nos dois termos.

> [!nao] AX + XB não junta
>
> $X$ está à direita de $A$ e à esquerda de $B$. Não há evidência possível. Essa é a equação de **Sylvester**: resolve-se abrindo casa por casa, ou com [Kronecker](/conceitos/produto-de-kronecker).

## Quando não há inversa

$AX = B$ são vários [sistemas](/conceitos/sistema-como-matriz) de uma vez: um para cada coluna de $B$. Se $\det A = 0$, cada um pode ter nenhuma ou infinitas soluções. Escalone $(A \mid B)$, com **todas** as colunas de $B$ juntas.

> [!sim] Mesmo com inversa, escalone
>
> Na mão, escalonar $(A \mid B)$ direto até $(I \mid X)$ costuma ser mais curto que achar $A^{-1}$ e depois multiplicar.

## Cancelar, só com licença

$AB = AC$ dá $B = C$? **Só se $A$ tem inversa.** Sem ela, $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ apaga a segunda linha de qualquer matriz, e $B$ e $C$ podem ser diferentes ali.

## Equações com quadrado

$X^2 = I$: na escola, $x = \pm 1$. Em $2 \times 2$ há **infinitas** soluções: $I$, $-I$ e todos os espelhos. Matrizes não obedecem “um polinômio de grau 2 tem no máximo duas raízes”.

## Treine

**1.** Isole $X$: $A(X + B) = C$.

> [!resposta] Ver a resposta
>
> $X = A^{-1}C - B$.

**2.** Isole: $X = AX + B$.

> [!resposta] Ver a resposta
>
> $(I - A)X = B$: $X = (I - A)^{-1}B$.

**3.** Isole: $(AX)^T = B$.

> [!resposta] Ver a resposta
>
> $AX = B^T$: $X = A^{-1}B^T$.
