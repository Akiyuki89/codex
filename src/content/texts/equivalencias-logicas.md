> [!definicao]
>
> Duas fórmulas são **equivalentes** ($\equiv$) quando têm **o mesmo valor em todas as linhas** da tabela-verdade. Uma pode entrar no lugar da outra sem mudar nada.

> [!analogia] Dois caminhos para a padaria
>
> “Vire à direita e ande três quadras” ou “ande três quadras e vire à direita”: os textos são diferentes, e às vezes levam a lugares diferentes. Quando os dois levam **sempre** à mesma padaria, são equivalentes, e você escolhe o mais curto.

```figura
titulo: As duas colunas são idênticas
plano: 0 9.4 0 6.4
altura: 270
eixos: nenhum
texto neutro: 1 5.8 | P  Q
texto verde: 4.2 5.8 | P → Q
texto lilas: 7.6 5.8 | ¬P ou Q
retangulo neutro: 0.4 4.1 0.7 1.1
texto neutro: 0.75 4.65 | V
retangulo neutro: 1.1 4.1 0.7 1.1
texto neutro: 1.45 4.65 | V
retangulo neutro: 0.4 3 0.7 1.1
texto neutro: 0.75 3.55 | V
retangulo neutro: 1.1 3 0.7 1.1
texto neutro: 1.45 3.55 | F
retangulo neutro: 0.4 1.9 0.7 1.1
texto neutro: 0.75 2.45 | F
retangulo neutro: 1.1 1.9 0.7 1.1
texto neutro: 1.45 2.45 | V
retangulo neutro: 0.4 0.8 0.7 1.1
texto neutro: 0.75 1.35 | F
retangulo neutro: 1.1 0.8 0.7 1.1
texto neutro: 1.45 1.35 | F
retangulo verde: 3.2 4.1 2 1.1
texto verde: 4.2 4.65 | V
retangulo erro: 3.2 3 2 1.1
texto erro: 4.2 3.55 | F
retangulo verde: 3.2 1.9 2 1.1
texto verde: 4.2 2.45 | V
retangulo verde: 3.2 0.8 2 1.1
texto verde: 4.2 1.35 | V
retangulo verde: 6.6 4.1 2 1.1
texto verde: 7.6 4.65 | V
retangulo erro: 6.6 3 2 1.1
texto erro: 7.6 3.55 | F
retangulo verde: 6.6 1.9 2 1.1
texto verde: 7.6 2.45 | V
retangulo verde: 6.6 0.8 2 1.1
texto verde: 7.6 1.35 | V
```

## As mais úteis

| Nome | Equivalência |
| --- | --- |
| Dupla negação | $\neg\neg P \equiv P$ |
| Trocar a ordem | $P \land Q \equiv Q \land P$ |
| Distributiva | $P \land (Q \lor R) \equiv (P \land Q) \lor (P \land R)$ |
| Absorção | $P \lor (P \land Q) \equiv P$ |
| Condicional | $P \to Q \equiv \neg P \lor Q$ |
| Contrapositiva | $P \to Q \equiv \neg Q \to \neg P$ |

A contrapositiva não precisa de tabela nova. Ela sai das outras linhas:

```conta
Da condicional à contrapositiva
P \to Q \equiv \neg P \lor Q | a linha “condicional” da tabela
\equiv Q \lor \neg P | no “ou”, a ordem não importa
\equiv \neg\neg Q \lor \neg P | dupla negação: pôr dois “não” não muda nada
\equiv \neg Q \to \neg P | a condicional lida ao contrário, com $\neg Q$ no lugar de $P$
```

E a absorção, pela tabela:

$$
\begin{array}{cc|c|c} P & Q & P \land Q & P \lor (P \land Q) \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \end{array}
$$

A última coluna é V, V, F, F: **igual à coluna de $P$**.

A distributiva é como $2(3 + 4) = 2 \cdot 3 + 2 \cdot 4$. Mas a lógica ganha uma de brinde: o “ou” também se distribui no “e”.

$$
P \lor (Q \land R) \equiv (P \lor Q) \land (P \lor R)
$$

Chame de $E$ o lado esquerdo e de $D$ o direito:

$$
\begin{array}{ccc|cc|ccc} P & Q & R & Q \land R & E & P \lor Q & P \lor R & D \\ \hline \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} & \verde{\text{V}} \\ \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \verde{\text{V}} & \erro{\text{F}} \\ \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} & \erro{\text{F}} \end{array}
$$

$E$ e $D$ são iguais nas oito linhas.

## Simplificar

**Um filtro diz: “é cliente, ou é cliente e comprou este mês”.** Simplifique.

É a absorção: $P \lor (P \land Q) \equiv P$. Basta “é cliente”. O resto não muda nada.

**Simplifique $\neg(\neg P \land Q) \land P$.**

### 1. Entre com o “não”

Pela [lei de De Morgan](/conceitos/leis-de-de-morgan), $\neg(\neg P \land Q) \equiv \neg\neg P \lor \neg Q \equiv P \lor \neg Q$. Ficou $(P \lor \neg Q) \land P$

### 2. Absorção

```conta
Por que sobra só o $P$
(P \lor \neg Q) \land P | o que temos
\equiv (P \lor \neg Q) \land (P \lor F) | $P \lor F$ é o próprio $P$
\equiv P \lor (\neg Q \land F) | distributiva do “ou”, de trás para a frente: o $P$ sai para fora
\equiv P \lor F | “e” com F dá sempre F
\equiv P | sobrou uma letra
```

Uma frase torta virou uma letra.

> [!sim] Como provar uma equivalência
>
> Dois jeitos: monte as duas tabelas e compare as colunas, ou vá trocando pedaços por equivalentes até uma virar a outra.

> [!atencao] Equivalente é mais do que “às vezes igual”
>
> $P \lor Q$ e $P \oplus Q$ concordam em três linhas de quatro. Uma linha diferente basta: **não** são equivalentes.

## Treine

**1.** $P \land P$ equivale a quê?

> [!resposta] Ver a resposta
>
> Com $P = V$: $V \land V = V$. Com $P = F$: $F \land F = F$.
>
> Igual a **$P$** nas duas linhas.

**2.** $\neg\neg\neg P$ equivale a quê?

> [!resposta] Ver a resposta
>
> $\neg\neg\neg P \equiv \neg(\neg\neg P) \equiv \neg P$: as duas de dentro se cancelam.
>
> Sobra **$\neg P$**.

**3.** $P \to Q$ e $Q \to P$ são equivalentes?

> [!resposta] Ver a resposta
>
> Com $P = V$ e $Q = F$: $P \to Q = F$, e $Q \to P = F \to V = V$.
>
> Uma linha diferente já decide: **não** são.
