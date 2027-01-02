> [!analogia] O teste do grupo da família
>
> Todo mundo está no grupo? (Reflexiva.) Se eu te bloqueei, você me bloqueou? (Simétrica.) Se eu conheço você e você conhece ela, eu conheço ela? (Transitiva.) Três perguntas bobas que separam uma turma, uma fila e uma bagunça.

## Um exercício feito do começo ao fim

Uma relação que não está na lista: **nos inteiros, $a \sim b$ quando $a + b$ é par. É uma equivalência? Quais são as classes?**

```conta
Três perguntas e um retrato das classes
a + a = 2a | **reflexiva**: a soma de um número com ele mesmo é par, sempre
a + b = b + a | **simétrica**: a ordem da soma não importa
a + b = 2m,\quad b + c = 2n | para a **transitiva**, suponha as duas ligações
a + c = 2m + 2n - 2b | some as duas e tire o $b$, que entrou duas vezes
a + c = 2(m + n - b) | é par: as três propriedades valem, e é **equivalência**
[0] = \{\ldots, -2, 0, 2, 4, \ldots\} | quem soma par com o 0: os pares
[1] = \{\ldots, -1, 1, 3, 5, \ldots\} | os ímpares; só há **duas** classes, sem ninguém de fora
```

## Fácil

**1.** “É irmão de” é reflexiva?

> [!resposta] Ver a resolução
>
> Reflexiva quer dizer: cada um se liga a **si mesmo**. Alguém é irmão de si mesmo?
>
> **Não**. Um que falhe já derruba.

**2.** “Tem a mesma idade que” é simétrica?

> [!resposta] Ver a resolução
>
> Simétrica: se vale de um lado, vale do outro. Se Ana tem a idade de Beto, Beto tem a de Ana.
>
> **Sim**, sempre.

**3.** $<$ nos números é transitiva?

> [!resposta] Ver a resolução
>
> Transitiva: duas ligações seguidas dão a ligação direta.
>
> Se $a < b$ e $b < c$, na reta $a$ está à esquerda de $b$, que está à esquerda de $c$. Então $a < c$: **sim**.

**4.** Escreva os pares de “divide” em $\{1, 2, 4\}$.

> [!resposta] Ver a resolução
>
> Tome cada número e pergunte quem ele divide.
>
> O 1 divide todos: $(1,1), (1,2), (1,4)$. O 2 divide 2 e 4: $(2,2), (2,4)$. O 4 só divide o 4: $(4,4)$.
>
> São **6** pares. $(4, 2)$ não entra: 4 não divide 2.

**5.** Quais três propriedades formam uma equivalência?

> [!resposta] Ver a resolução
>
> **Reflexiva** (cada um consigo), **simétrica** (vale nos dois sentidos) e **transitiva** (duas ligações dão a direta).
>
> Com as três, o conjunto se parte em classes, sem sobras e sem misturas.

## Médio

**6.** Quantas classes tem “mesmo resto por 5” nos inteiros?

> [!resposta] Ver a resolução
>
> Os restos possíveis por 5 são 0, 1, 2, 3 e 4. Cada resto é uma classe: **5**.
>
> Por exemplo, a do 2 é $\{\ldots, -3, 2, 7, 12, \ldots\}$.

**7.** $R = \{(1,2), (2,1)\}$ em $\{1, 2\}$ é transitiva?

> [!resposta] Ver a resolução
>
> Procure duas ligações seguidas. $(1, 2)$ e depois $(2, 1)$: de 1 a 2, e de 2 a 1. A direta seria $(1, 1)$.
>
> $(1, 1)$ não está em $R$: **não** é transitiva.
>
> Também faltaria $(2, 2)$, pelo outro caminho.

**8.** “Mora na mesma rua que” é equivalência (cada um em uma rua)?

> [!resposta] Ver a resolução
>
> **Reflexiva:** cada um mora na sua própria rua. **Simétrica:** se moro na sua, você mora na minha. **Transitiva:** mesma rua, e mesma rua, dá mesma rua.
>
> **Sim**. As classes são as ruas: cada pessoa está em uma, e só uma.

**9.** Por que $\subseteq$ é ordem parcial, e não total?

> [!resposta] Ver a resolução
>
> Na ordem total, quaisquer dois se comparam. Aqui, $\{1\} \subseteq \{2\}$? Não. $\{2\} \subseteq \{1\}$? Também não.
>
> $\{1\}$ e $\{2\}$ **não se comparam**. Há pares sem ordem, e a ordem é parcial.

