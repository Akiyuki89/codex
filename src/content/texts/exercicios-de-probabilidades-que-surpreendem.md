> [!analogia] O mágico da certeza
>
> O bom mágico não quebra a natureza: ele quebra o que você **supõe**. Os problemas daqui fazem o mesmo. O truque é sempre um detalhe: quem escolheu a porta sabia? Eu contei pares ou pessoas? Faça a conta devagar, e o coelho aparece na manga.

## Fácil

**1.** Uma moeda honesta deu cara 5 vezes seguidas. Chance de cara na próxima?

> [!resposta] Ver a resolução
>
> $\frac{1}{2}$. Ela não lembra.

**2.** Em um grupo de 5 pessoas, quantos pares há?

> [!resposta] Ver a resolução
>
> $\frac{5 \cdot 4}{2} = 10$

**3.** No problema das 3 portas, qual é a chance de quem **fica** com a primeira?

> [!resposta] Ver a resolução
>
> $\frac{1}{3}$: o apresentador não mudou a sua escolha.

**4.** E a de quem sempre troca?

> [!resposta] Ver a resolução
>
> $\frac{2}{3}$

**5.** Quantas pessoas são precisas para ter **certeza** de um aniversário repetido? (365 dias)

> [!resposta] Ver a resolução
>
> **366**: pombos e casas.

## Médio

**6.** Três amigos escolhem, cada um, um dia da semana. Chance de haver repetição?

> [!resposta] Ver a resolução
>
> Todos diferentes: $\frac{7}{7} \cdot \frac{6}{7} \cdot \frac{5}{7} = \frac{30}{49}$.
>
> $1 - \frac{30}{49} = \frac{19}{49} \approx 39\%$

**7.** Em um jogo justo de R\$ 1 por rodada, você tem R\$ 20 e quer chegar a R\$ 100. Chance?

> [!resposta] Ver a resolução
>
> $\frac{20}{100} = 20\%$

**8.** Com 5 portas, 1 prêmio, o apresentador abre **três** com bode. Vale trocar?

> [!resposta] Ver a resolução
>
> Ficar: $\frac{1}{5}$. Trocar: $\frac{4}{5}$. **Muito**.

**9.** Na roleta com 37 casas, 18 são vermelhas. Depois de 10 pretas seguidas, qual a chance de vermelha?

> [!resposta] Ver a resolução
>
> $\frac{18}{37} \approx 48,6\%$: a mesma de sempre. Não é “a vez” dela.

**10.** Uma sequência de 10 moedas: qual é mais provável, CKCCKCKKCK ou CCCCCCCCCC?

> [!resposta] Ver a resolução
>
> **Iguais**: $\frac{1}{1024}$ cada.
>
> A segunda espanta porque só há uma toda de caras, e muitas “bagunçadas”.

## Difícil

**11.** Com 23 pessoas, quantos pares há? Use isso para estimar a chance de aniversário repetido.

> [!resposta] Ver a resolução
>
> $\binom{23}{2} = 253$ pares, cada um com $\frac{1}{365}$.
>
> Nenhum igual: cerca de $e^{-253/365} \approx 0,5$.
>
> Uns **50%**. A conta exata dá 50,7%.

**12.** E a chance de alguém, entre as outras 22 pessoas, fazer aniversário no **seu** dia?

> [!resposta] Ver a resolução
>
> $1 - \left(\frac{364}{365}\right)^{22} \approx 5,9\%$.
>
> Bem menor: agora são só 22 pares, e não 253.

**13.** O apresentador **não sabe** onde está o prêmio, abre uma das outras portas ao acaso, e sai um bode. Vale trocar?

> [!resposta] Ver a resolução
>
> Os casos: você acertou, $\frac{1}{3}$, e o bode é certo. Você errou, $\frac{2}{3}$, e ele abre o bode com $\frac{1}{2}$: $\frac{1}{3}$.
>
> Empate: $\frac{1}{2}$ cada. **Tanto faz**. A pista vinha de ele **saber**.

**14.** Na roleta, apostando R\$ 1 no vermelho ($p = \frac{18}{37}$), você tem R\$ 20 e quer R\$ 40. Chance?

> [!resposta] Ver a resolução
>
> Com $r = \frac{1 - p}{p} = \frac{19}{18}$: $\frac{r^{20} - 1}{r^{40} - 1} = \frac{1}{r^{20} + 1} \approx 25\%$.
>
> Um jogo quase justo, e a chance caiu pela **metade**. A desvantagem pequena se acumula.

