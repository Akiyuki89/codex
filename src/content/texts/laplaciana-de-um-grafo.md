> [!definicao]
>
> A **laplaciana** de um grafo é $L = D - A$: $D$ é a diagonal com o número de vizinhos de cada ponto, e $A$ a [matriz de adjacência](/conceitos/matriz-de-adjacencia).

$$
\vec{x}^{\,T}L\vec{x} = \sum_{\text{ligações } i - j} (x_i - x_j)^2
$$

> [!analogia] A fofoca e a discordância
>
> Cada pessoa da rede tem uma opinião, um número. A laplaciana mede o **desconforto**: soma, para cada par de amigos, o quadrado da diferença. Se todos pensam igual, desconforto zero. Se a rede são dois grupos mal ligados, cada grupo pode ter a sua opinião com **pouco** desconforto. É assim que ela enxerga os grupos.

```figura
titulo: O segundo autovetor parte a rede
plano: -0.6 9.4 -0.8 4.8
altura: igual
eixos: nenhum
passo: Seis pessoas, sete amizades.
segmento neutro: 1 0.6 1 3.4
segmento neutro: 1 0.6 3 2
segmento neutro: 1 3.4 3 2
segmento neutro: 3 2 6 2
segmento neutro: 6 2 8 0.6
segmento neutro: 6 2 8 3.4
segmento neutro: 8 0.6 8 3.4
disco neutro: 1 0.6 0.4 | 1
disco neutro: 1 3.4 0.4 | 2
disco neutro: 3 2 0.4 | 3
disco neutro: 6 2 0.4 | 4
disco neutro: 8 0.6 0.4 | 5
disco neutro: 8 3.4 0.4 | 6
passo: Positivos de um lado, negativos do outro: o corte passa pela ligação fraca.
segmento neutro: 1 0.6 1 3.4
segmento neutro: 1 0.6 3 2
segmento neutro: 1 3.4 3 2
segmento erro: 3 2 6 2
segmento neutro: 6 2 8 0.6
segmento neutro: 6 2 8 3.4
segmento neutro: 8 0.6 8 3.4
disco verde: 1 0.6 0.4 | 1
disco verde: 1 3.4 0.4 | 2
disco verde: 3 2 0.4 | 3
disco lilas: 6 2 0.4 | 4
disco lilas: 8 0.6 0.4 | 5
disco lilas: 8 3.4 0.4 | 6
tracejado ambar: 4.5 0 4.5 4
```

```conta
Por que a laplaciana soma diferenças
\vec{x}^{\,T}L\vec{x} = \vec{x}^{\,T}D\vec{x} - \vec{x}^{\,T}A\vec{x} | troque $L$ por $D - A$
\vec{x}^{\,T}D\vec{x} = \sum_i d_ix_i^2 | $D$ é diagonal: só quadrados
= \sum_{i - j} (x_i^2 + x_j^2) | cada ligação põe um quadrado de cada ponta: $x_i^2$ aparece $d_i$ vezes
\vec{x}^{\,T}A\vec{x} = \sum_{i - j} 2x_ix_j | cada ligação aparece duas vezes em $A$: $(i, j)$ e $(j, i)$
\vec{x}^{\,T}L\vec{x} = \sum_{i - j} (x_i^2 + x_j^2 - 2x_ix_j) | junte, ligação por ligação
= \sum_{i - j} (x_i - x_j)^2 | é o quadrado da diferença
```

```conta
Na fila $1 - 2 - 3$, com opiniões $(1, 4, 2)$
L = \begin{pmatrix} 1 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 1 \end{pmatrix} | o do meio tem 2 vizinhos; os das pontas, 1
L\vec{x} = (-3,\; 5,\; -2) | $1 - 4$; $-1 + 8 - 2$; $-4 + 2$
\vec{x} \cdot L\vec{x} = -3 + 20 - 4 = 13 | pela matriz
(1 - 4)^2 + (4 - 2)^2 = 9 + 4 = 13 | pelas ligações: o mesmo número
```

## Montar

Para a rede da figura:

$$
L = \begin{pmatrix} 2 & -1 & -1 & 0 & 0 & 0 \\ -1 & 2 & -1 & 0 & 0 & 0 \\ -1 & -1 & 3 & -1 & 0 & 0 \\ 0 & 0 & -1 & 3 & -1 & -1 \\ 0 & 0 & 0 & -1 & 2 & -1 \\ 0 & 0 & 0 & -1 & -1 & 2 \end{pmatrix}
$$

Toda linha soma **zero**. Então $L$ vezes $(1, \dots, 1)$ dá zero: opinião única, desconforto nenhum.

## O que os autovalores contam

$L$ é simétrica e [semidefinida](/conceitos/matrizes-positivas-definidas): autovalores reais, $\geq 0$.

