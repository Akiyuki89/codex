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

A multiplicação do passo 2, aberta:

```conta
Da camada para a tabela
\frac{3\sqrt{5}}{\sqrt{10} \cdot \sqrt{2}} = \frac{3\sqrt{5}}{\sqrt{20}} | junte os números soltos
= \frac{3\sqrt{5}}{2\sqrt{5}} = 1,5 | $\sqrt{20} = \sqrt{4 \cdot 5} = 2\sqrt{5}$, e a raiz cancela
\begin{pmatrix} 1 \\ 3 \end{pmatrix}\begin{pmatrix} 1 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 1 \\ 3 & 3 \end{pmatrix} | coluna vezes linha: cada número da coluna multiplica a linha toda
A_1 = 1,5\begin{pmatrix} 1 & 1 \\ 3 & 3 \end{pmatrix} = \begin{pmatrix} 1,5 & 1,5 \\ 4,5 & 4,5 \end{pmatrix} | multiplique casa por casa
```

Será mesmo a melhor? Compare com outro palpite de posto 1: guardar só a linha de baixo, $\begin{pmatrix} 0 & 0 \\ 4 & 5 \end{pmatrix}$. O erro é a linha perdida, $(3, 0)$, de tamanho **3**. O da SVD é $\sqrt{5} \approx$ **2,24**, menor.

```conta
Por que o erro é o que foi apagado
A - A_k = \sigma_{k+1}\vec{u}_{k+1}\vec{v}_{k+1}^{\,T} + \dots + \sigma_n\vec{u}_n\vec{v}_n^{\,T} | tire de $A$ as $k$ camadas guardadas: sobram as outras
\text{valores singulares do erro: }\allowbreak \sigma_{k+1}, \dots, \sigma_n | o que sobrou já está escrito em forma de SVD
\lVert A - A_k\rVert^2 = \sigma_{k+1}^2 + \dots + \sigma_n^2 | a soma dos quadrados das casas é a soma dos $\sigma^2$
\lVert A - A_1\rVert^2 = 5 | no exemplo, sobrou só $\sigma_2^2 = (\sqrt{5})^2$
```

## Quanto se perde

$$
\text{fração guardada} = \frac{\sigma_1^2 + \dots + \sigma_k^2}{\sigma_1^2 + \dots + \sigma_n^2}
$$

```conta
A fração guardada, no exemplo
\sigma_1^2 = (3\sqrt{5})^2 = 9 \cdot 5 = 45 | o que fica
\sigma_1^2 + \sigma_2^2 = 45 + 5 = 50 | o total
\frac{45}{50} = 0,90 = 90\% | com uma camada só
```

Para escolher $k$, desenhe os $\sigma$ em ordem: costuma haver um **cotovelo**, onde param de cair depressa.

## Quanto se ganha

Uma $m \times n$ guarda $mn$ números. Cada camada precisa de uma coluna $\vec{u}$ ($m$ números), uma linha $\vec{v}$ ($n$ números) e um $\sigma$. Com $k$ camadas, são $k(m + n + 1)$. Para $k = 50$ em $1000 \times 1000$: $50 \cdot (1000 + 1000 + 1) = 50 \cdot 2001 = 100.050$.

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
> Guardado: $10^2 + 5^2 = 125$.
>
> Total: $125 + 1^2 = 126$.
>
> $\frac{125}{126} \approx$ **$99,2\%$**.

**2.** Erro de $A_1$ nesse caso, na soma dos quadrados?

> [!resposta] Ver a resposta
>
> Com $k = 1$, foram apagados $5$ e $1$.
>
> $\sqrt{5^2 + 1^2} = \sqrt{26} \approx$ **$5,1$**.

**3.** Melhor posto 1 de $\begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> A matriz já é diagonal: $\sigma_1 = 5$ e $\sigma_2 = 2$. Guarde o maior e apague o outro.
>
> $$
> \begin{pmatrix} 5 & 0 \\ 0 & 0 \end{pmatrix}
> $$
>
> O erro é $2$, o valor apagado.
