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

> [!nao] Não calcule a inversa
>
> $A^{-1}\vec{b}$ custa o triplo de uma LU e erra mais. Fórmula com inversa, em um livro, quer dizer “resolva o sistema”.

> [!sim] Uma vez só
>
> Tem mil vetores $\vec{b}$ e uma $A$? Decomponha **uma** vez e reaproveite. A decomposição custa $n^3$, e cada $\vec{b}$ depois custa só $n^2$.

## Todas são a mesma ideia

Triangular se resolve subindo a escada. Ortogonal se inverte virando a tabela. Diagonal se faz número por número. Toda decomposição escreve uma matriz difícil com essas **três peças fáceis**.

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

**3.** Quero saber quantos fatores de verdade há em uma pesquisa de 40 perguntas.

> [!resposta] Ver a resposta
>
> **SVD**: conte os $\sigma$ grandes.
