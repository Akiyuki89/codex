> [!definicao]
>
> **Tautologia:** fórmula verdadeira em **todas** as linhas da tabela. **Contradição:** falsa em todas. **Contingência:** verdadeira em algumas e falsa em outras.

> [!analogia] A previsão que nunca erra
>
> “Amanhã vai chover **ou não** vai chover.” O homem do tempo acertou! E vai acertar todos os dias, sem olhar para o céu. É uma tautologia: verdade garantida, informação **zero**. Já “vai chover **e não** vai chover” erra todos os dias: contradição. Previsão de verdade é a que pode errar.

```figura
titulo: Todas, nenhuma, algumas
plano: 0 10 0 5.8
altura: 250
eixos: nenhum
retangulo verde: 1 3.6 1.4 1
texto verde: 1.7 4.1 | V
retangulo verde: 1 2.6 1.4 1
texto verde: 1.7 3.1 | V
retangulo verde: 1 1.6 1.4 1
texto verde: 1.7 2.1 | V
retangulo verde: 1 0.6 1.4 1
texto verde: 1.7 1.1 | V
retangulo erro: 4.3 3.6 1.4 1
texto erro: 5 4.1 | F
retangulo erro: 4.3 2.6 1.4 1
texto erro: 5 3.1 | F
retangulo erro: 4.3 1.6 1.4 1
texto erro: 5 2.1 | F
retangulo erro: 4.3 0.6 1.4 1
texto erro: 5 1.1 | F
retangulo verde: 7.6 3.6 1.4 1
texto verde: 8.3 4.1 | V
retangulo erro: 7.6 2.6 1.4 1
texto erro: 8.3 3.1 | F
retangulo erro: 7.6 1.6 1.4 1
texto erro: 8.3 2.1 | F
retangulo verde: 7.6 0.6 1.4 1
texto verde: 8.3 1.1 | V
texto verde: 1.7 5.2 | tautologia
texto erro: 5 5.2 | contradição
texto ambar: 8.3 5.2 | depende
```

## Os dois modelos

$$
\begin{array}{c|cc} P & P \lor \neg P & P \land \neg P \\ \hline \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \end{array}
$$

- $P \lor \neg P$: sempre V. É a lei do **terceiro excluído**: ou é, ou não é.
- $P \land \neg P$: sempre F. Nada é e não é ao mesmo tempo.

## Uma tautologia disfarçada

$(P \land Q) \to P$: “se tenho pão e leite, então tenho pão”. Não há como falhar.

$$
\begin{array}{cc|c|c} P & Q & P \land Q & (P \land Q) \to P \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} \end{array}
$$

## Para que servem

**Tautologias são regras de raciocínio.** Um argumento é válido quando “as premissas juntas implicam a conclusão” é tautologia. Veja [argumentos válidos](/conceitos/argumentos-validos).

**Equivalências também:** $A \equiv B$ quer dizer que $A \leftrightarrow B$ é tautologia.

**Contradições são alarmes.** Se, partindo de uma ideia, você chega a $P \land \neg P$, a ideia estava errada. É a [prova por absurdo](/conceitos/prova-por-absurdo).

> [!atencao] De uma contradição sai qualquer coisa
>
> $(P \land \neg P) \to Q$ é tautologia, para **qualquer** $Q$. Se um sistema de regras se contradiz, ele “prova” que 1 é igual a 2 e que você é o papa. Por isso os matemáticos morrem de medo de contradições.

> [!sim] Na propaganda
>
> “Nosso produto funciona, ou o problema está em outro lugar.” Soa forte, e não promete nada. Ache as tautologias dos anúncios.

## Treine

**1.** $P \to P$ é tautologia, contradição ou depende?

> [!resposta] Ver a resposta
>
> **Tautologia**: V implica V, e F implica F.

**2.** $P \land Q$?

> [!resposta] Ver a resposta
>
> **Depende**.

**3.** $\neg(P \lor \neg P)$?

> [!resposta] Ver a resposta
>
> **Contradição**: a negação de uma tautologia.
