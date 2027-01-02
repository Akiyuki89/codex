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

```conta
De múltiplo de 6 para múltiplo de 2 e de 3
x = 6k | $x$ é um múltiplo de 6 qualquer
x = 2 \cdot (3k) | $6 = 2 \cdot 3$: é múltiplo de 2
x = 3 \cdot (2k) | agora separe o 3: é múltiplo de 3
x \in B | cumpre as duas exigências
```

### Volta: $B \subseteq A$

```conta
De múltiplo de 2 e de 3 para múltiplo de 6
x = 2m \;\text{ e }\; x = 3n | as duas exigências, cada uma com a sua letra
3n = 2m \text{ é par} | é o mesmo número
n \text{ é par}:\; n = 2j | se $n$ fosse ímpar, $3n$ seria ímpar
x = 3 \cdot 2j = 6j | ponha no lugar
x \in A | múltiplo de 6 $\;\blacksquare$
```

Com um número: $18 = 2 \cdot 9 = 3 \cdot 6$. O 6 é par, $6 = 2 \cdot 3$, e $18 = 6 \cdot 3$ ✓.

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
> Ida: $x^2 = 4$ dá $x = 2$ ou $x = -2$, e os dois estão em $B$.
>
> Volta: $(-2)^2 = 4$ e $2^2 = 4$, então os dois estão em $A$.
>
> **Sim**, são iguais.

**2.** Para provar $A \ne B$, o que basta?

> [!resposta] Ver a resposta
>
> **Um** elemento que está em um e não no outro.
>
> Exemplo: múltiplos de 2 e múltiplos de 4. O 6 está só no primeiro.

**3.** Prove $A \cap B \subseteq A$.

> [!resposta] Ver a resposta
>
> Se $x \in A \cap B$, então $x \in A$ e $x \in B$. Em particular, $x \in A$.
