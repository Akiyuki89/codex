> [!definicao]
>
> Os **conectivos** juntam proposições. **E** ($P \land Q$): verdadeiro só se as duas são. **Ou** ($P \lor Q$): verdadeiro se pelo menos uma é. **Não** ($\neg P$): troca V por F.

> [!analogia] Dois porteiros
>
> Na festa chique, o porteiro **E** exige convite **e** gravata: faltou um, não entra. Na festa do bairro, o porteiro **OU** aceita convite **ou** um pacote de salgadinho: trouxe qualquer um, entra. Trouxe os dois? Entra também, e ganha um abraço. O **NÃO** é o porteiro do contra: deixa entrar quem o outro barrou.

```figura
titulo: O E é a parte comum; o OU é tudo
plano: 0 10 0 4.6
altura: 200
eixos: nenhum
passo: P e Q: só a parte comum
circulo neutro: 4 2.2 1.8
circulo neutro: 6 2.2 1.8
parametrica verde: 5+0.9*cos(t)*0.88 2.2+1.45*sen(t) 0 2*pi
texto neutro: 3 2.2 | P
texto neutro: 7 2.2 | Q
texto verde: 5 2.2 | V
passo: P ou Q: qualquer um dos dois
circulo verde: 4 2.2 1.8
circulo verde: 6 2.2 1.8
texto verde: 3 2.2 | V
texto verde: 5 2.2 | V
texto verde: 7 2.2 | V
passo: ou exclusivo: um só, nunca os dois
circulo verde: 4 2.2 1.8
circulo verde: 6 2.2 1.8
texto verde: 3 2.2 | V
texto erro: 5 2.2 | F
texto verde: 7 2.2 | V
```

## As tabelas

$$
\begin{array}{cc|cc} P & Q & P \land Q & P \lor Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \end{array}
$$

Leia uma linha: com $P$ verdadeira e $Q$ falsa, o “e” dá F, e o “ou” dá V.

E o “não”, que é mais simples:

$$
\begin{array}{c|c} P & \neg P \\ \hline \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} \end{array}
$$

## O “ou” que engana

No dia a dia, “café **ou** chá?” quer dizer um só. Na lógica, o “ou” comum aceita **os dois**.

Quando se quer “um, e só um”, usa-se o **ou exclusivo**, escrito $P \oplus Q$:

$$
\begin{array}{cc|c} P & Q & P \oplus Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \end{array}
$$

Ele responde à pergunta “são **diferentes**?”.

Dá para montá-lo com os outros três: “um ou outro, **e não** os dois”.

$$
\begin{array}{cc|cc|c} P & Q & P \lor Q & \neg(P \land Q) & \text{os dois} \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \end{array}
$$

A última coluna é igual à de $P \oplus Q$.

## Quem vem primeiro

Como na conta em que a multiplicação vem antes da soma: primeiro o **não**, depois o **e**, depois o **ou**.

$\neg P \land Q \lor R$ quer dizer $\big((\neg P) \land Q\big) \lor R$.

```conta
Calcular $\neg P \land Q \lor R$, com $P = V$, $Q = V$, $R = F$
\neg V \land V \lor F | troque cada letra pelo valor dela
= F \land V \lor F | primeiro o **não**: $\neg V$ é F
= F \lor F | depois o **e**: com um F, dá F
= F | por último o **ou**: nenhum dos dois é V
```

Com $P = F$, o começo seria $V \land V = V$, e a frase toda daria $V$.

> [!sim] Na dúvida, parênteses
>
> Eles são de graça e evitam brigas.

## Exemplo

$P$: “tenho 18 anos ou mais” (V). $Q$: “tenho carteira de motorista” (F).

- “Posso dirigir”: precisa das duas. $V \land F = F$.
- “Posso entrar mostrando idade ou carteira”: $V \lor F = V$.
- “Não tenho carteira”: $\neg F = V$.

## Treine

**1.** $P$ é V e $Q$ é F. Quanto vale $\neg P \lor \neg Q$?

> [!resposta] Ver a resposta
>
> $\neg P = \neg V = F$ e $\neg Q = \neg F = V$.
>
> $F \lor V =$ **V**: basta um V no “ou”.

**2.** Um cinema dá desconto a estudantes ou idosos. Um estudante idoso tem direito?

> [!resposta] Ver a resposta
>
> **Sim**: o “ou” aceita os dois.

**3.** Dois interruptores ligam a mesma lâmpada da escada, e mexer em qualquer um troca o estado. Que conectivo é esse?

> [!resposta] Ver a resposta
>
> O **ou exclusivo**: acesa quando os dois estão em posições diferentes.
