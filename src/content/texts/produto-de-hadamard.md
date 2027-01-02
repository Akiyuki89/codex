> [!definicao]
>
> O **produto de Hadamard** de duas matrizes do mesmo formato multiplica casa com casa:

$$
(A \odot B)_{ij} = a_{ij}\,b_{ij}
$$

> [!analogia] Lista de compras com preços
>
> Uma tabela tem as quantidades, outra os preços, nos mesmos lugares. Multiplicando casa com casa, sai a tabela dos **gastos**. Ninguém mistura a quantidade de arroz com o preço do sabão. Cada um no seu quadrado.

```figura
titulo: Cada casa cuida da sua
plano: -0.3 11.3 -0.9 3.9
altura: igual
eixos: nenhum
passo: Duas tabelas do mesmo formato.
retangulo neutro: 0 0 3 3
retangulo neutro: 4 0 3 3
retangulo verde: 0 1.5 1.5 1.5 | 2
retangulo verde: 1.5 1.5 1.5 1.5 | 5
retangulo verde: 0 0 1.5 1.5 | 1
retangulo verde: 1.5 0 1.5 1.5 | 4
retangulo lilas: 4 1.5 1.5 1.5 | 3
retangulo lilas: 5.5 1.5 1.5 1.5 | 0
retangulo lilas: 4 0 1.5 1.5 | 7
retangulo lilas: 5.5 0 1.5 1.5 | 2
passo: Mesma posição com mesma posição.
retangulo verde: 0 1.5 1.5 1.5 | 2
retangulo verde: 1.5 1.5 1.5 1.5 | 5
retangulo verde: 0 0 1.5 1.5 | 1
retangulo verde: 1.5 0 1.5 1.5 | 4
retangulo lilas: 4 1.5 1.5 1.5 | 3
retangulo lilas: 5.5 1.5 1.5 1.5 | 0
retangulo lilas: 4 0 1.5 1.5 | 7
retangulo lilas: 5.5 0 1.5 1.5 | 2
retangulo ambar: 8 1.5 1.5 1.5 | 6
retangulo ambar: 9.5 1.5 1.5 1.5 | 0
retangulo ambar: 8 0 1.5 1.5 | 7
retangulo ambar: 9.5 0 1.5 1.5 | 8
```

## Comparar com o produto comum

$$
A = \begin{pmatrix} 2 & 5 \\ 1 & 4 \end{pmatrix} \qquad B = \begin{pmatrix} 3 & 0 \\ 7 & 2 \end{pmatrix}
$$

### 1. Hadamard

$A \odot B = \begin{pmatrix} 6 & 0 \\ 7 & 8 \end{pmatrix}$

### 2. Comum

$AB = \begin{pmatrix} 41 & 10 \\ 31 & 8 \end{pmatrix}$

```conta
As duas contas, casa por casa
2 \cdot 3 = 6, \quad 5 \cdot 0 = 0, \quad 1 \cdot 7 = 7, \quad 4 \cdot 2 = 8 | Hadamard: cada número só encontra o do **mesmo lugar**
2 \cdot 3 + 5 \cdot 7 = 41 | comum: linha 1 de $A$ com coluna 1 de $B$
2 \cdot 0 + 5 \cdot 2 = 10 | linha 1 com coluna 2
1 \cdot 3 + 4 \cdot 7 = 31 | linha 2 com coluna 1
1 \cdot 0 + 4 \cdot 2 = 8 | linha 2 com coluna 2
```

São perguntas diferentes. O [comum](/conceitos/multiplicacao-de-matrizes) **encadeia** transformações. O de Hadamard **ajusta** números, um por um.

> [!nao] Hadamard não compõe
>
> Aplicar $B$ e depois $A$ em um vetor é $AB$. Usar $A \odot B$ no lugar é o erro mais comum de quem começa. Repare no símbolo: a bolinha avisa.

## Propriedades

| Fato | Vale? |
| --- | --- |
| $A \odot B = B \odot A$ | sim |
| distribui na soma | sim |
| neutro | a matriz de **uns**, e não $I$ |
| inverso | $\frac{1}{a_{ij}}$, se nenhuma casa é zero |

$A \odot I$ fica só com a **diagonal** de $A$.

Um teorema surpreendente, de Schur: se $A$ e $B$ são [positivas definidas](/conceitos/matrizes-positivas-definidas), $A \odot B$ também é.

