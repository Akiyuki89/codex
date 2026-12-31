> [!analogia] As sacolas do mercado
>
> Uma sacola com uma maçã não é uma maçã. Uma sacola **vazia** ainda é uma sacola. E uma sacola com uma sacola vazia dentro **não está vazia**. Se isso fez sentido, você já entendeu a parte de conjuntos em que mais se erra.

## Fácil

**1.** $A = \{1, 2, 3\}$ e $B = \{3, 4\}$. Ache $A \cup B$ e $A \cap B$.

> [!resposta] Ver a resolução
>
> $\{1, 2, 3, 4\}$ e $\{3\}$

**2.** Com os mesmos, ache $A \setminus B$ e $B \setminus A$.

> [!resposta] Ver a resolução
>
> $\{1, 2\}$ e $\{4\}$

**3.** Quantos subconjuntos tem um conjunto de 5 elementos?

> [!resposta] Ver a resolução
>
> $2^5 = 32$

**4.** Quantos pares tem $\{a, b, c\} \times \{0, 1\}$?

> [!resposta] Ver a resolução
>
> **6**

**5.** $\varnothing$ e $\{\varnothing\}$ são iguais?

> [!resposta] Ver a resolução
>
> **Não**: o primeiro tem 0 elementos; o segundo, 1.

## Médio

**6.** Em uma sala de 30, 18 gostam de samba, 15 de rock, e 8 dos dois. Quantos de nenhum?

> [!resposta] Ver a resolução
>
> $18 + 15 - 8 = 25$; sobram **5**.

**7.** $A = \{1, \{2\}\}$. Diga se é verdade: $2 \in A$; $\{2\} \in A$; $\{2\} \subseteq A$.

> [!resposta] Ver a resolução
>
> **F, V, F**. O elemento é o saco $\{2\}$, não o 2.

**8.** Liste $\mathcal{P}(\{1, 2\})$.

> [!resposta] Ver a resolução
>
> $\varnothing, \{1\}, \{2\}, \{1, 2\}$

**9.** Simplifique $\overline{\overline{A} \cap \overline{B}}$.

> [!resposta] Ver a resolução
>
> $A \cup B$

**10.** Quantas partes de $\{1, \dots, 6\}$ contêm o 1?

> [!resposta] Ver a resolução
>
> O 1 está decidido; os outros 5 escolhem: $2^5 = 32$.

## Difícil

**11.** Quantas partes de $\{1, \dots, 6\}$ têm **ao menos um** número par?

> [!resposta] Ver a resolução
>
> Todas menos as só de ímpares: $64 - 8 = 56$

**12.** Simplifique $(A \cup B) \cap (A \cup \overline{B})$.

> [!resposta] Ver a resolução
>
> $A \cup (B \cap \overline{B}) = A \cup \varnothing = A$

**13.** Prove que $A \cap B \subseteq A \cup B$.

> [!resposta] Ver a resolução
>
> Seja $x \in A \cap B$. Então $x \in A$.
>
> Logo, $x \in A$ ou $x \in B$: $x \in A \cup B$. $\blacksquare$

**14.** Prove que $A \subseteq B$ se, e somente se, $A \cap B = A$.

> [!resposta] Ver a resolução
>
> Ida: se $x \in A$, então $x \in B$, e $x \in A \cap B$. A outra inclusão é óbvia.
>
> Volta: se $x \in A = A \cap B$, então $x \in B$. $\blacksquare$

**15.** De 100 pessoas, 60 leem jornal, 50 revista, 40 livro; 25 os dois primeiros, 20 jornal e livro, 15 revista e livro; 5 leem tudo. Quantas não leem nada?

> [!resposta] Ver a resolução
>
> $60 + 50 + 40 - 25 - 20 - 15 + 5 = 95$.
>
> **5**

## Muito difícil

**16.** Quantos pares $(X, Y)$ de partes de um conjunto de $n$ elementos têm $X \subseteq Y$?

> [!resposta] Ver a resolução
>
> Cada elemento escolhe: fora dos dois, só em $Y$, ou nos dois. São 3 opções.
>
> $3^n$

**17.** A diferença simétrica $A \triangle B$ reúne quem está em **exatamente um**. Prove que $(A \triangle B) \triangle B = A$.

> [!resposta] Ver a resolução
>
> $x$ fora de $B$: está em $A \triangle B$ quando está em $A$, e $B$ não muda nada.
>
> $x$ em $B$: está em $A \triangle B$ quando **não** está em $A$; a segunda troca inverte de volta.
>
> É o ou exclusivo, que se desfaz sozinho. $\blacksquare$

**18.** $\mathcal{P}(A) \cup \mathcal{P}(B) = \mathcal{P}(A \cup B)$ sempre? E com $\cap$?

> [!resposta] Ver a resolução
>
> Com $\cup$, **não**: $A = \{1\}$, $B = \{2\}$; a parte $\{1, 2\}$ só está à direita.
>
> Com $\cap$, **sim**: $X \subseteq A$ e $X \subseteq B$ é o mesmo que $X \subseteq A \cap B$.

**19.** Quantas partes de $\{1, \dots, 10\}$ não têm dois números **vizinhos**?

> [!resposta] Ver a resolução
>
> Seja $a_n$. Se o $n$ fica fora: $a_{n-1}$. Se entra, o $n - 1$ sai: $a_{n-2}$.
>
> $a_1 = 2$, $a_2 = 3$: Fibonacci. 2, 3, 5, 8, 13, 21, 34, 55, 89, **144**.

**20.** Prove que não existe o conjunto de todos os conjuntos.

> [!resposta] Ver a resolução
>
> Suponha que exista, $U$. Então $R = \{x \in U \mid x \notin x\}$ seria um recorte permitido.
>
> $R \in R$ daria $R \notin R$; e $R \notin R$ daria $R \in R$.
>
> Contradição: $U$ não existe. $\blacksquare$

## Errou algum? Volte aqui

- **1, 2, 6 e 15:** [Conjuntos e operações](/conceitos/conjuntos-e-operacoes)
- **3, 5, 7, 8, 10, 11, 16, 18 e 19:** [Conjunto das partes](/conceitos/conjunto-das-partes)
- **4:** [Produto cartesiano](/conceitos/produto-cartesiano)
- **9, 12 e 17:** [Leis dos conjuntos](/conceitos/leis-dos-conjuntos)
- **13 e 14:** [Provar que dois conjuntos são iguais](/conceitos/provar-igualdade-de-conjuntos)
- **20:** [Paradoxo de Russell](/conceitos/paradoxo-de-russell)
