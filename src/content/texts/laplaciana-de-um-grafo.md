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

## Montar

Para a rede da figura:

$$
L = \begin{pmatrix} 2 & -1 & -1 & 0 & 0 & 0 \\ -1 & 2 & -1 & 0 & 0 & 0 \\ -1 & -1 & 3 & -1 & 0 & 0 \\ 0 & 0 & -1 & 3 & -1 & -1 \\ 0 & 0 & 0 & -1 & 2 & -1 \\ 0 & 0 & 0 & -1 & -1 & 2 \end{pmatrix}
$$

Toda linha soma **zero**. Então $L$ vezes $(1, \dots, 1)$ dá zero: opinião única, desconforto nenhum.

## O que os autovalores contam

$L$ é simétrica e [semidefinida](/conceitos/matrizes-positivas-definidas): autovalores reais, $\geq 0$.

- **Zero** sempre está lá. Aparece uma vez para cada **pedaço** separado da rede.
- O **segundo** diz quão bem ligada ela é. Perto de zero: há um gargalo.

**Na figura:** o segundo autovalor é $\frac{5 - \sqrt{17}}{2} \approx 0,44$, com autovetor $(1;\; 1;\; 0,56;\; -0,56;\; -1;\; -1)$.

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

Trate cada ligação como um cano. O calor corre do quente para o frio: $\vec{x}\,' = -L\vec{x}$. Com o tempo, tudo iguala, e a velocidade é o segundo autovalor: gargalo, demora. Trate cada ligação como uma **mola**, e os autovetores de $L$ são os [modos de vibração](/conceitos/modos-de-vibracao). O modo mais lento é o que balança os dois lados do gargalo em oposição: o vetor de Fiedler.

> [!sim] O nome vem do cálculo
>
> O laplaciano de uma função mede o quanto um ponto difere da média ao redor. $(L\vec{x})_i$ é exatamente isso: vizinhos vezes $x_i$, menos a soma dos vizinhos. Em uma grade, um é a versão com degraus do outro.

## Uma mágica final

Apague de $L$ uma linha e a coluna de mesmo número. O determinante do que sobra é a quantidade de **árvores geradoras** da rede: jeitos de ligar todos sem formar volta. Na figura: $9$, que é 3 jeitos de abrir cada triângulo, vezes a ponte obrigatória. É o teorema de Kirchhoff, achado estudando circuitos elétricos.

## Treine

**1.** Laplaciana de dois pontos ligados.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 1 & -1 \\ -1 & 1 \end{pmatrix}$.

**2.** Autovalores $0, 0, 0, 2, 5$. Quantos pedaços tem a rede?

> [!resposta] Ver a resposta
>
> **Três**.

**3.** Desconforto de $(1, 1, 0)$ em uma fila $1 - 2 - 3$.

> [!resposta] Ver a resposta
>
> $0 + 1 = 1$.
