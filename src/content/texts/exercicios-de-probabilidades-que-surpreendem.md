> [!analogia] O mágico da certeza
>
> O bom mágico não quebra a natureza: ele quebra o que você **supõe**. Os problemas daqui fazem o mesmo. O truque é sempre um detalhe: quem escolheu a porta sabia? Eu contei pares ou pessoas? Faça a conta devagar, e o coelho aparece na manga.

## Um exercício feito do começo ao fim

Um caso que não está na lista: **em um grupo de 4 pessoas, qual a chance de pelo menos duas fazerem aniversário no mesmo mês?** Suponha os 12 meses iguais.

```conta
Contar o contrário, uma pessoa por vez
\tfrac{12}{12} | a primeira pode ser de qualquer mês
\tfrac{11}{12} | a segunda tem de evitar 1 mês
\tfrac{10}{12} | a terceira evita 2
\tfrac{9}{12} | a quarta evita 3
\tfrac{11 \cdot 10 \cdot 9}{12 \cdot 12 \cdot 12} = \tfrac{990}{1728} \approx 0,573 | todas diferentes: tudo isso tem de acontecer, então multiplique
1 - 0,573 = 0,427 | pelo menos uma repetição: **43%**, com só 4 pessoas
```

## Fácil

**1.** Uma moeda honesta deu cara 5 vezes seguidas. Chance de cara na próxima?

> [!resposta] Ver a resolução
>
> Cada lançamento é independente dos anteriores. A moeda não tem memória.
>
> Confira listando: das sequências que começam com CCCCC, há duas, CCCCCC e CCCCCK, com a mesma chance, $\frac{1}{64}$ cada.
>
> Chance: $\frac{1}{2}$.

**2.** Em um grupo de 5 pessoas, quantos pares há?

> [!resposta] Ver a resolução
>
> Cada uma das 5 forma par com 4: $5 \cdot 4 = 20$. Cada par foi contado duas vezes, uma por pessoa.
>
> $$
> \frac{20}{2} = 10
> $$
>
> Pessoas são poucas, e pares são muitos. É por isso que os aniversários surpreendem.

**3.** No problema das 3 portas, qual é a chance de quem **fica** com a primeira?

> [!resposta] Ver a resolução
>
> Você escolheu uma porta em três, sem pista: $\frac{1}{3}$.
>
> O apresentador abre outra com bode. Ele **sempre** consegue fazer isso, tenha você acertado ou não. Então a abertura não diz nada sobre a sua porta: continua $\frac{1}{3}$.

**4.** E a de quem sempre troca?

> [!resposta] Ver a resolução
>
> Quem troca ganha exatamente quando a primeira escolha estava **errada**, porque o apresentador já tirou o outro bode.
>
> Errar na primeira tem chance $1 - \frac{1}{3} = \frac{2}{3}$. É essa a chance de quem troca.

**5.** Quantas pessoas são precisas para ter **certeza** de um aniversário repetido? (365 dias)

> [!resposta] Ver a resolução
>
> Certeza é garantir mesmo no pior caso. No pior, as 365 primeiras pessoas têm dias todos diferentes e enchem o calendário.
>
> A próxima repete algum dia, sem escapatória: **366**.
>
> Com 23 já é mais provável que não, mas certeza é outra coisa.

## Médio

**6.** Três amigos escolhem, cada um, um dia da semana. Chance de haver repetição?

> [!resposta] Ver a resolução
>
> Conte o contrário, um amigo de cada vez. O primeiro pode qualquer dia, $\frac{7}{7}$. O segundo evita 1, $\frac{6}{7}$. O terceiro evita 2, $\frac{5}{7}$.
>
> $$
> \frac{7 \cdot 6 \cdot 5}{7 \cdot 7 \cdot 7} = \frac{30}{49}
> $$
>
> Repetir: $1 - \frac{30}{49} = \frac{19}{49} \approx 39\%$.

