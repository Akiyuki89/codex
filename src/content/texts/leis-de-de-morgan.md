> [!definicao]
>
> $\neg(P \land Q) \equiv \neg P \lor \neg Q$ $\quad$ e $\quad$ $\neg(P \lor Q) \equiv \neg P \land \neg Q$. O “não” entra em cada parte, e o conectivo do meio **se troca**.

> [!analogia] O pedido do restaurante
>
> “Quero algo sem **glúten ou lactose**.” O garçom entendeu: sem glúten **e** sem lactose. Negar o “ou” virou “e”. Agora: “não é verdade que veio **a batata e o suco**”. Faltou a batata **ou** faltou o suco, talvez os dois. Negar o “e” virou “ou”. Você já usa De Morgan toda vez que reclama de um pedido.

```figura
titulo: Fora da parte comum
plano: 0 10 0 5
altura: 220
eixos: nenhum
passo: P e Q é a lente do meio.
circulo neutro: 4 2.4 1.8 | P @ 2.9 2.4
circulo neutro: 6 2.4 1.8 | Q @ 7.1 2.4
parametrica verde: 5+0.79*cos(t) 2.4+1.45*sen(t) 0 2*pi
texto verde: 5 2.4 | P e Q
passo: Negar: tudo que está fora da lente. Ou não é P, ou não é Q.
circulo ambar: 4 2.4 1.8 | não Q @ 3.1 2.4
circulo ambar: 6 2.4 1.8 | não P @ 6.9 2.4
parametrica erro: 5+0.79*cos(t) 2.4+1.45*sen(t) 0 2*pi
texto ambar: 1.3 4.5 | nem P nem Q
```

## Confira na tabela

$$
\begin{array}{cc|c|c} P & Q & \neg(P \land Q) & \neg P \lor \neg Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \end{array}
$$

As duas colunas são iguais.

E a segunda lei:

$$
\begin{array}{cc|c|c} P & Q & \neg(P \lor Q) & \neg P \land \neg Q \\ \hline \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \end{array}
$$

Só há V quando **nenhuma** das duas acontece, dos dois jeitos de escrever.

```conta
Uma linha da primeira tabela, aberta: $P = V$, $Q = F$
\neg(P \land Q) = \neg(V \land F) = \neg F = V | faça o de dentro, depois o “não” de fora
\neg P \lor \neg Q = \neg V \lor \neg F = F \lor V = V | agora cada “não” no seu lugar, e o “ou” no fim
V = V | os dois caminhos chegam ao mesmo valor
```

## Frases do dia a dia

| Frase | Negação |
| --- | --- |
| É alto **e** forte | Não é alto **ou** não é forte |
| Vou de ônibus **ou** de táxi | Não vou de ônibus **e** não vou de táxi |
| Tem entre 18 e 60 anos | Tem menos de 18 **ou** mais de 60 |

> [!atencao] O erro clássico
>
> A negação de “alto e forte” **não** é “baixo e fraco”. Um sujeito alto e fraco já desmente a frase. Basta falhar **uma** parte.

## Com números

Negue $2 < x \le 5$. Isso é “$x > 2$ **e** $x \le 5$”. A negação: $x \le 2$ **ou** $x > 5$.

Confira com três números:

```conta
A frase e a negação nunca concordam
x = 3:\; 2 < 3 \le 5 \text{ é V} | e “$3 \le 2$ ou $3 > 5$” é F
x = 1:\; 2 < 1 \text{ é F} | e “$1 \le 2$” é V: a negação vale
x = 7:\; 7 \le 5 \text{ é F} | e “$7 > 5$” é V: a negação vale
\text{sempre o oposto} | é o que uma negação tem de fazer
```

## E com três ou mais

$$
\neg(P \land Q \land R) \equiv \neg P \lor \neg Q \lor \neg R
$$

```conta
Com três, use a lei duas vezes
\neg\big((P \land Q) \land R\big) | trate $P \land Q$ como uma coisa só
\equiv \neg(P \land Q) \lor \neg R | primeira vez
\equiv (\neg P \lor \neg Q) \lor \neg R | segunda vez, no pedaço que sobrou
\equiv \neg P \lor \neg Q \lor \neg R | no “ou”, os parênteses não fazem falta
```

“Não vieram todos” quer dizer que **alguém** faltou. É daí que sai a negação do [para todo](/conceitos/negar-quantificadores).

## Negar um “se… então”

Como $P \to Q \equiv \neg P \lor Q$, negar dá:

```conta
Negar o “se… então”
\neg(P \to Q) \equiv \neg(\neg P \lor Q) | troque a seta pelo “ou”
\equiv \neg\neg P \land \neg Q | De Morgan: o “ou” vira “e”
\equiv P \land \neg Q | dois “não” se cancelam
```

A negação de “se arrumar, ganha sorvete” é “arrumou **e não** ganhou”. Não tem “se” nela!

## Treine

**1.** Negue “comprei pão e leite”.

> [!resposta] Ver a resposta
>
> $\neg(P \land L) \equiv \neg P \lor \neg L$.
>
> Não comprei pão **ou** não comprei leite.

**2.** Negue “$x < 0$ ou $x > 10$”.

> [!resposta] Ver a resposta
>
> Negue cada parte: $x < 0$ vira $x \ge 0$, e $x > 10$ vira $x \le 10$.
>
> O “ou” vira “e”: $x \ge 0$ **e** $x \le 10$, ou seja, $0 \le x \le 10$.

**3.** Negue “se é feriado, a loja fecha”.

> [!resposta] Ver a resposta
>
> $\neg(P \to Q) \equiv P \land \neg Q$.
>
> É feriado **e** a loja não fecha.