- **Zero** sempre está lá. Aparece uma vez para cada **pedaço** separado da rede. O motivo: $\vec{x}^{\,T}L\vec{x} = 0$ só se toda ligação tem $x_i = x_j$, ou seja, opinião constante dentro de cada pedaço, e livre de um pedaço para outro.
- O **segundo** diz quão bem ligada ela é. Perto de zero: há um gargalo.

**Na figura:** o segundo autovalor é $\frac{5 - \sqrt{17}}{2} \approx 0,44$, com autovetor $(1;\; 1;\; 0,56;\; -0,56;\; -1;\; -1)$.

```conta
Achar esse autovetor
\vec{v} = (1, 1, c, -c, -1, -1) | a rede é simétrica: procure um vetor que troca de sinal de um lado para o outro
\text{linha 1: } 2 - 1 - c = 1 - c = \lambda | $L\vec{v} = \lambda\vec{v}$ na primeira casa
\text{linha 3: } -1 - 1 + 3c + c = 4c - 2 = \lambda c | na terceira casa; o $-1$ da ponte encontra $-c$
4c - 2 = (1 - c)c | troque $\lambda$ por $1 - c$
c^2 + 3c - 2 = 0 | passe tudo para um lado
c = \frac{-3 + \sqrt{17}}{2} \approx 0,56 | Bhaskara: $9 + 8 = 17$
\lambda = 1 - c = \frac{5 - \sqrt{17}}{2} \approx 0,44 | $1 = \frac{2}{2}$: $2 + 3 = 5$
```

Os três primeiros têm sinal de mais, os outros de menos. O corte passa na ligação $3 - 4$, exatamente a ponte. Esse autovetor se chama **vetor de Fiedler**.

## Agrupar qualquer coisa

O **agrupamento espectral**:

### 1. Ligue os parecidos

cada item aos seus vizinhos mais próximos

### 2. Monte L

e ache os primeiros autovetores

### 3. Use-os como coordenadas

cada item vira um ponto

### 4. Agrupe os pontos

ficaram bem separados

Funciona onde medir distância reta falha, como dois anéis, um dentro do outro.

> [!nao] O sinal global é arbitrário
>
> $-\vec{v}$ também é autovetor. Que grupo é o “positivo” não quer dizer nada. Só importa quem está **junto** de quem.

## Calor e vibração na rede

Trate cada ligação como um cano. O calor corre do quente para o frio: $\vec{x}\,' = -L\vec{x}$. Com dois pontos ligados, um a $10°$ e outro a $0°$, $L\vec{x} = (10, -10)$: o primeiro esfria a 10 por unidade de tempo, e o segundo esquenta na mesma medida, até os dois chegarem a $5°$. Com o tempo, tudo iguala, e a velocidade é o segundo autovalor: gargalo, demora. Trate cada ligação como uma **mola**, e os autovetores de $L$ são os [modos de vibração](/conceitos/modos-de-vibracao). O modo mais lento é o que balança os dois lados do gargalo em oposição: o vetor de Fiedler.

> [!sim] O nome vem do cálculo
>
> O laplaciano de uma função mede o quanto um ponto difere da média ao redor. $(L\vec{x})_i$ é exatamente isso: vizinhos vezes $x_i$, menos a soma dos vizinhos. Em uma grade, um é a versão com degraus do outro.

## Uma mágica final

Apague de $L$ uma linha e a coluna de mesmo número. O determinante do que sobra é a quantidade de **árvores geradoras** da rede: jeitos de ligar todos sem formar volta. Na figura: $9$, que é 3 jeitos de abrir cada triângulo, vezes a ponte obrigatória. É o teorema de Kirchhoff, achado estudando circuitos elétricos.

```conta
Conferindo em um triângulo
L = \begin{pmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{pmatrix} | cada ponto tem dois vizinhos
\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix} | apague a linha 1 e a coluna 1
\det = 4 - 1 = 3 | o determinante do que sobrou
3 | desenhando: tire uma das três ligações, e sobra uma árvore. São **3** jeitos
3 \cdot 1 \cdot 3 = 9 | na rede da figura: triângulo, ponte e triângulo
```

## Treine

**1.** Laplaciana de dois pontos ligados.

> [!resposta] Ver a resposta
>
> Cada ponto tem 1 vizinho: $D = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$ e $A = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.
>
> $$
> D - A = \begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix}
> $$

**2.** Autovalores $0, 0, 0, 2, 5$. Quantos pedaços tem a rede?

> [!resposta] Ver a resposta
>
> O zero aparece uma vez por pedaço. Aqui aparece três vezes: **três** pedaços.

**3.** Desconforto de $(1, 1, 0)$ em uma fila $1 - 2 - 3$.

> [!resposta] Ver a resposta
>
> Ligação $1 - 2$: $(1 - 1)^2 = 0$.
>
> Ligação $2 - 3$: $(1 - 0)^2 = 1$.
>
> Total: **$1$**.
