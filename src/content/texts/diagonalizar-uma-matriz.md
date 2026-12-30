> [!definicao]
>
> **Diagonalizar** $A$ é achar $P$ e $D$ com $A = PDP^{-1}$. As colunas de $P$ são autovetores e a diagonal de $D$ tem os autovalores, **na mesma ordem**.

> [!analogia] Traduzir, resolver, traduzir de volta
>
> Você tem uma conta em chinês. Traduz para o português ($P^{-1}$), faz a conta, que em português é fácil ($D$), e traduz a resposta de volta ($P$). O resultado é o mesmo que ter feito tudo em chinês. A língua fácil é a [base](/conceitos/mudanca-de-base) dos autovetores.

```figura
titulo: O caminho pelos autovetores
plano: -1.4 7 -3 5.4
altura: igual
passo: O vetor (3, 0) partido nas duas direções próprias.
segmento neutro: -1.4 -1.4 5.4 5.4
segmento neutro: -1 2 1.5 -3
seta ambar: 0 0 3 0 | w @ 2.9 0.5
seta verde: 0 0 2 2
seta lilas: 0 0 1 -2
passo: Cada pedaço estica pelo seu autovalor: 5 e 2 (aqui, tudo pela metade para caber).
segmento neutro: -1.4 -1.4 5.4 5.4
segmento neutro: -1 2 1.5 -3
seta verde: 0 0 5 5 | 5 @ 3.6 4.4
seta lilas: 0 0 1 -2 | 2 @ 0.3 -2
passo: Some de volta: é a metade de Aw.
seta neutro: 0 0 5 5
seta neutro: 0 0 1 -2
seta ambar: 0 0 6 3 | Aw/2 @ 6.2 3.6
```

## Passo a passo

**$A = \begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.**

### 1. Autovalores

$\lambda^2 - 7\lambda + 10 = 0$: $5$ e $2$

### 2. Autovetores

$5$: $(1, 1)$. $2$: $(1, -2)$

### 3. Monte

$P = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}$, $D = \begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}$

### 4. Confira AP = PD

os dois dão $\begin{pmatrix} 5 & 2 \\ 5 & -4 \end{pmatrix}$ ✓

> [!sim] Não inverta para conferir
>
> $A = PDP^{-1}$ é o mesmo que $AP = PD$, desde que $P$ tenha inversa. Uma multiplicação de cada lado e pronto. Calcule $P^{-1}$ só se for usar.

## Por que funciona

A coluna 1 de $AP$ é $A\vec{v}_1 = \lambda_1\vec{v}_1$. A coluna 1 de $PD$ é $\lambda_1$ vezes a coluna 1 de $P$. São iguais por definição de autovetor. O teorema inteiro é essa linha.

> [!nao] Ordem trocada
>
> Pôr $5$ primeiro em $D$ e o autovetor do $2$ primeiro em $P$ dá outra matriz. As duas listas andam **de mãos dadas**.

> [!nao] Do lado certo
>
> Alguns livros escrevem $D = P^{-1}AP$. É a mesma igualdade. O que não se pode é escrever $A = P^{-1}DP$.

## Uma 3×3 com repetido

**$A = \begin{pmatrix} 3 & 1 & 1 \\ 0 & 2 & 0 \\ 1 & 1 & 3 \end{pmatrix}$:** já vimos em [autoespaços](/conceitos/autoespacos-e-multiplicidade) que $2$ tem duas direções e $4$ tem uma.

$$
P = \begin{pmatrix} 1 & 1 & 1 \\ -1 & 0 & 0 \\ 0 & -1 & 1 \end{pmatrix}
$$

$$
D = \begin{pmatrix} 2 & 0 & 0 \\ 0 & 2 & 0 \\ 0 & 0 & 4 \end{pmatrix}
$$

## O que se ganha

- [Potências](/conceitos/potencias-de-matrizes): $A^{100} = PD^{100}P^{-1}$.
- [Exponencial](/conceitos/exponencial-de-uma-matriz): $e^A = Pe^DP^{-1}$.
- Raiz quadrada: $\sqrt{A} = P\sqrt{D}P^{-1}$.
- [Equações diferenciais](/conceitos/sistemas-de-equacoes-diferenciais): cada variável nova se resolve sozinha.

Em todas, a conta difícil é feita **só na diagonal**.

## Montar ao contrário

Quer uma matriz com autovalores 3 e $-1$ nas direções $(1, 1)$ e $(1, 2)$? Escolha $P$ e $D$ e multiplique:

$$
\begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}\begin{pmatrix} 3 & 0 \\ 0 & -1 \end{pmatrix}\begin{pmatrix} 2 & -1 \\ -1 & 1 \end{pmatrix}
$$

$$
= \begin{pmatrix} 7 & -4 \\ 8 & -5 \end{pmatrix}
$$

É assim que se inventam exercícios de prova.

## Treine

**1.** Diagonalize $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $D$ com $3, 1$; $P = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}$.

**2.** Diagonalize $\begin{pmatrix} 1 & 3 \\ 0 & 4 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $1$: $(1, 0)$; $4$: $(1, 1)$. $P = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$.

**3.** Troquei $(1, 1)$ por $(-3, -3)$ em $P$. Ainda vale?

> [!resposta] Ver a resposta
>
> **Sim**: continua autovetor.