```conta
Por que o teorema de Schur vale
B = \vec{v}_1\vec{v}_1^{\,T} + \vec{v}_2\vec{v}_2^{\,T} + \dots | toda positiva é soma de camadas assim: são as colunas de $L$, de Cholesky
\vec{x}^{\,T}(A \odot \vec{v}\vec{v}^{\,T})\vec{x} = \sum a_{ij}v_iv_jx_ix_j | abra a conta com uma camada só
= \sum a_{ij}(v_ix_i)(v_jx_j) | junte as letras de mesmo índice
= \vec{w}^{\,T}A\vec{w}, \quad \vec{w} = \vec{v} \odot \vec{x} | virou a forma quadrática de $A$, com outro vetor
\geq 0 | $A$ é positiva; somando todas as camadas, o total é maior que zero
```

**Com números:** $\begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix} \odot \begin{pmatrix} 3 & 2 \\ 2 & 3 \end{pmatrix} = \begin{pmatrix} 6 & 2 \\ 2 & 6 \end{pmatrix}$. Os cantos são $6 > 0$ e $36 - 4 = 32 > 0$: positiva definida ✓.

## Máscaras

Uma matriz só de 0 e 1 liga e desliga casas:

$$
\begin{pmatrix} 8 & 3 \\ 5 & 9 \end{pmatrix} \odot \begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 8 & 0 \\ 5 & 9 \end{pmatrix}
$$

- **Foto:** recortar uma pessoa do fundo é uma máscara. Escurecer as bordas é uma máscara de números entre 0 e 1.
- **Notas que faltam:** em [recomendação](/conceitos/sistemas-de-recomendacao-com-matrizes), o erro só conta onde há nota.
- **[Redes neurais](/conceitos/rede-neural-em-matrizes):** a derivada da ativação entra casa a casa, e portões decidem o que passa.

> [!sim] Diagonal faz o mesmo em vetores
>
> $\vec{u} \odot \vec{v}$ é o mesmo que $\operatorname{diag}(\vec{u})\,\vec{v}$. Isso permite trocar um Hadamard por um produto comum dentro de uma conta, e usar as regras de sempre.

```conta
Um exemplo com $\vec{u} = (2, 5)$ e $\vec{v} = (3, 4)$
\vec{u} \odot \vec{v} = (6, 20) | casa a casa
\begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}\begin{pmatrix} 3 \\ 4 \end{pmatrix} = \begin{pmatrix} 2 \cdot 3 + 0 \\ 0 + 5 \cdot 4 \end{pmatrix} | o mesmo $\vec{u}$, posto na diagonal
= \begin{pmatrix} 6 \\ 20 \end{pmatrix} | os zeros apagam a mistura: deu igual
```

## Uma ligação com o traço

$$
\text{soma de todas as casas de } A \odot B = \operatorname{tr}(A^TB)
$$

```conta
Por que o traço soma todas as casas
(A^TB)_{jj} = a_{1j}b_{1j} + a_{2j}b_{2j} + \dots | casa $j$ da diagonal: coluna $j$ de $A$ com coluna $j$ de $B$
\operatorname{tr}(A^TB) = \sum_j\sum_i a_{ij}b_{ij} | o traço soma a diagonal: passa por todas as colunas
= \text{soma das casas de } A \odot B | cada par $(i, j)$ apareceu uma vez
```

É o [produto interno](/conceitos/produto-interno) de matrizes. No exemplo: $6 + 0 + 7 + 8 = 21$. E a diagonal de $A^TB$ é $2 \cdot 3 + 1 \cdot 7 = 13$ e $5 \cdot 0 + 4 \cdot 2 = 8$, com $13 + 8 = 21$ ✓.

## Treine

**1.** $\begin{pmatrix} 1 & -2 \\ 3 & 0 \end{pmatrix} \odot \begin{pmatrix} 4 & 4 \\ 4 & 4 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $1 \cdot 4 = 4$, $-2 \cdot 4 = -8$, $3 \cdot 4 = 12$, $0 \cdot 4 = 0$.
>
> $$
> \begin{pmatrix} 4 & -8 \\ 12 & 0 \end{pmatrix}
> $$
>
> É o mesmo que $4A$.

**2.** $(2 \times 3) \odot (3 \times 2)$ existe?

> [!resposta] Ver a resposta
>
> **Não**: os formatos são diferentes.

**3.** $\begin{pmatrix} 7 & 9 \\ 2 & 5 \end{pmatrix} \odot I$.

> [!resposta] Ver a resposta
>
> Multiplique por $\begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$, casa a casa: $7 \cdot 1$, $9 \cdot 0$, $2 \cdot 0$, $5 \cdot 1$.
>
> $$
> \begin{pmatrix} 7 & 0 \\ 0 & 5 \end{pmatrix}
> $$
