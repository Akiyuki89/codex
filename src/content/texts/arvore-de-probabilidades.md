> [!definicao]
>
> A **árvore de probabilidades** desenha um experimento em etapas. Cada galho leva a sua chance, **sabendo** o que aconteceu antes. A chance de um caminho é o **produto** dos galhos dele.

$$
P(A \cap B \cap C) = P(A) \cdot P(B \mid A) \cdot P(C \mid A \cap B)
$$

> [!analogia] A água no jardim
>
> Um litro de água entra pelo cano. Na primeira divisão, 60% vão para um lado e 40% para o outro. Em cada lado, há outra divisão. Quanta água chega a cada canteiro? Multiplique as divisões do caminho: $60\%$ de $30\%$ é $18\%$. E, no fim, os canteiros somam o litro inteiro.

```figura
titulo: Duas bolas, sem devolver
plano: -0.3 9.6 -0.4 6.4
altura: 300
eixos: nenhum
passo: A urna tem 3 verdes e 2 lilases. Primeira bola: 3/5 ou 2/5.
segmento verde: 0.3 3 3.2 4.6
segmento lilas: 0.3 3 3.2 1.4
disco verde: 3.5 4.7 0.3
disco lilas: 3.5 1.3 0.3
texto verde: 1.4 4.4 | 3/5
texto lilas: 1.4 1.6 | 2/5
passo: Sobraram 4 bolas. Os galhos mudam conforme a primeira.
segmento neutro: 0.3 3 3.2 4.6
segmento neutro: 0.3 3 3.2 1.4
disco verde: 3.5 4.7 0.3
disco lilas: 3.5 1.3 0.3
segmento verde: 3.8 4.8 6.2 5.6
segmento lilas: 3.8 4.6 6.2 3.8
segmento verde: 3.8 1.4 6.2 2.2
segmento lilas: 3.8 1.2 6.2 0.4
texto verde: 4.9 5.7 | 2/4
texto lilas: 4.9 3.7 | 2/4
texto verde: 4.9 2.3 | 3/4
texto lilas: 4.9 0.3 | 1/4
passo: Multiplique em cada caminho. As quatro pontas somam 1.
segmento neutro: 0.3 3 3.2 4.6
segmento neutro: 0.3 3 3.2 1.4
disco verde: 3.5 4.7 0.3
disco lilas: 3.5 1.3 0.3
segmento neutro: 3.8 4.8 6.2 5.6
segmento neutro: 3.8 4.6 6.2 3.8
segmento neutro: 3.8 1.4 6.2 2.2
segmento neutro: 3.8 1.2 6.2 0.4
disco verde: 6.5 5.6 0.3
disco lilas: 6.5 3.8 0.3
disco verde: 6.5 2.2 0.3
disco lilas: 6.5 0.4 0.3
texto ambar: 8.2 5.6 | 6/20
texto ambar: 8.2 3.8 | 6/20
texto ambar: 8.2 2.2 | 6/20
texto ambar: 8.2 0.4 | 2/20
```

## Por que multiplicar e por que somar

O galho do segundo nível é uma chance **condicional**. A fórmula da [condicional](/conceitos/probabilidade-condicional), virada, explica o produto.

```conta
O produto dos galhos
P(B \mid A) = \frac{P(A \cap B)}{P(A)} | o que está escrito no segundo galho
P(A) \cdot P(B \mid A) = P(A \cap B) | multiplique os dois lados por $P(A)$
P(A \cap B) \cdot P(C \mid A \cap B) = P(A \cap B \cap C) | o terceiro galho, pelo mesmo caminho
P(A) \cdot P(B \mid A) \cdot P(C \mid A \cap B) | troque $P(A \cap B)$ pelo produto: o caminho inteiro
```

Já dois caminhos diferentes nunca acontecem juntos: a bola não sai verde e lilás na mesma tirada. Por isso as pontas se **somam**.

## Usar a árvore

Com a urna da figura:

