> [!definicao]
>
> **Decompor** é escrever $A$ como produto de matrizes fáceis. Cada decomposição facilita **uma** coisa. A escolha depende do formato da matriz e da pergunta.

> [!analogia] A caixa de ferramentas
>
> Chave de fenda, chave inglesa, martelo e a furadeira que faz de tudo. A furadeira é a SVD: resolve sempre, e gasta mais. Ninguém liga a furadeira para apertar um parafuso solto.

```figura
titulo: Mais poder, mais custo
plano: 0 10 0 7.4
altura: 280
eixos: nenhum
seta neutro: 0.6 0.6 9.6 0.6 | custo @ 9 1.1
seta neutro: 0.6 0.6 0.6 7 | alcance @ 1.6 6.8
disco verde: 2 1.8 0.28
disco verde: 3.4 2.8 0.28
disco lilas: 5 4 0.28
disco ambar: 7.4 4.6 0.28
disco ambar: 8.8 6.2 0.28
texto neutro: 3.3 1.5 | Cholesky
texto neutro: 4.1 2.6 | LU
texto neutro: 5.7 3.7 | QR
texto neutro: 7.4 3.7 | espectral
texto neutro: 8.8 5.4 | SVD
```

## A tabela

| Nome | Forma | Exige |
| --- | --- | --- |
| [LU](/conceitos/decomposicao-lu) | $PA = LU$ | quadrada |
| [Cholesky](/conceitos/decomposicao-de-cholesky) | $LL^T$ | simétrica positiva |
| [QR](/conceitos/decomposicao-qr) | $QR$ | nada |
| [diagonalização](/conceitos/diagonalizar-uma-matriz) | $PDP^{-1}$ | autovetores que cheguem |
| [espectral](/conceitos/teorema-espectral) | $QDQ^T$ | simétrica |
| [SVD](/conceitos/decomposicao-em-valores-singulares) | $U\Sigma V^T$ | nada |

## Pela pergunta

### 1. Resolver Ax = b?

Simétrica positiva: **Cholesky**. Outra quadrada: **LU**

### 2. Mais equações que letras?

**QR**. Se as colunas são quase dependentes, **SVD**

### 3. Repetir muitas vezes?

**Diagonalize**

### 4. Resumir, limpar, achar posto?

**SVD**

## O preço

Para $n \times n$, em número de contas:

| | Contas | Com $n = 1000$ |
| --- | --- | --- |
| Cholesky | $\frac{1}{3}n^3$ | 0,3 bilhão |
| LU | $\frac{2}{3}n^3$ | 0,7 bilhão |
| QR | $\frac{4}{3}n^3$ | 1,3 bilhão |
| SVD | da ordem de $20n^3$ | 20 bilhões |

Os números da última linha variam com o método. O que importa: todos crescem com $n^3$. Dobrar o tamanho custa **8 vezes** mais.

```conta
Por que dobrar o tamanho custa 8 vezes
\text{custo}(n) = c\,n^3 | $c$ é o número da tabela: $\frac{1}{3}$, $\frac{2}{3}$...
\text{custo}(2n) = c\,(2n)^3 = c \cdot 8n^3 | o expoente vale para o 2 também: $2^3 = 8$
\frac{\text{custo}(2n)}{\text{custo}(n)} = 8 | o $c\,n^3$ cancela, seja qual for a decomposição
```

> [!nao] Não calcule a inversa
>
> $A^{-1}\vec{b}$ custa o triplo de uma LU e erra mais. Fórmula com inversa, em um livro, quer dizer “resolva o sistema”.

> [!sim] Uma vez só
>
> Tem mil vetores $\vec{b}$ e uma $A$? Decomponha **uma** vez e reaproveite. A decomposição custa $n^3$, e cada $\vec{b}$ depois custa só $n^2$.

```conta
Quanto se economiza, com $n = 1000$ e mil vetores $\vec{b}$
\tfrac{2}{3}n^3 \approx 667 \text{ milhões} | uma LU
1000 \times 667 \text{ milhões} = 667 \text{ bilhões} | refazendo a LU para cada $\vec{b}$
2n^2 = 2 \text{ milhões} | descer e subir as duas escadas, para um $\vec{b}$
1000 \times 2 \text{ milhões} = 2 \text{ bilhões} | as escadas dos mil vetores
0,667 + 2 \approx 2,7 \text{ bilhões} | uma LU só, mais todas as escadas
\frac{667}{2,667} \approx 250 | **250 vezes** menos contas
```

## Todas são a mesma ideia

Triangular se resolve subindo a escada. Ortogonal se inverte virando a tabela. Diagonal se faz número por número. Toda decomposição escreve uma matriz difícil com essas **três peças fáceis**.

```conta
As três peças, com o mesmo lado direito $(4, 3)$
\begin{pmatrix} 2 & 0 \\ 0 & 5 \end{pmatrix}:\; x = \tfrac{4}{2} = 2,\; y = \tfrac{3}{5} = 0,6 | diagonal: uma divisão por letra
\begin{pmatrix} 2 & 1 \\ 0 & 3 \end{pmatrix}:\; y = 1,\; 2x + 1 = 4 \Rightarrow x = 1,5 | triangular: comece pela linha de uma letra só
\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}:\; \begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}\begin{pmatrix} 4 \\ 3 \end{pmatrix} = \begin{pmatrix} 3 \\ -4 \end{pmatrix} | ortogonal: multiplique pela transposta
```

## E quando a matriz é enorme

Com milhões de linhas e quase tudo zero, decompor enche a memória de números que antes eram zero. Aí se usam [métodos iterativos](/conceitos/metodos-iterativos-para-sistemas), que nunca mexem na matriz.

## Treine

**1.** 5000 medições e 6 incógnitas. Qual usar?

> [!resposta] Ver a resposta
>
> **QR**: são mínimos quadrados.

**2.** O mesmo circuito, com 300 tensões de entrada diferentes.

> [!resposta] Ver a resposta
>
> **LU** (ou Cholesky) uma vez, e reaproveitar.
>
> O circuito é a matriz $A$, que não muda. As 300 tensões são 300 vetores $\vec{b}$, e cada um custa só descer e subir as escadas.

**3.** Quero saber quantos fatores de verdade há em uma pesquisa de 40 perguntas.

> [!resposta] Ver a resposta
>
> **SVD**: conte os $\sigma$ grandes.
>
> Se saírem, por exemplo, $90, 60, 35, 4, 3, 3, \dots$, há três fatores de verdade, e o resto é ruído.
