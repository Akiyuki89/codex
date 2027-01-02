> [!analogia] As sacolas do mercado
>
> Uma sacola com uma maçã não é uma maçã. Uma sacola **vazia** ainda é uma sacola. E uma sacola com uma sacola vazia dentro **não está vazia**. Se isso fez sentido, você já entendeu a parte de conjuntos em que mais se erra.

## Um exercício feito do começo ao fim

Um problema que não está na lista: **de 50 alunos, 28 fazem inglês e 20 fazem espanhol, e 9 não fazem nenhum dos dois. Quantos fazem os dois? E quantos só inglês?**

```conta
Preencher o desenho de fora para dentro
50 - 9 = 41 | tire quem está fora dos dois círculos: sobra a união
28 + 20 = 48 | somando os círculos, quem faz os dois é contado duas vezes
48 - 41 = 7 | o excesso é quem foi contado a mais: **7** fazem os dois
28 - 7 = 21 | só inglês: tire da lista de inglês os que também fazem espanhol
20 - 7 = 13 | só espanhol, do mesmo jeito
21 + 7 + 13 + 9 = 50 | prova real: os quatro pedaços não se misturam e somam a turma
```

## Fácil

**1.** $A = \{1, 2, 3\}$ e $B = \{3, 4\}$. Ache $A \cup B$ e $A \cap B$.

> [!resposta] Ver a resolução
>
> **União:** quem está em $A$ ou em $B$. Junte tudo e escreva cada um uma vez: $\{1, 2, 3, 4\}$. O 3 não se repete.
>
> **Interseção:** quem está nos dois. Só o 3: $\{3\}$.

**2.** Com os mesmos, ache $A \setminus B$ e $B \setminus A$.

> [!resposta] Ver a resolução
>
> $A \setminus B$ é o $A$ sem o que há de $B$. De 1, 2, 3, tire o 3: $\{1, 2\}$. O 4 não estava em $A$, e não muda nada.
>
> $B \setminus A$: de 3, 4, tire o 3: $\{4\}$.
>
> A ordem importa: as duas respostas são diferentes.

**3.** Quantos subconjuntos tem um conjunto de 5 elementos?

> [!resposta] Ver a resolução
>
> Para montar um subconjunto, pergunte a cada elemento: entra ou não entra? São 2 respostas para cada um dos 5:
>
> $$
> 2 \cdot 2 \cdot 2 \cdot 2 \cdot 2 = 2^5 = 32
> $$
>
> Entram na conta o vazio (ninguém entra) e o conjunto inteiro.

**4.** Quantos pares tem $\{a, b, c\} \times \{0, 1\}$?

> [!resposta] Ver a resolução
>
> Um par pega uma letra e um número: 3 escolhas vezes 2.
>
> $$
> 3 \cdot 2 = 6
> $$
>
> São $(a, 0), (a, 1), (b, 0), (b, 1), (c, 0), (c, 1)$.

**5.** $\varnothing$ e $\{\varnothing\}$ são iguais?

> [!resposta] Ver a resolução
>
> $\varnothing$ é uma sacola vazia: 0 elementos.
>
> $\{\varnothing\}$ é uma sacola com uma sacola vazia dentro: 1 elemento.
>
> **Não** são iguais.

## Médio

**6.** Em uma sala de 30, 18 gostam de samba, 15 de rock, e 8 dos dois. Quantos de nenhum?

> [!resposta] Ver a resolução
>
> Somando $18 + 15$, os 8 que gostam dos dois são contados duas vezes. Tire uma:
>
> $$
> 18 + 15 - 8 = 25
> $$
>
> Gostam de algo 25. Dos 30, sobram **5**.
>
> Confira: só samba 10, só rock 7, os dois 8, nenhum 5: soma 30.

**7.** $A = \{1, \{2\}\}$. Diga se é verdade: $2 \in A$; $\{2\} \in A$; $\{2\} \subseteq A$.

> [!resposta] Ver a resolução
>
> $A$ tem dois elementos: o 1 e o saco $\{2\}$.
>
> **$2 \in A$:** o 2 solto é um dos dois? Não, ele está dentro do saco. **F**.
>
> **$\{2\} \in A$:** o saco é um dos dois? É. **V**.
>
> **$\{2\} \subseteq A$:** para isso, todo elemento de $\{2\}$, que é o 2, teria de estar em $A$. Não está. **F**.

**8.** Liste $\mathcal{P}(\{1, 2\})$.

> [!resposta] Ver a resolução
>
> Vá por tamanho. Com nenhum: $\varnothing$. Com um: $\{1\}$ e $\{2\}$. Com dois: $\{1, 2\}$.
>
> $$
> \varnothing,\ \{1\},\ \{2\},\ \{1, 2\}
> $$
>
> Confira: $2^2 = 4$.

