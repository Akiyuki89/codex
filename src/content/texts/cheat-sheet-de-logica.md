> [!definicao]
>
> Todo o submódulo de Lógica em uma página. Volte aqui quando esquecer.

> [!analogia] A cola na geladeira
>
> Você não decora o telefone da pizzaria: ele fica na geladeira. Estas tabelas são a sua geladeira.

```figura
titulo: O mapa do submódulo
plano: 0 10 0 6
altura: 260
eixos: nenhum
retangulo verde: 0.3 3.4 4.4 2 | proposições @ 2.5 4.8
texto neutro: 2.5 3.95 | V ou F
retangulo ambar: 5.3 3.4 4.4 2 | conectivos @ 7.5 4.8
texto neutro: 7.5 3.95 | e, ou, não, se
retangulo lilas: 0.3 0.6 4.4 2 | raciocínio @ 2.5 2
texto neutro: 2.5 1.15 | válido ou falácia
retangulo verde: 5.3 0.6 4.4 2 | quantos? @ 7.5 2
texto neutro: 7.5 1.15 | todo, existe
```

## Conectivos

$$
\begin{array}{cc|ccccc} P & Q & \land & \lor & \oplus & \to & \leftrightarrow \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} \end{array}
$$

## Equivalências

| Nome | Regra |
| --- | --- |
| De Morgan | $\neg(P \land Q) \equiv \neg P \lor \neg Q$ |
| De Morgan | $\neg(P \lor Q) \equiv \neg P \land \neg Q$ |
| Condicional | $P \to Q \equiv \neg P \lor Q$ |
| Contrapositiva | $P \to Q \equiv \neg Q \to \neg P$ |
| Negar o “se” | $\neg(P \to Q) \equiv P \land \neg Q$ |
| Absorção | $P \lor (P \land Q) \equiv P$ |

## Argumentos

| Válido | Forma |
| --- | --- |
| Modus ponens | $P \to Q$, $P$, logo $Q$ |
| Modus tollens | $P \to Q$, $\neg Q$, logo $\neg P$ |
| Emendar | $P \to Q$, $Q \to R$, logo $P \to R$ |
| Eliminar | $P \lor Q$, $\neg P$, logo $Q$ |

> [!atencao] Os dois que não valem
>
> $P \to Q$ e $Q$, “logo $P$”. E $P \to Q$ e $\neg P$, “logo $\neg Q$”.

## Quantificadores

| Frase | Negação |
| --- | --- |
| $\forall x\, P(x)$ | $\exists x\, \neg P(x)$ |
| $\exists x\, P(x)$ | $\forall x\, \neg P(x)$ |
| $\forall x\, \exists y\, P$ | $\exists x\, \forall y\, \neg P$ |

## Bits

- $A + AB = A$ $\quad$ $A + \overline{A}B = A + B$ $\quad$ $A + \overline{A} = 1$
- Linhas da tabela: $2^n$
- Disjuntiva: leia os 1. Conjuntiva: leia os 0.
- Soma de dois bits: XOR; vai um: AND.

## Treine

**1.** Negue: “todo dia de chuva, eu levo guarda-chuva”.

> [!resposta] Ver a resposta
>
> $\neg\,\forall d\,(C(d) \to G(d)) \equiv \exists d\,(C(d) \land \neg G(d))$.
>
> Existe um dia de chuva em que **não** levo.

**2.** $P$ é F. Quanto vale $P \to Q$?

> [!resposta] Ver a resposta
>
> **V**, seja qual for $Q$.

**3.** “Se passa das 22h, o portão fecha. O portão está aberto.” Conclusão?

> [!resposta] Ver a resposta
>
> **Não** passa das 22h (modus tollens).
