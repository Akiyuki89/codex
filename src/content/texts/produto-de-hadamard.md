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

## Uma ligação com o traço

$$
\text{soma de todas as casas de } A \odot B = \operatorname{tr}(A^TB)
$$

É o [produto interno](/conceitos/produto-interno) de matrizes. No exemplo: $6 + 0 + 7 + 8 = 21$, e $A^TB$ tem diagonal $13$ e $8$ ✓.

## Treine

**1.** $\begin{pmatrix} 1 & -2 \\ 3 & 0 \end{pmatrix} \odot \begin{pmatrix} 4 & 4 \\ 4 & 4 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 4 & -8 \\ 12 & 0 \end{pmatrix}$: o mesmo que $4A$.

**2.** $(2 \times 3) \odot (3 \times 2)$ existe?

> [!resposta] Ver a resposta
>
> **Não**: os formatos são diferentes.

**3.** $\begin{pmatrix} 7 & 9 \\ 2 & 5 \end{pmatrix} \odot I$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 7 & 0 \\ 0 & 5 \end{pmatrix}$.