**15.** E se você apostasse os R\$ 20 de **uma vez**?

> [!resposta] Ver a resolução
>
> $\frac{18}{37} \approx 48,6\%$.
>
> Contra a casa, quanto mais rodadas, pior. (O melhor é não jogar.)

## Muito difícil

**16.** Em 100 lançamentos de moeda, é provável haver 6 iguais seguidas?

> [!resposta] Ver a resolução
>
> Uma sequência começa em cerca de 95 lugares, e cada um é um **começo** de 6 iguais com chance perto de $\frac{1}{64}$.
>
> Em média $\approx 1,5$ sequência; a chance de nenhuma é perto de $e^{-1,5} \approx 0,2$.
>
> Uns **80%**. Quem inventa uma lista “ao acaso” quase nunca põe seis iguais, e assim é pego.

**17.** Dois envelopes: um tem o dobro do outro. Você abre o seu e vê R\$ 100. “O outro tem 50 ou 200, meio a meio: em média 125. Troco!” O raciocínio valeria para qualquer valor. Onde está o erro?

> [!resposta] Ver a resolução
>
> No “meio a meio”. Ele não vale para **todo** valor: seria preciso que 50, 100, 200, 400… fossem todos igualmente prováveis, sem fim, e isso não soma 1.
>
> Sem saber como os valores foram escolhidos, os 100 reais não dizem para que lado é mais provável.
>
> Antes de abrir, os dois envelopes são iguais, e trocar não muda nada.

**18.** Três prisioneiros, A, B e C; um será solto, ao acaso. A pede ao guarda o nome de um dos **outros** que não será solto. “B.” A chance de A subiu para $\frac{1}{2}$?

> [!resposta] Ver a resolução
>
> Se A será solto ($\frac{1}{3}$), o guarda diz B com $\frac{1}{2}$: $\frac{1}{6}$. Se C será solto ($\frac{1}{3}$), só pode dizer B: $\frac{1}{3}$.
>
> A: $\frac{1/6}{1/6 + 1/3} = \frac{1}{3}$. **Não mudou**. C é que subiu para $\frac{2}{3}$.
>
> São as três portas, com outra roupa.

**19.** Jogue uma moeda até aparecer CK, e outra até aparecer CC. Qual demora mais, em média?

> [!resposta] Ver a resolução
>
> CK: espere a primeira C (2 lançamentos) e depois a primeira K (mais 2): **4**.
>
> CC: seja $m$ a média, e $c$ o que falta depois de uma C. $m = 1 + \frac{1}{2}c + \frac{1}{2}m$ e $c = 1 + \frac{1}{2}m$. Dá $m = \mathbf{6}$.
>
> Errar depois de C, em CK, só repete a C; em CC, joga tudo fora.

**20.** Quatro dados especiais: $A = (0, 0, 4, 4, 4, 4)$, $B = (3, 3, 3, 3, 3, 3)$, $C = (2, 2, 2, 2, 6, 6)$ e $D = (1, 1, 1, 5, 5, 5)$. Você deixa o amigo escolher primeiro. Por que você ganha?

> [!resposta] Ver a resolução
>
> $A$ vence $B$: $\frac{4}{6}$. $B$ vence $C$: $\frac{4}{6}$.
>
> $C$ vence $D$: sai 6, $\frac{2}{6}$; ou sai 2 e $D$ dá 1, $\frac{4}{6} \cdot \frac{1}{2} = \frac{2}{6}$. Total $\frac{2}{3}$.
>
> $D$ vence $A$: sai 5, $\frac{1}{2}$; ou sai 1 e $A$ dá 0, $\frac{1}{2} \cdot \frac{1}{3}$. Total $\frac{2}{3}$.
>
> Uma **roda**: não há o melhor. Escolhendo depois, você sempre pega o que vence.

## Errou algum? Volte aqui

- **2, 5, 6, 11 e 12:** [Problema do aniversário](/conceitos/problema-do-aniversario)
- **3, 4, 8, 13, 17 e 18:** [Problema de Monty Hall](/conceitos/problema-de-monty-hall)
- **1, 9, 10, 16, 19 e 20:** [Falácia do apostador](/conceitos/falacia-do-apostador)
- **7, 14 e 15:** [Ruína do apostador](/conceitos/ruina-do-apostador)