**9.** Simplifique $\overline{\overline{A} \cap \overline{B}}$.

> [!resposta] Ver a resolução
>
> De Morgan: o complemento de uma interseção é a união dos complementos. Cada barra se junta à que já estava:
>
> $$
> \overline{\overline{A} \cap \overline{B}} = \overline{\overline{A}} \cup \overline{\overline{B}} = A \cup B
> $$
>
> Em palavras: “não é verdade que está fora dos dois” quer dizer que está em algum.

**10.** Quantas partes de $\{1, \dots, 6\}$ contêm o 1?

> [!resposta] Ver a resolução
>
> O 1 tem de entrar: não há escolha para ele. Os outros cinco, de 2 a 6, escolhem entrar ou não:
>
> $$
> 1 \cdot 2^5 = 32
> $$
>
> É metade das $2^6 = 64$ partes, como se espera: a outra metade não tem o 1.

## Difícil

**11.** Quantas partes de $\{1, \dots, 6\}$ têm **ao menos um** número par?

> [!resposta] Ver a resolução
>
> “Ao menos um” pede o contrário: as partes **sem** nenhum par. Elas só usam 1, 3 e 5: $2^3 = 8$.
>
> Todas: $2^6 = 64$.
>
> $$
> 64 - 8 = 56
> $$
>
> O vazio está entre as 8 tiradas, e é certo: ele não tem par.

**12.** Simplifique $(A \cup B) \cap (A \cup \overline{B})$.

> [!resposta] Ver a resolução
>
> O $A$ está nos dois parênteses, com união. Use a distributiva ao contrário:
>
> $$
> A \cup (B \cap \overline{B})
> $$
>
> Ninguém está em $B$ e fora de $B$: a interseção é $\varnothing$.
>
> $A \cup \varnothing = A$.

**13.** Prove que $A \cap B \subseteq A \cup B$.

> [!resposta] Ver a resolução
>
> Para provar que um está contido no outro, pegue um elemento qualquer do primeiro.
>
> **Seja $x \in A \cap B$.** Então $x \in A$ **e** $x \in B$.
>
> Em particular, $x \in A$. Isso já faz valer “$x \in A$ **ou** $x \in B$”.
>
> Logo $x \in A \cup B$. Como $x$ era qualquer um, vale para todos. $\blacksquare$

**14.** Prove que $A \subseteq B$ se, e somente se, $A \cap B = A$.

> [!resposta] Ver a resolução
>
> “Se, e somente se” são duas provas.
>
> **Ida.** Suponha $A \subseteq B$. Mostre que $A \cap B$ e $A$ têm os mesmos elementos.
>
> Se $x \in A \cap B$, então $x \in A$. Se $x \in A$, então $x \in B$, porque $A \subseteq B$, e está nos dois. Iguais.
>
> **Volta.** Suponha $A \cap B = A$. Pegue $x \in A$. Como $A$ é igual a $A \cap B$, $x$ está em $A \cap B$, e portanto em $B$.
>
> Logo $A \subseteq B$. $\blacksquare$

**15.** De 100 pessoas, 60 leem jornal, 50 revista, 40 livro; 25 os dois primeiros, 20 jornal e livro, 15 revista e livro; 5 leem tudo. Quantas não leem nada?

> [!resposta] Ver a resolução
>
> **Some os três:** $60 + 50 + 40 = 150$. Quem lê dois foi contado 2 vezes; quem lê três, 3.
>
> **Tire os pares:** $150 - 25 - 20 - 15 = 90$. Quem lê tudo entrou 3 vezes e saiu 3: ficou com zero.
>
> **Devolva os que leem tudo:** $90 + 5 = 95$.
>
> $$
> 100 - 95 = 5
> $$
>
> **Confira pelo desenho:** só dois deles: $20, 15, 10$. Só jornal: $60 - 20 - 15 - 5 = 20$. Só revista: $50 - 20 - 10 - 5 = 15$. Só livro: $40 - 15 - 10 - 5 = 10$. Some: $20 + 15 + 10 + 20 + 15 + 10 + 5 = 95$.

## Muito difícil

**16.** Quantos pares $(X, Y)$ de partes de um conjunto de $n$ elementos têm $X \subseteq Y$?

> [!resposta] Ver a resolução
>
> Em vez de olhar os conjuntos, olhe **um elemento** e veja onde ele pode estar.
>
> Fora dos dois: pode. Só em $Y$: pode. Nos dois: pode. Só em $X$: **não**, porque $X \subseteq Y$.
>
> São 3 opções, e cada elemento escolhe sem depender dos outros:
>
> $$
> 3 \cdot 3 \cdots 3 = 3^n
> $$
>
> Confira com $n = 1$, conjunto $\{1\}$: $(\varnothing, \varnothing)$, $(\varnothing, \{1\})$ e $(\{1\}, \{1\})$. Três.

