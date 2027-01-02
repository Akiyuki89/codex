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

A última, passo a passo:

```conta
Isolar $X$ em $AXB = C$
A^{-1}(AXB) = A^{-1}C | multiplique os dois lados por $A^{-1}$, pela **esquerda**
XB = A^{-1}C | $A^{-1}A = I$, e a identidade some
(XB)B^{-1} = A^{-1}C\,B^{-1} | agora por $B^{-1}$, pela **direita**
X = A^{-1}CB^{-1} | $BB^{-1} = I$ também some
```

```conta
As duas “divisões” dão resultados diferentes
A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} \quad B = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} | duas matrizes; $A^{-1}$ troca o sinal do canto
A^{-1}B = \begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ 1 & 1 \end{pmatrix} | a inversa pela esquerda
BA^{-1} = \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} \begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & -1 \\ 1 & 0 \end{pmatrix} | a inversa pela direita: outra matriz
```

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

---

```conta
Os produtos dos passos 3 e 4
X = \begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix} \begin{pmatrix} 4 & 1 \\ 11 & 3 \end{pmatrix} | a inversa entra pela esquerda
= \begin{pmatrix} 12-11 & 3-3 \\ -20+22 & -5+6 \end{pmatrix} | linha com coluna
= \begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix} | este é o $X$
AX = \begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix} \begin{pmatrix} 1 & 0 \\ 2 & 1 \end{pmatrix} = \begin{pmatrix} 4 & 1 \\ 11 & 3 \end{pmatrix} | $2 + 2$, $0 + 1$, $5 + 6$ e $0 + 3$
AX + B = \begin{pmatrix} 4+1 & 1+0 \\ 11+0 & 3+1 \end{pmatrix} = \begin{pmatrix} 5 & 1 \\ 11 & 4 \end{pmatrix} | deu o $C$ do enunciado
```

## Pôr em evidência

$$
AX + 3X = B \;\Rightarrow\; (A + 3I)X = B
$$

O número 3 precisa virar $3I$. E o $X$ tem de estar **do mesmo lado** nos dois termos.

```conta
Por que aparece o $3I$
3X = 3(IX) = (3I)X | a identidade não muda o $X$, e o 3 passeia
AX + 3X = AX + (3I)X | agora os dois termos são matriz vezes $X$
= (A + 3I)X | a distributiva, lida ao contrário
A = \begin{pmatrix} 1 & 2 \\ 0 & 4 \end{pmatrix}: \; A + 3I = \begin{pmatrix} 4 & 2 \\ 0 & 7 \end{pmatrix} | o 3 entra só na diagonal
```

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

```conta
Produtos iguais, matrizes diferentes
\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix} \begin{pmatrix} 3 & 5 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} 3 & 5 \\ 0 & 0 \end{pmatrix} | a linha de baixo foi apagada
\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix} \begin{pmatrix} 3 & 5 \\ 8 & 9 \end{pmatrix} = \begin{pmatrix} 3 & 5 \\ 0 & 0 \end{pmatrix} | o mesmo resultado, com outra matriz
```

## Equações com quadrado

$X^2 = I$: na escola, $x = \pm 1$. Em $2 \times 2$ há **infinitas** soluções: $I$, $-I$, todos os espelhos e outras.

```conta
Onde a conta da escola quebra
X^2 - I = (X - I)(X + I) = 0 | fatorar pode, porque $X$ e $I$ comutam
\text{produto zero não obriga}\allowbreak \text{ um fator zero} | com números obrigaria; com matrizes, não
X = \begin{pmatrix} 3 & -4 \\ 2 & -3 \end{pmatrix} | uma que não é $I$ nem $-I$
X^2 = \begin{pmatrix} 9-8 & -12+12 \\ 6-6 & -8+9 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | e mesmo assim o quadrado é a identidade
X = \begin{pmatrix} a & b \\ c & -a \end{pmatrix}, \; a^2 + bc = 1 | toda matriz assim serve: escolha $a$ e $b$ e ache $c$
```

Matrizes não obedecem “um polinômio de grau 2 tem no máximo duas raízes”.

## Treine

**1.** Isole $X$: $A(X + B) = C$.

> [!resposta] Ver a resposta
>
> Tire o $A$ pela esquerda: $X + B = A^{-1}C$.
>
> Passe o $B$: **$X = A^{-1}C - B$**.

**2.** Isole: $X = AX + B$.

> [!resposta] Ver a resposta
>
> Junte os $X$: $X - AX = B$.
>
> Como $X = IX$, ponha em evidência pela direita: $(I - A)X = B$.
>
> **$X = (I - A)^{-1}B$**, se essa inversa existir.

**3.** Isole: $(AX)^T = B$.

> [!resposta] Ver a resposta
>
> Transponha os dois lados: $\left((AX)^T\right)^T = B^T$, ou seja, $AX = B^T$.
>
> Tire o $A$ pela esquerda: **$X = A^{-1}B^T$**.