**Duas bolas verdes?** Um caminho só: $\frac{3}{5} \cdot \frac{2}{4} = \frac{6}{20} = 30\%$.

**Uma de cada cor?** Dois caminhos: $\frac{6}{20} + \frac{6}{20} = 60\%$.

**Duas iguais?** $\frac{6}{20} + \frac{2}{20} = 40\%$.

```conta
As quatro pontas da árvore
\frac{3}{5} \cdot \frac{2}{4} = \frac{6}{20} | verde e verde: gastou uma verde, sobram 2 em 4
\frac{3}{5} \cdot \frac{2}{4} = \frac{6}{20} | verde e depois lilás: 2 em 4
\frac{2}{5} \cdot \frac{3}{4} = \frac{6}{20} | lilás e depois verde: 3 em 4
\frac{2}{5} \cdot \frac{1}{4} = \frac{2}{20} | duas lilases: sobrou 1 em 4
\frac{6 + 6 + 6 + 2}{20} = \frac{20}{20} = 1 | as pontas somam 1: nenhum caminho faltou
```

## Com e sem devolver

| | Segunda etapa |
| --- | --- |
| **Devolvendo** a bola | igual à primeira |
| **Sem devolver** | um a menos no total |

Devolvendo: $\frac{3}{5} \cdot \frac{3}{5} = 36\%$ para duas verdes. Sem devolver, 30%.

## A árvore que para no meio

**Um jogador bate até 3 pênaltis e para no primeiro erro. Acerta 80% de cada. Chance de fazer exatamente 2 gols?**

O caminho é acerta, acerta, erra: $0{,}8 \cdot 0{,}8 \cdot 0{,}2 = 12{,}8\%$.

Nem todos os galhos precisam ter o mesmo comprimento. Mas as pontas continuam somando 1:

$$
0{,}2 + 0{,}16 + 0{,}128 + 0{,}512 = 1
$$

```conta
De onde vem cada ponta
0,2 | errou a primeira: 0 gol
0,8 \cdot 0,2 = 0,16 | acertou uma e errou: 1 gol
0,8 \cdot 0,8 \cdot 0,2 = 0,128 | acertou duas e errou: 2 gols
0,8 \cdot 0,8 \cdot 0,8 = 0,512 | acertou as três: 3 gols
0,2 + 0,16 + 0,128 + 0,512 = 1 | tudo somado
```

> [!sim] Confira em dois lugares
>
> Em cada ponto, os galhos que saem somam 1. No fim, as pontas somam 1. Se as duas coisas valem, a árvore está bem montada.

> [!atencao] Escrever a chance errada no segundo galho
>
> No segundo nível vai $P(B \mid A)$, a chance **já sabendo** da primeira etapa. Não é $P(B)$, e não é $P(A \cap B)$. A interseção só aparece na ponta, depois de multiplicar.

## Treine

**1.** Chove em 30% dos dias. Com chuva, Ana se atrasa em 50% deles; sem chuva, em 10%. Chance de um dia com chuva **e** atraso?

> [!resposta] Ver a resposta
>
> Um caminho só: chove (30%) e, **dado** isso, atrasa (50%).
>
> $$
> 0{,}3 \cdot 0{,}5 = 0{,}15 = 15\%
> $$

**2.** Na mesma história, chance de atraso em um dia qualquer?

> [!resposta] Ver a resposta
>
> Dois caminhos levam ao atraso.
>
> Com chuva: $0{,}3 \cdot 0{,}5 = 0{,}15$.
>
> Sem chuva: $0{,}7 \cdot 0{,}1 = 0{,}07$.
>
> $$
> 0{,}15 + 0{,}07 = 0{,}22 = 22\%
> $$

**3.** Três moedas: qual a chance de CCK, nessa ordem?

> [!resposta] Ver a resposta
>
> Um caminho de três galhos, cada um valendo $\frac{1}{2}$:
>
> $$
> \frac{1}{2} \cdot \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{8} = 12,5\%
> $$