**7.** Em um jogo justo de R\$ 1 por rodada, você tem R\$ 20 e quer chegar a R\$ 100. Chance?

> [!resposta] Ver a resolução
>
> Em um jogo justo, o dinheiro **médio** não muda. Você começa com 20, então a média no fim é 20.
>
> No fim só há dois casos: 100 reais, com chance $p$, ou 0.
>
> $$
> 100p + 0(1 - p) = 20
> $$
>
> $p = \frac{20}{100} = 20\%$.

**8.** Com 5 portas, 1 prêmio, o apresentador abre **três** com bode. Vale trocar?

> [!resposta] Ver a resolução
>
> Ficar ganha só se a primeira escolha estava certa: $\frac{1}{5}$.
>
> O prêmio está nas outras quatro com chance $\frac{4}{5}$. O apresentador abriu três delas, e sobrou uma: os $\frac{4}{5}$ inteiros ficaram nela.
>
> Trocar: $\frac{4}{5}$, quatro vezes mais. **Vale muito**.

**9.** Na roleta com 37 casas, 18 são vermelhas. Depois de 10 pretas seguidas, qual a chance de vermelha?

> [!resposta] Ver a resolução
>
> A roleta não lembra das pretas. São 18 casas vermelhas em 37, como antes:
>
> $$
> \frac{18}{37} \approx 48,6\%
> $$
>
> Dez pretas seguidas são raras **antes** de começar. Depois que aconteceram, a próxima rodada é uma rodada comum.

**10.** Uma sequência de 10 moedas: qual é mais provável, CKCCKCKKCK ou CCCCCCCCCC?

> [!resposta] Ver a resolução
>
> Cada lançamento pede um lado certo, com chance $\frac{1}{2}$. São 10 pedidos, nas duas sequências:
>
> $$
> \left(\frac{1}{2}\right)^{10} = \frac{1}{1024}
> $$
>
> **Iguais.** A toda de caras espanta porque é a única do seu tipo. Com 5 caras e 5 coroas há $\binom{10}{5} = 252$ sequências: o **tipo** bagunçado é 252 vezes mais provável, mas cada uma dele, não.

## Difícil

**11.** Com 23 pessoas, quantos pares há? Use isso para estimar a chance de aniversário repetido.

> [!resposta] Ver a resolução
>
> Pares: $\binom{23}{2} = \frac{23 \cdot 22}{2} = 253$.
>
> Cada par **não** coincide com chance $\frac{364}{365}$. Tratando os pares como independentes:
>
> $$
> \left(\frac{364}{365}\right)^{253} \approx e^{-253/365} = e^{-0,693} \approx 0,5
> $$
>
> Chance de algum coincidir: uns **50%**. A conta exata, pessoa por pessoa, dá $50,7\%$.

**12.** E a chance de alguém, entre as outras 22 pessoas, fazer aniversário no **seu** dia?

> [!resposta] Ver a resolução
>
> Agora o dia está fixo: o seu. Cada uma das 22 pessoas não é desse dia com chance $\frac{364}{365}$:
>
> $$
> \left(\frac{364}{365}\right)^{22} \approx 0,941
> $$
>
> Alguma é: $1 - 0,941 \approx 5,9\%$.
>
> Bem menor que 50%: aqui só contam os 22 pares que têm você, e não os 253.

**13.** O apresentador **não sabe** onde está o prêmio, abre uma das outras portas ao acaso, e sai um bode. Vale trocar?

> [!resposta] Ver a resolução
>
> Agora ele poderia ter aberto o prêmio. Conte os casos em que saiu bode.
>
> **Você acertou** ($\frac{1}{3}$): as outras têm bode, e sai bode com certeza. $\frac{1}{3} \cdot 1 = \frac{1}{3}$.
>
> **Você errou** ($\frac{2}{3}$): das outras duas, uma tem o prêmio. Ele abre o bode em metade das vezes. $\frac{2}{3} \cdot \frac{1}{2} = \frac{1}{3}$.
>
> A pista “saiu bode” deixou os dois casos com o mesmo peso:
>
> $$
> \frac{1/3}{1/3 + 1/3} = \frac{1}{2}
> $$
>
> **Tanto faz** trocar. Na versão clássica, a informação vinha de ele **saber** e desviar do prêmio.

