> [!definicao]
>
> Na **convenção de Einstein**, índice **repetido** em um produto quer dizer **some por ele**, e o $\sum$ não se escreve:

$$
a_ib_i \;\text{ significa }\; \sum_i a_ib_i
$$

> [!analogia] O encaixe do Lego
>
> Cada peça tem pinos com cores. Dois pinos da **mesma cor** se encaixam e desaparecem dentro da montagem. Os que não têm par ficam para fora, e são por onde a peça final se liga ao resto. Índices repetidos se encaixam; os livres são o formato do que sobrou.

```figura
titulo: O índice j se encaixa e some
plano: -0.4 10.6 -0.6 3.8
altura: igual
eixos: nenhum
passo: A tem pinos i e j. B tem j e k.
retangulo verde: 1.4 1 2 1.6 | A
retangulo lilas: 6.6 1 2 1.6 | B
segmento neutro: 0.4 1.8 1.4 1.8 | i @ 0.4 2.3
segmento ambar: 3.4 1.8 4.4 1.8 | j @ 4.4 2.3
segmento ambar: 5.6 1.8 6.6 1.8 | j @ 5.6 2.3
segmento neutro: 8.6 1.8 9.6 1.8 | k @ 9.6 2.3
passo: Encaixados: j some, ficam i e k. É o produto AB.
retangulo verde: 2.4 1 2 1.6 | A
retangulo lilas: 5.6 1 2 1.6 | B
segmento neutro: 1.4 1.8 2.4 1.8 | i @ 1.4 2.3
segmento ambar: 4.4 1.8 5.6 1.8 | j @ 5 2.3
segmento neutro: 7.6 1.8 8.6 1.8 | k @ 8.6 2.3
```

## O dicionário

| Escrita | É |
| --- | --- |
| $a_ib_i$ | produto escalar |
| $a_ib_j$ | [produto externo](/conceitos/produto-tensorial), uma matriz |
| $A_{ij}x_j$ | matriz vezes vetor |
| $A_{ij}B_{jk}$ | produto de matrizes |
| $A_{ii}$ | [traço](/conceitos/traco-de-uma-matriz) |
| $A_{ij}B_{ij}$ | soma de $A \odot B$ |
| $x_iA_{ij}x_j$ | [forma quadrática](/conceitos/formas-quadraticas) |

## Ler uma expressão

**$y_i = A_{ij}B_{jk}x_k$.**

### 1. Livres

só $i$: a resposta é um **vetor**

### 2. Repetidos

$j$ e $k$: duas somas

### 3. Traduza

$\vec{y} = AB\vec{x}$

**Com números:** $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$, $B = \begin{pmatrix} 3 & 0 \\ 1 & 1 \end{pmatrix}$ e $\vec{x} = (1, 2)$.

```conta
Abrir $y_1 = A_{1j}B_{jk}x_k$
j, k \in \{1, 2\} | dois índices repetidos, dois valores cada: **quatro** parcelas
A_{11}B_{11}x_1 = 1 \cdot 3 \cdot 1 = 3 | $j = 1$, $k = 1$
A_{11}B_{12}x_2 = 1 \cdot 0 \cdot 2 = 0 | $j = 1$, $k = 2$
A_{12}B_{21}x_1 = 2 \cdot 1 \cdot 1 = 2 | $j = 2$, $k = 1$
A_{12}B_{22}x_2 = 2 \cdot 1 \cdot 2 = 4 | $j = 2$, $k = 2$
y_1 = 3 + 0 + 2 + 4 = 9 | some tudo
```

Pelas matrizes: $B\vec{x} = (3, 3)$ e $A(3, 3) = (9, 3)$. A primeira casa é 9 ✓.

> [!nao] Três vezes é proibido
>
> $a_ib_ic_i$ não tem sentido na convenção: o índice encaixa **em par**. Se quer mesmo essa soma, escreva o $\sum$.

> [!nao] Os livres têm de bater
>
> $A_{ij} = B_{ik}$ está errado: à esquerda sobra $j$, à direita $k$. É a conferência de unidades desta notação, e pega quase todo erro.

## Provas em uma linha

**O traço de $AB$ é o de $BA$:**

```conta
O traço não liga para a ordem
\operatorname{tr}(AB) = (AB)_{ii} | traço: o mesmo índice nas duas pontas
= A_{ij}B_{ji} | abra o produto: soma em $j$
= B_{ji}A_{ij} | são **números**, e números comutam
= (BA)_{jj} = \operatorname{tr}(BA) | agora o $i$ está no meio, encaixado: é o produto $BA$
```

