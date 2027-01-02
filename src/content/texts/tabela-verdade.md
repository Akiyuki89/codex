> [!definicao]
>
> A **tabela-verdade** mostra o valor de uma fórmula em **todas** as combinações possíveis de V e F. Com $n$ letras, ela tem $2^n$ linhas.

> [!analogia] Provar todas as chaves
>
> Você tem uma porta e um molho de chaves. Pode adivinhar, ou pode testar **todas**, uma por uma. Demora um pouco, mas no fim você sabe com certeza. A tabela-verdade é o molho inteiro: nenhum caso escapa.

```figura
titulo: Cada letra nova dobra as linhas
plano: 0 9.6 0 6.6
altura: 270
eixos: nenhum
segmento neutro: 0.99 3.42 3.21 4.78
segmento neutro: 0.99 3.18 3.21 1.82
segmento neutro: 3.61 4.96 5.79 5.64
segmento neutro: 3.61 4.84 5.79 4.16
segmento neutro: 3.61 1.76 5.79 2.44
segmento neutro: 3.61 1.64 5.79 0.96
texto neutro: 1.92 4.39 | V
texto neutro: 2.28 2.79 | F
texto neutro: 4.6 5.62 | V
texto neutro: 4.8 4.82 | F
texto neutro: 4.6 2.42 | V
texto neutro: 4.8 1.62 | F
disco ambar: 0.8 3.3 0.22
disco neutro: 3.4 4.9 0.22
disco neutro: 3.4 1.7 0.22
disco verde: 6 5.7 0.22
disco verde: 6 4.1 0.22
disco verde: 6 2.5 0.22
disco verde: 6 0.9 0.22
texto ambar: 2 6.2 | P
texto ambar: 4.8 6.3 | Q
texto verde: 7.4 5.7 | V V
texto verde: 7.4 4.1 | V F
texto verde: 7.4 2.5 | F V
texto verde: 7.4 0.9 | F F
```

## O passo a passo

Vamos montar $(P \lor Q) \land \neg P$.

### 1. Liste as combinações

Duas letras, $2^2 = 4$ linhas. O truque para não esquecer nenhuma: na primeira coluna, metade V e metade F; na segunda, alterne.

### 2. Faça os pedaços de dentro

Uma coluna para $P \lor Q$ e uma para $\neg P$.

### 3. Junte

O “e” das duas colunas que você acabou de fazer.

$$
\begin{array}{cc|cc|c} P & Q & P \lor Q & \neg P & \text{os dois} \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \end{array}
$$

```conta
Uma linha inteira: $P = F$, $Q = V$
P \lor Q = F \lor V = V | basta um V no “ou”
\neg P = \neg F = V | o “não” troca F por V
V \land V = V | o “e” das duas colunas: as duas são V
```

```conta
Outra linha: $P = V$, $Q = V$
P \lor Q = V \lor V = V | o “ou” aceita os dois
\neg P = \neg V = F | o “não” troca V por F
V \land F = F | faltou um: o “e” dá F
```

## Ler o resultado

Só há um V, na linha $P$ falsa e $Q$ verdadeira. Faz sentido: “um dos dois é verdade, e não é o $P$”. Sobrou o $Q$.

## Quantas linhas

```conta
Por que são $2^n$ linhas
2 | com uma letra: V ou F
2 \cdot 2 = 4 | a segunda letra abre duas opções para **cada** linha que já havia
2 \cdot 2 \cdot 2 = 8 | a terceira dobra de novo
2^n | uma multiplicação por 2 para cada letra
2^{10} = 1.024 | dez letras já passam de mil linhas
```

| Letras | Linhas |
| --- | --- |
| 1 | 2 |
| 2 | 4 |
| 3 | 8 |
| 10 | 1.024 |
| 30 | mais de 1 bilhão |

> [!atencao] A tabela cresce depressa demais
>
> Com 3 letras, é tranquilo. Com 30, nem pense. Para fórmulas grandes, use [equivalências](/conceitos/equivalencias-logicas), e veja por que isso é um [problema famoso](/conceitos/problema-da-satisfacao).

## Com três letras

Na primeira coluna, 4 V e 4 F. Na segunda, de 2 em 2. Na terceira, de 1 em 1. Para $P \land (Q \lor R)$:

$$
\begin{array}{ccc|c|c} P & Q & R & Q \lor R & P \land (Q \lor R) \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \end{array}
$$

Leia a quarta linha, $VFF$: $Q \lor R = F \lor F = F$, e então $P \land F = V \land F = F$. As quatro últimas dão F sem conta nenhuma, porque $P$ é F e o “e” precisa dos dois.

## Treine

**1.** Quantas linhas tem a tabela de $(P \to Q) \lor (R \land S)$?

> [!resposta] Ver a resposta
>
> São quatro letras: $P$, $Q$, $R$ e $S$.
>
> $2 \cdot 2 \cdot 2 \cdot 2 = 2^4 =$ **$16$** linhas.

**2.** Em quantas linhas $P \land \neg Q$ é verdadeira?

> [!resposta] Ver a resposta
>
> VV: $V \land F = F$.
>
> VF: $V \land V = V$.
>
> FV e FF: o $P$ é F, então dá F.
>
> Em **uma** linha.

**3.** Monte a última coluna de $\neg(P \land Q)$, na ordem VV, VF, FV, FF.

> [!resposta] Ver a resposta
>
> $P \land Q$ dá V, F, F, F.
>
> Troque cada um: **F, V, V, V**.