**14.** Na roleta, apostando R\$ 1 no vermelho ($p = \frac{18}{37}$), você tem R\$ 20 e quer R\$ 40. Chance?

> [!resposta] Ver a resolução
>
> Use a fórmula da ruína do jogador. Com $r = \frac{1 - p}{p} = \frac{19/37}{18/37} = \frac{19}{18}$, a chance de ir de 20 a 40 é:
>
> $$
> \frac{r^{20} - 1}{r^{40} - 1}
> $$
>
> Embaixo há uma diferença de quadrados, $(r^{20} - 1)(r^{20} + 1)$. Corte $r^{20} - 1$:
>
> $$
> \frac{1}{r^{20} + 1}
> $$
>
> $\left(\frac{19}{18}\right)^{20} \approx 2,95$, e $\frac{1}{3,95} \approx 25\%$.
>
> Um jogo quase justo, e a chance caiu pela **metade**. A desvantagem pequena se acumula em centenas de rodadas.

**15.** E se você apostasse os R\$ 20 de **uma vez**?

> [!resposta] Ver a resolução
>
> É uma rodada só: ganhou, tem 40; perdeu, tem 0. A chance é a de uma rodada:
>
> $$
> \frac{18}{37} \approx 48,6\%
> $$
>
> Contra 25% apostando de 1 em 1. Cada rodada paga um pedágio à casa: quanto mais rodadas, pior. (O melhor é não jogar.)

## Muito difícil

**16.** Em 100 lançamentos de moeda, é provável haver 6 iguais seguidas?

> [!resposta] Ver a resolução
>
> Conte os **começos** de uma fila de 6 iguais. No lugar $i$, é preciso que o anterior seja diferente ($\frac{1}{2}$) e que os 5 seguintes repitam ($\frac{1}{32}$): $\frac{1}{64}$.
>
> São cerca de 95 lugares: $\frac{95}{64} \approx 1,5$ fila, em média.
>
> Eventos raros em muitos lugares: a chance de **nenhum** é perto de $e^{-1,5} \approx 0,22$. Sobra perto de **80%** de haver. (A conta exata dá 81%.)
>
> Quem inventa uma lista “ao acaso” quase nunca põe seis iguais, e assim é pego.

**17.** Dois envelopes: um tem o dobro do outro. Você abre o seu e vê R\$ 100. “O outro tem 50 ou 200, meio a meio: em média 125. Troco!” O raciocínio valeria para qualquer valor. Onde está o erro?

> [!resposta] Ver a resolução
>
> A conta $\frac{50 + 200}{2} = 125$ está certa, se as chances forem meio a meio. O erro é supor que são, para **qualquer** valor visto.
>
> Se ver 100 deixa 50 e 200 com a mesma chance, o par (50, 100) é tão provável quanto (100, 200). Repetindo com 200, com 400 e assim por diante, todos os pares teriam a mesma chance, sem fim.
>
> Infinitas chances iguais não somam 1: ou são zero, ou passam de qualquer número. Então, para algum valor, não é meio a meio.
>
> Exemplo: se os envelopes só podem ser (50, 100) ou (100, 200), ver 200 diz que o outro tem 100, e trocar é ruim. O que se ganha nos valores baixos se perde nos altos.
>
> Antes de abrir, os dois envelopes são iguais, e trocar não muda nada.

**18.** Três prisioneiros, A, B e C; um será solto, ao acaso. A pede ao guarda o nome de um dos **outros** que não será solto. “B.” A chance de A subiu para $\frac{1}{2}$?