**A transposta do produto:**

```conta
Por que a ordem inverte
\left((AB)^T\right)_{ik} = (AB)_{ki} | transpor é trocar os índices
= A_{kj}B_{ji} | abra o produto
= (A^T)_{jk}(B^T)_{ij} | troque os índices de cada uma, com a transposta
= (B^T)_{ij}(A^T)_{jk} | números comutam: ponha os $j$ lado a lado
= (B^TA^T)_{ik} | é o produto na ordem **inversa**
```

**A soma dos quadrados:** $A_{ij}A_{ij} = (A^T)_{ji}A_{ij} = (A^TA)_{jj} = \operatorname{tr}(A^TA)$.

Confira a primeira com $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ e $B = \begin{pmatrix} 5 & -6 \\ 7 & 8 \end{pmatrix}$. A diagonal de $AB$ é $5 + 14 = 19$ e $-18 + 32 = 14$. A de $BA$ é $5 - 18 = -13$ e $14 + 32 = 46$. As duas somam 33 ✓.

## Dois símbolos de apoio

- **Delta de Kronecker:** $\delta_{ij}$ vale 1 se $i = j$ e 0 se não. É a identidade. Ele **troca** índices: $\delta_{ij}x_j = x_i$.
- **Símbolo de Levi-Civita:** $\varepsilon_{ijk}$ vale $+1$, $-1$ ou 0 conforme a ordem de $1, 2, 3$. Com ele, $(\vec{a} \times \vec{b})_i = \varepsilon_{ijk}a_jb_k$.

```conta
Os dois símbolos em ação
\delta_{2j}x_j = 0 \cdot x_1 + 1 \cdot x_2 + 0 \cdot x_3 | com $i = 2$: só sobrevive o termo em que $j = 2$
= x_2 | o índice $j$ foi **trocado** por 2
(\vec{a} \times \vec{b})_1 = \varepsilon_{123}a_2b_3 + \varepsilon_{132}a_3b_2 | com $i = 1$, só contam $j$ e $k$ iguais a 2 e 3
= a_2b_3 - a_3b_2 | $1, 2, 3$ está na ordem: $+1$; $1, 3, 2$ tem uma troca: $-1$
(1, 2, 3) \times (4, 5, 6):\; 2 \cdot 6 - 3 \cdot 5 = -3 | a primeira casa do produto vetorial, com números
```

## O einsum

Nas bibliotecas de inteligência artificial, escreve-se só a receita dos índices:

| Receita | Faz |
| --- | --- |
| $ij,\, jk \to ik$ | produto de matrizes |
| $ii \to$ (nada) | traço |
| $ij \to ji$ | transposta |
| $bij,\, bjk \to bik$ | um produto para cada item do lote |

A última seria um laço chato em outra notação. Aqui, o $b$ aparece nos dois lados **e** na saída, então não é somado: só acompanha.

> [!sim] Ordem e custo
>
> A receita diz **o quê**, e não em que ordem. Com três ou mais fatores, a ordem muda o preço, como em [multiplicar mais rápido](/conceitos/multiplicar-matrizes-mais-rapido). As bibliotecas têm uma opção para procurar a melhor.

> [!atencao] Em cima e embaixo
>
> Na física, há índices em cima, $v^i$, e embaixo, $w_i$, e só se soma um de cada. É para lembrar que [vetores e funcionais](/conceitos/funcionais-lineares-e-espaco-dual) mudam de base de jeitos opostos. Em base ortonormal, não faz diferença.

## Treine

**1.** $\delta_{ii}$ em 3D.

> [!resposta] Ver a resposta
>
> Índice repetido: some. $\delta_{11} + \delta_{22} + \delta_{33} = 1 + 1 + 1 =$ **$3$**.

**2.** Escreva $\operatorname{tr}(ABC)$.

> [!resposta] Ver a resposta
>
> $(ABC)_{i\ell} = A_{ij}B_{jk}C_{k\ell}$.
>
> No traço, a última letra é igual à primeira: **$A_{ij}B_{jk}C_{ki}$**.

**3.** $x_ix_jA_{ij}$ é número, vetor ou matriz?

> [!resposta] Ver a resposta
>
> $i$ e $j$ aparecem duas vezes cada: os dois são somados.
>
> Não sobra índice livre: é um **número**, a forma quadrática $\vec{x}^{\,T}A\vec{x}$.