**17.** A diferença simétrica $A \triangle B$ reúne quem está em **exatamente um**. Prove que $(A \triangle B) \triangle B = A$.

> [!resposta] Ver a resolução
>
> Mostre que cada elemento $x$ está nos dois lados, ou em nenhum. Estar em $A \triangle B$ é estar em exatamente um.
>
> **$x$ fora de $B$.** Está em $A \triangle B$ quando está em $A$. Fazendo $\triangle B$ de novo, nada muda. No fim: está quando está em $A$.
>
> **$x$ em $B$.** Está em $A \triangle B$ quando **não** está em $A$. Na segunda vez, como está em $B$, inverte de novo. No fim: está quando está em $A$.
>
> Nos dois casos, o resultado é $A$. $\blacksquare$
>
> Exemplo: $A = \{1, 2\}$ e $B = \{2, 3\}$. $A \triangle B = \{1, 3\}$, e $\{1, 3\} \triangle \{2, 3\} = \{1, 2\}$.

**18.** $\mathcal{P}(A) \cup \mathcal{P}(B) = \mathcal{P}(A \cup B)$ sempre? E com $\cap$?

> [!resposta] Ver a resolução
>
> **Com a união, não.** Um contraexemplo: $A = \{1\}$ e $B = \{2\}$.
>
> À esquerda: $\varnothing, \{1\}, \{2\}$. À direita, as partes de $\{1, 2\}$: as mesmas e mais $\{1, 2\}$.
>
> A parte que mistura os dois não cabe em nenhum deles sozinho.
>
> **Com a interseção, sim.** Um conjunto $X$ está em $\mathcal{P}(A) \cap \mathcal{P}(B)$ quando $X \subseteq A$ e $X \subseteq B$.
>
> Isso diz que todo elemento de $X$ está em $A$ e em $B$, ou seja, em $A \cap B$. É o mesmo que $X \in \mathcal{P}(A \cap B)$.

**19.** Quantas partes de $\{1, \dots, 10\}$ não têm dois números **vizinhos**?

> [!resposta] Ver a resolução
>
> Seja $a_n$ a quantidade para $\{1, \dots, n\}$. Olhe o **último**, $n$.
>
> **$n$ fica fora:** o resto é uma parte boa de $\{1, \dots, n - 1\}$: $a_{n-1}$.
>
> **$n$ entra:** o vizinho $n - 1$ não pode. O resto vem de $\{1, \dots, n - 2\}$: $a_{n-2}$.
>
> $$
> a_n = a_{n-1} + a_{n-2}
> $$
>
> **Começo:** $a_1 = 2$ ($\varnothing$ e $\{1\}$) e $a_2 = 3$ ($\varnothing, \{1\}, \{2\}$).
>
> Some de dois em dois: 2, 3, 5, 8, 13, 21, 34, 55, 89, **144**.
>
> É Fibonacci. Confira $a_3 = 5$: $\varnothing, \{1\}, \{2\}, \{3\}, \{1, 3\}$.

**20.** Prove que não existe o conjunto de todos os conjuntos.

> [!resposta] Ver a resolução
>
> **Suponha** que exista $U$, com todos os conjuntos dentro.
>
> **Recorte:** é permitido separar, dentro de um conjunto, os que têm certa propriedade. Separe os que **não** têm a si mesmos como elemento:
>
> $$
> R = \{x \in U \mid x \notin x\}
> $$
>
> $R$ é um conjunto, e $U$ tem todos: $R \in U$. Pergunte: $R \in R$?
>
> **Se sim**, ele cumpre a condição de entrada: $R \notin R$. Choque.
>
> **Se não**, ele cumpre a condição, e está em $U$, então entra: $R \in R$. Choque.
>
> Nenhuma das duas respostas serve. O erro foi supor $U$: ele não existe. $\blacksquare$
>
> É o barbeiro que barbeia todos os que não se barbeiam, em versão de conjuntos.

## Errou algum? Volte aqui

- **1, 2, 6 e 15:** [Conjuntos e operações](/conceitos/conjuntos-e-operacoes)
- **3, 5, 7, 8, 10, 11, 16, 18 e 19:** [Conjunto das partes](/conceitos/conjunto-das-partes)
- **4:** [Produto cartesiano](/conceitos/produto-cartesiano)
- **9, 12 e 17:** [Leis dos conjuntos](/conceitos/leis-dos-conjuntos)
- **13 e 14:** [Provar que dois conjuntos são iguais](/conceitos/provar-igualdade-de-conjuntos)
- **20:** [Paradoxo de Russell](/conceitos/paradoxo-de-russell)
