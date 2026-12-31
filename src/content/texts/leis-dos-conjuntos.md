> [!definicao]
>
> União ($\cup$), interseção ($\cap$) e complemento ($\overline{A}$, o que está **fora** de $A$) seguem as mesmas leis de **ou**, **e** e **não**.

> [!analogia] Duas línguas, uma história
>
> “Está na festa ou na piscina” e “pertence a $F \cup P$” contam a mesma história, uma em português de lógica, outra em português de conjuntos. Quem aprendeu as regras de uma já sabe as da outra. É só traduzir.

```figura
titulo: Fora da união é fora dos dois
plano: 0 10 0 5.4
altura: 230
eixos: nenhum
passo: A união, em verde. O que sobra fora?
retangulo neutro: 0.4 0.4 9.2 4.6
disco verde: 3.9 2.7 1.6 | A @ 3 2.7
disco verde: 6.1 2.7 1.6 | B @ 7 2.7
passo: Fora de A e fora de B: a mesma região.
retangulo ambar: 0.4 0.4 9.2 4.6
circulo neutro: 3.9 2.7 1.6 | A @ 3 2.7
circulo neutro: 6.1 2.7 1.6 | B @ 7 2.7
texto ambar: 1.3 4.4 | aqui
```

## O dicionário

| Lógica | Conjuntos |
| --- | --- |
| $P \lor Q$ | $A \cup B$ |
| $P \land Q$ | $A \cap B$ |
| $\neg P$ | $\overline{A}$ |
| $P \to Q$ | $A \subseteq B$ |
| F (contradição) | $\varnothing$ |
| V (tautologia) | universo $U$ |

## As leis

**De Morgan**

$$
\overline{A \cup B} = \overline{A} \cap \overline{B} \qquad \overline{A \cap B} = \overline{A} \cup \overline{B}
$$

**Distributiva**

$$
A \cap (B \cup C) = (A \cap B) \cup (A \cap C)
$$

$$
A \cup (B \cap C) = (A \cup B) \cap (A \cup C)
$$

**Absorção:** $A \cup (A \cap B) = A$

**Diferença:** $A \setminus B = A \cap \overline{B}$

## Usar

**Simplifique $(A \cap B) \cup (A \cap \overline{B})$.**

### 1. Ponha $A$ em evidência

$A \cap (B \cup \overline{B})$

### 2. $B$ com o que está fora de $B$ é tudo

$A \cap U = A$

“Alunos que vieram de ônibus e alunos que não vieram de ônibus” são, juntos, os alunos.

**$A \setminus (B \cup C)$** é igual a $(A \setminus B) \cap (A \setminus C)$. “Fora de $B$ ou $C$” é “fora de $B$ **e** fora de $C$”.

> [!atencao] Não é a aritmética
>
> Em números, $a + bc$ não é $(a + b)(a + c)$. Em conjuntos, é! E $A \cup A = A$, não “$2A$”. Leia as leis, não chute pelo costume.

> [!sim] Desenhe
>
> Com dois ou três conjuntos, um diagrama de Venn mostra se a lei é verdadeira. Para **provar**, veja [provar que dois conjuntos são iguais](/conceitos/provar-igualdade-de-conjuntos).

## Treine

**1.** $U = \{1, \dots, 6\}$, $A = \{1, 2\}$, $B = \{2, 3\}$. Ache $\overline{A \cup B}$.

> [!resposta] Ver a resposta
>
> $\{4, 5, 6\}$

**2.** Simplifique $\overline{\overline{A} \cup B}$.

> [!resposta] Ver a resposta
>
> $A \cap \overline{B}$, que é $A \setminus B$.

**3.** Se $A \subseteq B$, quanto são $A \cup B$ e $A \cap B$?

> [!resposta] Ver a resposta
>
> $B$ e $A$.
