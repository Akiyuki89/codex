> [!definicao]
>
> Um **predicado** é uma frase com uma ou mais variáveis, como $P(x)$: “$x$ é par”. Ele não é V nem F. **Troque o $x$** por alguém, e aí vira proposição.

> [!analogia] O formulário
>
> “Eu, ______, moro em ______.” Em branco, o papel não diz nada de ninguém. Preencheu com “Bia” e “Recife”, virou uma afirmação que dá para conferir. O predicado é o formulário em branco. O conjunto de pessoas que podem preenchê-lo é o **universo**.

```figura
titulo: x é par?
plano: 0 10 0 4.6
altura: 200
eixos: nenhum
retangulo erro: 1 2.7 1.3 1.2
texto erro: 1.65 3.3 | 1
retangulo verde: 2.3 2.7 1.3 1.2
texto verde: 2.95 3.3 | 2
retangulo erro: 3.6 2.7 1.3 1.2
texto erro: 4.25 3.3 | 3
retangulo verde: 4.9 2.7 1.3 1.2
texto verde: 5.55 3.3 | 4
retangulo erro: 6.2 2.7 1.3 1.2
texto erro: 6.85 3.3 | 5
retangulo verde: 7.5 2.7 1.3 1.2
texto verde: 8.15 3.3 | 6
retangulo erro: 1 0.7 1.3 1.2
texto erro: 1.65 1.3 | F
retangulo verde: 2.3 0.7 1.3 1.2
texto verde: 2.95 1.3 | V
retangulo erro: 3.6 0.7 1.3 1.2
texto erro: 4.25 1.3 | F
retangulo verde: 4.9 0.7 1.3 1.2
texto verde: 5.55 1.3 | V
retangulo erro: 6.2 0.7 1.3 1.2
texto erro: 6.85 1.3 | F
retangulo verde: 7.5 0.7 1.3 1.2
texto verde: 8.15 1.3 | V
```

## Preencher o buraco

$P(x)$: “$x > 3$”, com $x$ inteiro.

- $P(5)$: “$5 > 3$”. **V**.
- $P(2)$: “$2 > 3$”. **F**.
- $P(x)$ sozinho: nem V nem F.

## O universo importa

“$x^2 = 2$ para algum $x$.” Se $x$ é inteiro, falso. Se $x$ é real, verdadeiro: $\sqrt{2}$. A **mesma** frase, com outro universo, muda de valor.

> [!sim] Diga sempre de quem você está falando
>
> Antes de escrever $P(x)$, escreva “seja $x$ um número real” ou “seja $x$ um aluno da turma”.

## Mais de um buraco

$A(x, y)$: “$x$ é amigo de $y$”.

$A(\text{Ana}, \text{Bia})$ e $A(\text{Bia}, \text{Ana})$ são frases **diferentes**: a amizade nem sempre é correspondida. Predicados de dois buracos são [relações](/conceitos/o-que-e-uma-relacao).

## Do predicado ao conjunto

Quem torna $P(x)$ verdadeira forma um conjunto:

$$
\{x \in \mathbb{Z} \mid x > 3\} = \{4, 5, 6, \dots\}
$$

Por isso o “e” dos predicados é a interseção, e o “ou” é a união.

```conta
O “e” e o “ou”, com $x$ de 1 a 8
P(x): x > 3 \;\to\; \{4, 5, 6, 7, 8\} | quem torna o primeiro predicado V
Q(x): x \text{ é par} \;\to\; \{2, 4, 6, 8\} | quem torna o segundo V
P(x) \land Q(x) \;\to\; \{4, 6, 8\} | os que estão nas **duas** listas
P(x) \lor Q(x) \;\to\; \{2, 4, 5, 6, 7, 8\} | os que estão em pelo menos uma
```

> [!sim] Você usa isso todo dia
>
> O filtro da loja, “preço menor que 100 **e** cor azul”, é um predicado. O site preenche o buraco com cada produto e mostra os que dão V.

## Treine

**1.** $P(x)$: “$x$ divide 12”. Quanto valem $P(4)$ e $P(5)$?

> [!resposta] Ver a resposta
>
> $12 \div 4 = 3$, exato: $P(4)$ é **V**.
>
> $12 \div 5$ deixa resto 2: $P(5)$ é **F**.

**2.** Que conjunto $P(x)$ forma, com $x$ inteiro positivo?

> [!resposta] Ver a resposta
>
> Teste de 1 em 1, e pegue os pares: $1 \cdot 12$, $2 \cdot 6$, $3 \cdot 4$.
>
> Do 4 em diante, eles se repetem. Conjunto: **$\{1, 2, 3, 4, 6, 12\}$**.

**3.** “$x < x + 1$” é predicado ou proposição?

> [!resposta] Ver a resposta
>
> **Predicado**, porque tem um $x$ solto. Dá V para todo número, mas isso só se diz com um [quantificador](/conceitos/quantificadores).
