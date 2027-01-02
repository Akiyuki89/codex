> [!definicao]
>
> Relações se resumem a **três perguntas** (e o laço, e a volta, e o atalho?). Funções, a **duas** (repete? sobra?).

> [!analogia] O manual do condomínio
>
> Ninguém lê inteiro. Mas, na hora do problema, você quer achar a regra em dez segundos.

```figura
titulo: O que muda entre as duas famosas
plano: 0 10 0 5.2
altura: 220
eixos: nenhum
retangulo ambar: 3.4 3.9 3.2 1.1
texto ambar: 5 4.45 | equivalência
retangulo lilas: 6.6 3.9 3.2 1.1
texto lilas: 8.2 4.45 | ordem
retangulo verde: 3.4 2.8 3.2 1.1
texto verde: 5 3.35 | sim
retangulo verde: 6.6 2.8 3.2 1.1
texto verde: 8.2 3.35 | sim
retangulo verde: 3.4 1.7 3.2 1.1
texto verde: 5 2.25 | sim
retangulo erro: 6.6 1.7 3.2 1.1
texto erro: 8.2 2.25 | não
retangulo verde: 3.4 0.6 3.2 1.1
texto verde: 5 1.15 | sim
retangulo verde: 6.6 0.6 3.2 1.1
texto verde: 8.2 1.15 | sim
texto neutro: 1.6 3.35 | reflexiva
texto neutro: 1.6 2.25 | simétrica
texto neutro: 1.6 1.15 | transitiva
```

## Conjuntos

| Escrita | Quer dizer |
| --- | --- |
| $x \in A$ | $x$ é elemento de $A$ |
| $A \subseteq B$ | todo $A$ está em $B$ |
| $A \cup B$ | em um **ou** no outro |
| $A \cap B$ | em um **e** no outro |
| $A \setminus B$ | em $A$, fora de $B$ |
| $\overline{A}$ | fora de $A$ |
| $\mathcal{P}(A)$ | todas as partes: $2^n$ |
| $A \times B$ | todos os pares: $mn$ |

## Leis que mais se usam

$$
\overline{A \cup B} = \overline{A} \cap \overline{B}
$$

$$
A \cap (B \cup C) = (A \cap B) \cup (A \cap C)
$$

$$
|A \cup B| = |A| + |B| - |A \cap B|
$$

## Relações

| Propriedade | Regra |
| --- | --- |
| Reflexiva | $a\,R\,a$ sempre |
| Simétrica | $a\,R\,b \Rightarrow b\,R\,a$ |
| Antissimétrica | ida e volta só se $a = b$ |
| Transitiva | $a\,R\,b$ e $b\,R\,c \Rightarrow a\,R\,c$ |

- **Equivalência** reparte em classes que não se cruzam.
- **Ordem** se desenha com o diagrama de Hasse.
- **Fecho transitivo:** quem alcança quem.

## Funções

| Tipo | Como provar |
| --- | --- |
| Injetora | $f(a) = f(b) \Rightarrow a = b$ |
| Sobrejetora | para cada $y$, ache um $x$ |
| Bijetora | as duas, ou mostre a inversa |

## Quantas existem

De um conjunto com $m$ para um com $n$:

- relações: $2^{mn}$
- funções: $n^m$
- injetoras: $n(n-1)\cdots(n-m+1)$
- bijetoras (se $m = n$): $n!$

## Infinitos

- **Enumeráveis:** $\mathbb{N}$, $\mathbb{Z}$, $\mathbb{Q}$, textos, programas.
- **Não enumeráveis:** $\mathbb{R}$, $\mathcal{P}(\mathbb{N})$.

> [!atencao] Os três tropeços
>
> Confundir $\in$ com $\subseteq$. Achar que “antissimétrica” é “não simétrica”. Provar igualdade de conjuntos só pela ida.

## Treine

**1.** Quantas funções vão de 3 elementos para 2?

> [!resposta] Ver a resposta
>
> Cada um dos 3 elementos escolhe entre 2 destinos: $2 \cdot 2 \cdot 2 = 2^3 =$ **$8$**.

**2.** “Divide” nos naturais é equivalência ou ordem?

> [!resposta] Ver a resposta
>
> **Ordem**: não é simétrica.

**3.** Quantas relações reflexivas há em 3 elementos?

> [!resposta] Ver a resposta
>
> São $3 \cdot 3 = 9$ pares possíveis. Os 3 da diagonal são obrigatórios.
>
> Sobram 6, e cada um entra ou não: $2^6 =$ **$64$**.
