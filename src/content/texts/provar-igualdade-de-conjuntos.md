> [!definicao]
>
> $A = B$ quando **$A \subseteq B$ e $B \subseteq A$**. Para provar $A \subseteq B$: pegue um $x$ **qualquer** de $A$ e mostre que $x \in B$. É a **dupla inclusão**.

> [!analogia] Duas listas de chamada
>
> O professor de Química e o de Física juram que têm a mesma turma. Como conferir? Pegue cada nome da lista de Química e ache na de Física. Bastou? Não! A de Física pode ter gente **a mais**. Faça também o caminho de volta.

```figura
titulo: Ida e volta
plano: 0 10 0 4.6
altura: 200
eixos: nenhum
passo: Ida: todo x de A está em B. Mas B pode ser maior.
disco verde: 5 2.2 1.1 | A
circulo ambar: 5 2.2 1.9
texto ambar: 7.5 2.2 | B
passo: Volta: todo x de B está em A. Agora são o mesmo.
disco verde: 5 2.2 1.5 | A = B
circulo ambar: 5 2.2 1.55
```

## Um exemplo com números

$A$: os múltiplos de 6. $B$: os números que são múltiplos de 2 **e** de 3. Prove $A = B$.

### Ida: $A \subseteq B$

Seja $x \in A$: $x = 6k$. Então $x = 2(3k)$ e $x = 3(2k)$. É múltiplo dos dois: $x \in B$.

### Volta: $B \subseteq A$

Seja $x \in B$: $x = 2m$ e $x = 3n$. Então $3n$ é par, o que obriga $n$ a ser par, $n = 2j$. Logo $x = 6j \in A$. $\blacksquare$

## Provar uma lei

**$\overline{A \cup B} = \overline{A} \cap \overline{B}$**

Seja $x$ qualquer:

| Passo | Motivo |
| --- | --- |
| $x \in \overline{A \cup B}$ | começo |
| não é verdade que $x \in A$ ou $x \in B$ | definição |
| $x \notin A$ **e** $x \notin B$ | De Morgan da lógica |
| $x \in \overline{A} \cap \overline{B}$ | definição |

Cada passo vale **nos dois sentidos**, então a ida e a volta saíram juntas. $\blacksquare$

> [!sim] “Seja $x$ qualquer”
>
> É a frase mágica. Você não escolheu um $x$ conveniente: ele é um anônimo, só com a etiqueta “está em $A$”. O que valer para ele vale para todos.

> [!atencao] Parar na metade
>
> Mostrar só $A \subseteq B$ prova que $A$ **cabe** em $B$. Os múltiplos de 6 cabem nos pares, e não são todos os pares.

## Provar que algo é vazio

Suponha que há um $x$ lá dentro e chegue a uma contradição. $A \cap \overline{A}$: $x$ estaria e não estaria em $A$. Absurdo. É vazio.

## Treine

**1.** $A = \{x \in \mathbb{Z} \mid x^2 = 4\}$ e $B = \{-2, 2\}$. São iguais?

> [!resposta] Ver a resposta
>
> **Sim**: $x^2 = 4$ dá só esses dois, e os dois satisfazem.

**2.** Para provar $A \ne B$, o que basta?

> [!resposta] Ver a resposta
>
> **Um** elemento que está em um e não no outro.

**3.** Prove $A \cap B \subseteq A$.

> [!resposta] Ver a resposta
>
> Se $x \in A \cap B$, então $x \in A$ e $x \in B$. Em particular, $x \in A$.
