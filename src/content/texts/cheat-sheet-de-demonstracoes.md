> [!definicao]
>
> Todo o submódulo de Demonstrações em uma página.

> [!analogia] A caixa de ferramentas
>
> Prego pede martelo, parafuso pede chave. Quem só tem martelo bate em tudo. Olhe a **forma** da frase, e ela diz a ferramenta.

```figura
titulo: O que a frase pede
plano: 0 10 0 6.4
altura: 270
eixos: nenhum
retangulo verde: 0.2 4.6 4.6 1.4 | se P, então Q
texto neutro: 7.4 5.3 | direta, contrapositiva
retangulo ambar: 0.2 3.1 4.6 1.4 | todo natural n
texto neutro: 7.4 3.8 | indução
retangulo lilas: 0.2 1.6 4.6 1.4 | não existe, infinito
texto neutro: 7.4 2.3 | absurdo
retangulo erro: 0.2 0.1 4.6 1.4 | é falso!
texto neutro: 7.4 0.8 | contraexemplo
```

## Como começa cada uma

| Prova | Primeira linha |
| --- | --- |
| Direta | “Suponha $P$.” |
| Contrapositiva | “Suponha que $Q$ é falsa.” |
| Absurdo | “Suponha que a afirmação é falsa.” |
| Casos | “Há $n$ possibilidades:” |
| Existência | “Considere…” |
| Unicidade | “Suponha que há dois.” |
| Indução | “Para $n = 1$…” |
| Extremo | “Considere o menor…” |

## Frase e ferramenta

| Quero provar | Tente |
| --- | --- |
| $P \leftrightarrow Q$ | ida e volta |
| “Todo $x$…” | seja $x$ um qualquer |
| “Existe $x$…” | mostre um |
| “É impossível chegar a…” | invariante |
| “O processo termina” | algo que só diminui |
| “A conclusão tem não ou ou” | contrapositiva |

## As definições que mais se abrem

- $n$ é par: $n = 2k$. $\quad n$ é ímpar: $n = 2k + 1$.
- $a$ divide $b$: $b = a \cdot k$.
- $r$ é racional: $r = \frac{a}{b}$, com $b \ne 0$, simplificada.
- $A \subseteq B$: todo $x \in A$ está em $B$.

## Induções

| Tipo | Supõe |
| --- | --- |
| Comum | vale para $n$ |
| Forte | vale para **todos** até $n$ |
| Estrutural | vale para as **partes** |

> [!sim] No fim, confira
>
> Casos esquecidos (0, 1, vazio), divisão por zero, seta ao contrário.

## Treine

**1.** Que prova usar em “$1 + 3 + 5 + \cdots + (2n - 1) = n^2$”?

> [!resposta] Ver a resposta
>
> **Indução**. Base: $1 = 1^2$ ✓.
>
> Passo: some o próximo ímpar, $2n + 1$.
>
> $$
> n^2 + 2n + 1 = (n + 1)^2 \;\blacksquare
> $$

**2.** E em “todo número da forma $4k + 3$ é primo”?

> [!resposta] Ver a resposta
>
> Nenhuma: é falso.
>
> $4 \cdot 3 + 3 = 15 = 3 \cdot 5$. **Contraexemplo**: 15.

**3.** E em “se $n^3$ é par, então $n$ é par”?

> [!resposta] Ver a resposta
>
> **Contrapositiva**: $n$ ímpar leva a $n^3$ ímpar.
>
> $n^3 = n \cdot n \cdot n$ é um produto de três ímpares, e ímpar vezes ímpar é ímpar.