**10.** Quantos traços tem o diagrama de Hasse dos divisores de 6?

> [!resposta] Ver a resolução
>
> Os divisores são 1, 2, 3 e 6. No Hasse só se desenha a ligação **direta**, sem ninguém no meio.
>
> 1–2, 1–3, 2–6 e 3–6: **4** traços.
>
> 1–6 não se desenha: passa pelo 2.

## Difícil

**11.** Ache o fecho transitivo de $\{(a, b), (b, c), (c, a)\}$.

> [!resposta] Ver a resolução
>
> O fecho acrescenta $(x, z)$ sempre que dá para ir de $x$ a $z$ andando.
>
> **De $a$:** chega a $b$, a $c$ e, dando a volta, a $a$. Entram $(a, a), (a, b), (a, c)$.
>
> **De $b$ e de $c$**, o mesmo: a roda passa por todos.
>
> $$
> 3 \cdot 3 = 9
> $$
>
> Todos os **9** pares.

**12.** Quantas relações reflexivas há em um conjunto de 4 elementos?

> [!resposta] Ver a resolução
>
> Uma relação é um conjunto de pares, e há $4 \cdot 4 = 16$ pares possíveis.
>
> Reflexiva: os 4 da diagonal, $(1,1)$ a $(4,4)$, são **obrigatórios**. Sem escolha.
>
> Os outros $16 - 4 = 12$ entram ou não:
>
> $$
> 2^{12} = 4.096
> $$

**13.** E quantas simétricas?

> [!resposta] Ver a resolução
>
> Olhe a tabela 4 por 4.
>
> **Diagonal:** 4 casas, livres.
>
> **Fora dela:** 12 casas, mas $(1, 2)$ e $(2, 1)$ decidem juntas. São $\frac{12}{2} = 6$ decisões.
>
> $$
> 2^{4 + 6} = 2^{10} = 1.024
> $$

**14.** Prove que $a \sim b \iff a^2 = b^2$ é equivalência em $\mathbb{Z}$ e ache a classe do 3.

> [!resposta] Ver a resolução
>
> Confira as três.
>
> **Reflexiva:** $a^2 = a^2$. **Simétrica:** se $a^2 = b^2$, então $b^2 = a^2$. **Transitiva:** se $a^2 = b^2$ e $b^2 = c^2$, então $a^2 = c^2$.
>
> Todas vêm do sinal de igual. Por isso, toda relação do tipo “mesmo valor de $f$” é equivalência.
>
> **A classe do 3:** os $b$ com $b^2 = 9$. São 3 e $-3$:
>
> $$
> [3] = \{-3, 3\}
> $$

**15.** Nos divisores de 36, ache os elementos que cobrem o 6 (logo acima no Hasse).

> [!resposta] Ver a resolução
>
> Cobrir é estar logo acima, sem ninguém no meio.
>
> Os divisores de 36 acima do 6, isto é, múltiplos dele: 12, 18 e 36.
>
> $12 = 6 \cdot 2$ e $18 = 6 \cdot 3$: só um primo a mais. Nada cabe no meio.
>
> $36 = 6 \cdot 6$: no meio estão o 12 e o 18. Não cobre.
>
> Resposta: **12 e 18**.

## Muito difícil

**16.** Ache o erro: “simétrica e transitiva implicam reflexiva: de $a\,R\,b$ vem $b\,R\,a$, e então $a\,R\,a$”.

> [!resposta] Ver a resolução
>
> Siga o argumento: “de $a\,R\,b$ vem…”. De qual $b$?
>
> Ele supõe que **existe** alguém ligado a $a$. Se $a$ não se liga a ninguém, a conta nem começa.
>
> **Contraexemplo:** em $\{1, 2, 3\}$, $R = \{(1,1), (1,2), (2,1), (2,2)\}$. É simétrica e transitiva. Mas falta $(3, 3)$: não é reflexiva.
>
> O 3 está sozinho, e ninguém garantiu nada sobre ele. A relação vazia também serve.

**17.** Quantas relações de equivalência há em um conjunto de 4 elementos?

