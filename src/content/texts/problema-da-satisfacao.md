> [!definicao]
>
> **SAT:** dada uma fórmula, **existe** um jeito de dar V ou F a cada letra para que ela fique verdadeira? Se existe, ela é **satisfazível**.

> [!analogia] Os convidados difíceis
>
> Ana só vem se Beto vier. Beto não vem se Caio vier. Alguém entre Ana e Caio tem de vir. Dá para montar a festa? Com 3 pessoas, você resolve no papel. Com 300 pessoas cheias de exigências, são mais combinações do que átomos no universo. E, no entanto, se alguém lhe **der** uma lista, você confere em minutos.

```figura
titulo: Procurar a saída no labirinto de escolhas
plano: 0 10 0 6.4
altura: 270
eixos: nenhum
segmento verde: 1.09 3.32 3.31 4.68
segmento neutro: 1.09 3.08 3.31 1.72
segmento neutro: 3.71 4.86 5.89 5.54
segmento verde: 3.71 4.74 5.89 4.06
segmento neutro: 3.71 1.66 5.89 2.34
segmento neutro: 3.71 1.54 5.89 0.86
disco ambar: 0.9 3.2 0.22
disco neutro: 3.5 4.8 0.22
disco neutro: 3.5 1.6 0.22
disco erro: 6.1 5.6 0.22
disco verde: 6.1 4 0.22
disco erro: 6.1 2.4 0.22
disco erro: 6.1 0.8 0.22
texto neutro: 2.1 4.6 | A = V
texto neutro: 2.1 1.8 | A = F
texto erro: 7.8 5.6 | falha
texto verde: 7.8 4 | serve!
texto erro: 7.8 2.4 | falha
texto erro: 7.8 0.8 | falha
```

## Resolver a festa

$A$, $B$ e $C$: cada um vem ou não.

- Ana só com Beto: $\neg A \lor B$
- Beto e Caio brigados: $\neg B \lor \neg C$
- Ana ou Caio: $A \lor C$

```conta
Uma tentativa que dá certo
A = V | comece por um palpite
\neg A \lor B = F \lor B \Rightarrow B = V | a primeira exigência obriga o Beto a vir
\neg B \lor \neg C = F \lor \neg C \Rightarrow C = F | a segunda obriga o Caio a ficar em casa
A \lor C = V \lor F = V | a terceira já vale
(V, V, F) | **festa montada**: Ana e Beto
```

E testando as oito, para ver todas as saídas. Cada coluna do meio é uma exigência:

$$
\begin{array}{ccc|ccc|c} A & B & C & 1^a & 2^a & 3^a & \text{todas} \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \end{array}
$$

(Só Caio também serviria.)

## O tamanho do problema

Testar tudo com $n$ letras são $2^n$ tentativas.

| Letras | Tempo, a 1 bilhão por segundo |
| --- | --- |
| 30 | 1 segundo |
| 60 | 36 anos |
| 100 | 40 trilhões de anos |

```conta
De onde saem os 36 anos
2^{60} \approx 1,15 \cdot 10^{18} | tentativas com 60 letras
\div 10^9 = 1,15 \cdot 10^9 \text{ segundos} | um bilhão delas por segundo
\div 31.600.000 \approx 36 \text{ anos} | um ano tem cerca de 31,6 milhões de segundos
2^{61} \to 73 \text{ anos} | **uma** letra a mais dobra o tempo
```

## A pergunta de um milhão de dólares

SAT foi o primeiro problema provado **NP-completo** (Stephen Cook, 1971). Em português:

- Conferir uma resposta é rápido. Problemas assim formam a classe **NP**.
- Qualquer problema de NP pode ser **traduzido** em um SAT.

Então, se alguém achar um método rápido para SAT, ganha de brinde métodos rápidos para horários, rotas, quebra-cabeças e milhares de outros. Quase todos acham que não existe. **Ninguém provou.** É o problema **P versus NP**, e há um prêmio de um milhão de dólares esperando.

> [!sim] Na prática, resolve-se muito
>
> Os resolvedores modernos cortam ramos inteiros da árvore: ao ver uma falha, aprendem o motivo e não repetem. Fórmulas reais, com milhões de letras, saem em minutos. Eles conferem chips, montam escalas e checam programas. O pior caso continua lá, só que é raro.

> [!nao] Quando fica fácil
>
> Se cada exigência tem no máximo **duas** letras, como na festa, existe método rápido sempre. Com **três**, já é tão difícil quanto o caso geral.

## Treine

**1.** $A \land \neg A$ é satisfazível?

> [!resposta] Ver a resposta
>
> $A = V$: $V \land F = F$. $A = F$: $F \land V = F$.
>
> Nenhuma das duas serve: **não** é.

**2.** Como usar SAT para saber se uma fórmula $F$ é tautologia?

> [!resposta] Ver a resposta
>
> $F$ é tautologia quando **nunca** dá F, ou seja, quando $\neg F$ nunca dá V.
>
> Pergunte se $\neg F$ é satisfazível. Se **não** é, $F$ é tautologia.

**3.** $(A \lor B) \land (\neg A \lor B) \land \neg B$ é satisfazível?

> [!resposta] Ver a resposta
>
> $\neg B$ obriga $B = F$.
>
> Com isso, $(A \lor B)$ obriga $A = V$.
>
> E $(\neg A \lor B)$ vira $F \lor F = F$. **Não** é satisfazível.
