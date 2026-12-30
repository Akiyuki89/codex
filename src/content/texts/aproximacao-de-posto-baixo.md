> [!definicao]
>
> Corte a [SVD](/conceitos/decomposicao-em-valores-singulares) depois de $k$ camadas:

$$
A_k = \sigma_1\vec{u}_1\vec{v}_1^{\,T} + \dots + \sigma_k\vec{u}_k\vec{v}_k^{\,T}
$$

**Teorema de Eckart-Young:** entre **todas** as matrizes de posto $k$, essa é a mais próxima de $A$.

> [!analogia] O resumo do filme
>
> Em uma frase, você conta o essencial. Em três, já dá para entender a história. Em trinta, tem todos os detalhes. Cada frase a mais acrescenta **menos** que a anterior. A SVD escreve o melhor resumo de uma frase, o melhor de duas, o melhor de três, sem precisar recomeçar.

```figura
titulo: Uma nuvem quase em linha
plano: -5 5 -3.6 3.6
altura: igual
passo: Cada ponto é uma linha da tabela.
ponto verde: -4 -2.3
ponto verde: -2.5 -0.9
ponto verde: -1 -0.8
ponto verde: 0.5 0.6
ponto verde: 1.5 0.4
ponto verde: 2.5 1.6
ponto verde: 3 1.4
passo: Posto 1: todos em uma reta só. Um número por ponto, em vez de dois.
segmento neutro: -5 -2.6 5 2.6
ponto neutro: -4 -2.3
ponto neutro: -2.5 -0.9
ponto neutro: -1 -0.8
ponto neutro: 0.5 0.6
ponto neutro: 1.5 0.4
ponto neutro: 2.5 1.6
ponto neutro: 3 1.4
ponto ambar: -4.091 -2.127
ponto ambar: -2.336 -1.215
ponto ambar: -1.115 -0.58
ponto ambar: 0.639 0.332
ponto ambar: 1.344 0.699
ponto ambar: 2.623 1.364
ponto ambar: 2.934 1.526
```

## Passo a passo

**A de [antes](/conceitos/calcular-uma-svd), $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$, com $\sigma = 3\sqrt{5}$ e $\sqrt{5}$. A melhor de posto 1:**

### 1. A primeira camada

$3\sqrt{5} \cdot \frac{1}{\sqrt{10}}(1, 3) \cdot \frac{1}{\sqrt{2}}(1, 1)$

### 2. Multiplique

$A_1 = \begin{pmatrix} 1,5 & 1,5 \\ 4,5 & 4,5 \end{pmatrix}$

### 3. Erro

$A - A_1 = \begin{pmatrix} 1,5 & -1,5 \\ -0,5 & 0,5 \end{pmatrix}$

### 4. Tamanho do erro

$\sqrt{2,25 + 2,25 + 0,25 + 0,25} = \sqrt{5} = \sigma_2$ ✓

## Quanto se perde

$$
\text{fração guardada} = \frac{\sigma_1^2 + \dots + \sigma_k^2}{\sigma_1^2 + \dots + \sigma_n^2}
$$

No exemplo, $\frac{45}{50} = 90\%$ com uma camada só. Para escolher $k$, desenhe os $\sigma$ em ordem: costuma haver um **cotovelo**, onde param de cair depressa.

## Quanto se ganha

Uma $m \times n$ guarda $mn$ números. Com $k$ camadas, são $k(m + n + 1)$.

| $1000 \times 1000$ | Números |
| --- | --- |
| inteira | 1.000.000 |
| $k = 50$ | 100.050 |
| $k = 10$ | 20.010 |

> [!nao] Nem toda matriz se resume
>
> Uma tabela de números sorteados tem os $\sigma$ quase iguais. Cortar metade perde metade. Só se resume o que tem **padrão**. E a identidade é o pior caso: todos os $\sigma$ valem 1.

> [!sim] Por que dados reais têm posto baixo
>
> As notas que um milhão de pessoas dá a filmes parecem uma tabela enorme. Mas o gosto depende de poucas coisas: gosta de ação, de romance, de filme antigo. Umas vinte dessas explicam quase tudo.

## Onde está

- **Limpar ruído:** o padrão fica nas primeiras camadas; o chiado se espalha pelas últimas.
- **[Imagens](/conceitos/comprimir-imagem-com-svd)** e **[recomendações](/conceitos/sistemas-de-recomendacao-com-matrizes)**.
- **LoRA:** para ajustar um modelo de linguagem gigante, em vez de mudar a matriz inteira, aprende-se uma correção de posto 8 ou 16. Cabe em um computador comum.

## Treine

**1.** $\sigma = 10, 5, 1$. Fração guardada com $k = 2$?

> [!resposta] Ver a resposta
>
> $\frac{125}{126} \approx 99,2\%$.

**2.** Erro de $A_1$ nesse caso, na soma dos quadrados?

> [!resposta] Ver a resposta
>
> $\sqrt{25 + 1} \approx 5,1$.

**3.** Melhor posto 1 de $\begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 5 & 0 \\ 0 & 0 \end{pmatrix}$.