> [!resposta] Ver a resolução
>
> Cada um será solto com chance $\frac{1}{3}$. Veja em quais casos o guarda diz “B”.
>
> **A será solto:** ele pode dizer B ou C, e diz B metade das vezes: $\frac{1}{3} \cdot \frac{1}{2} = \frac{1}{6}$.
>
> **B será solto:** ele não diz B. $0$.
>
> **C será solto:** só pode dizer B: $\frac{1}{3} \cdot 1 = \frac{1}{3}$.
>
> $$
> P(A \mid \text{“B”}) = \frac{1/6}{1/6 + 1/3} = \frac{1/6}{1/2} = \frac{1}{3}
> $$
>
> **Não mudou.** Quem subiu foi C, para $\frac{1/3}{1/2} = \frac{2}{3}$. São as três portas: A é a sua porta, e o guarda é o apresentador.

**19.** Jogue uma moeda até aparecer CK, e outra até aparecer CC. Qual demora mais, em média?

> [!resposta] Ver a resolução
>
> Use: esperar algo de chance $\frac{1}{2}$ leva, em média, 2 lançamentos.
>
> **CK.** Espere a primeira C: 2. Agora espere a primeira K: mais 2. Se sair C no caminho, tudo bem, você continua com uma C na mão. Total: **4**.
>
> **CC.** Seja $m$ a média do zero, e $c$ o que falta quando a última foi C.
>
> Do zero: gasta 1; com $\frac{1}{2}$ vai para $c$, e com $\frac{1}{2}$ volta ao zero. $m = 1 + \frac{1}{2}c + \frac{1}{2}m$, ou $m = 2 + c$.
>
> Com uma C: gasta 1; com $\frac{1}{2}$ acabou, e com $\frac{1}{2}$ saiu K e volta ao zero. $c = 1 + \frac{1}{2}m$.
>
> Junte: $m = 3 + \frac{1}{2}m$, então $m = 6$. CC demora **mais**.
>
> Errar depois de C, em CK, só repete a C. Em CC, joga tudo fora.

**20.** Quatro dados especiais: $A = (0, 0, 4, 4, 4, 4)$, $B = (3, 3, 3, 3, 3, 3)$, $C = (2, 2, 2, 2, 6, 6)$ e $D = (1, 1, 1, 5, 5, 5)$. Você deixa o amigo escolher primeiro. Por que você ganha?

> [!resposta] Ver a resolução
>
> Compare dado por dado.
>
> **$A$ contra $B$.** $B$ é sempre 3. $A$ vence quando sai 4: $\frac{4}{6} = \frac{2}{3}$.
>
> **$B$ contra $C$.** $B$ vence quando $C$ dá 2: $\frac{4}{6} = \frac{2}{3}$.
>
> **$C$ contra $D$.** $C$ dá 6 ($\frac{2}{6}$) e vence sempre. Dá 2 ($\frac{4}{6}$) e vence se $D$ é 1 ($\frac{1}{2}$): $\frac{2}{6}$. Total $\frac{4}{6} = \frac{2}{3}$.
>
> **$D$ contra $A$.** $D$ dá 5 ($\frac{1}{2}$) e vence sempre. Dá 1 ($\frac{1}{2}$) e vence se $A$ é 0 ($\frac{2}{6}$): $\frac{1}{6}$. Total $\frac{1}{2} + \frac{1}{6} = \frac{2}{3}$.
>
> É uma **roda**: $A$ vence $B$, que vence $C$, que vence $D$, que vence $A$. Não há o melhor. Escolhendo depois, você sempre pega o que vence o dele, com chance $\frac{2}{3}$.

## Errou algum? Volte aqui

- **2, 5, 6, 11 e 12:** [Problema do aniversário](/conceitos/problema-do-aniversario)
- **3, 4, 8, 13, 17 e 18:** [Problema de Monty Hall](/conceitos/problema-de-monty-hall)
- **1, 9, 10, 16, 19 e 20:** [Falácia do apostador](/conceitos/falacia-do-apostador)
- **7, 14 e 15:** [Ruína do apostador](/conceitos/ruina-do-apostador)