> [!resposta] Ver a resolução
>
> Cada equivalência é um jeito de partir o conjunto em blocos. Conte pelo número de blocos.
>
> **1 bloco:** todos juntos: 1.
>
> **2 blocos:** de tamanhos $3 + 1$, escolha quem fica só: 4. De tamanhos $2 + 2$: $\frac{\binom{4}{2}}{2} = 3$. Total 7.
>
> **3 blocos:** uma dupla e dois sozinhos: $\binom{4}{2} = 6$.
>
> **4 blocos:** cada um por si: 1.
>
> $$
> 1 + 7 + 6 + 1 = 15
> $$
>
> É o número de Bell. No $2 + 2$ divide-se por 2 porque escolher $\{1, 2\}$ ou $\{3, 4\}$ dá a mesma partição.

**18.** Em $\mathbb{Z} \times \mathbb{Z}^*$ (segundo diferente de zero), $(a, b) \sim (c, d)$ quando $ad = bc$. Prove a transitiva. O que são as classes?

> [!resposta] Ver a resolução
>
> Suponha $(a, b) \sim (c, d)$ e $(c, d) \sim (e, f)$:
>
> $$
> ad = bc \qquad cf = de
> $$
>
> Quer-se $af = be$, sem $c$ nem $d$.
>
> **Multiplique a primeira por $f$:** $adf = bcf$.
>
> **Troque $cf$ por $de$:** $adf = bde$.
>
> **Corte o $d$**, que não é zero: $af = be$. $\blacksquare$
>
> **As classes.** $(1, 2)$, $(2, 4)$ e $(-3, -6)$ estão juntos: $1 \cdot 4 = 2 \cdot 2$. São as frações iguais a $\frac{1}{2}$.
>
> Cada classe é um **número racional**. É por isso que o segundo não pode ser zero: a transitiva quebraria no corte.

**19.** Prove que todo conjunto finito não vazio, com uma ordem parcial, tem um elemento **maximal**.

> [!resposta] Ver a resolução
>
> Maximal é quem não tem ninguém acima.
>
> **Suba.** Comece em qualquer $a_1$. Se é maximal, acabou. Se não, há um $a_2$ acima dele. Se $a_2$ não é maximal, há um $a_3$ acima. E assim por diante.
>
> **Ninguém se repete.** Se voltasse a um $a_i$ depois de passar por $a_j$, a transitiva daria $a_j$ abaixo de $a_i$, e a subida, $a_i$ abaixo de $a_j$. Pela antissimétrica, seriam o mesmo. Mas cada passo vai a um diferente.
>
> **O conjunto é finito:** sem repetir, a subida tem de parar. Ela só para em um maximal. $\blacksquare$
>
> Nos números inteiros, infinitos, a subida não para, e não há maximal.

**20.** Entre 10 números diferentes em fila, há sempre 4 que sobem **ou** 4 que descem (não precisam ser vizinhos). Prove.

> [!resposta] Ver a resolução
>
> **Dê um rótulo a cada número:** o par $(s, d)$. $s$ é o tamanho da maior subida que **termina** nele; $d$, o da maior descida.
>
> Exemplo com 3, 1, 4: o 3 tem $(1, 1)$; o 1, $(1, 2)$; o 4, $(2, 1)$.
>
> **Dois números nunca têm o mesmo rótulo.** Tome $x$ antes de $y$. Se $y > x$, a maior subida que acaba em $x$ pode ganhar o $y$: o $s$ de $y$ é maior. Se $y < x$, a descida ganha o $y$: o $d$ é maior.
>
> **Suponha que não há 4 que sobem nem 4 que descem.** Então $s$ e $d$ só valem 1, 2 ou 3:
>
> $$
> 3 \cdot 3 = 9 \text{ rótulos}
> $$
>
> São 10 números, e dois teriam o mesmo. Impossível. $\blacksquare$
>
> Com 9 números pode falhar: 3, 2, 1, 6, 5, 4, 9, 8, 7. É o teorema de Erdős e Szekeres.

## Errou algum? Volte aqui

- **1, 2, 3, 7, 13 e 16:** [Reflexiva, simétrica e transitiva](/conceitos/propriedades-das-relacoes)
- **4 e 12:** [O que é uma relação](/conceitos/o-que-e-uma-relacao)
- **5, 8 e 14:** [Relação de equivalência](/conceitos/relacao-de-equivalencia)
- **6, 17 e 18:** [Classes de equivalência](/conceitos/classes-de-equivalencia)
- **9, 19 e 20:** [Relação de ordem](/conceitos/relacao-de-ordem)
- **10 e 15:** [Diagrama de Hasse](/conceitos/diagrama-de-hasse)
- **11:** [Fecho de uma relação](/conceitos/fecho-de-uma-relacao)
