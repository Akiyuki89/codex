> [!analogia] O teste do grupo da família
>
> Todo mundo está no grupo? (Reflexiva.) Se eu te bloqueei, você me bloqueou? (Simétrica.) Se eu conheço você e você conhece ela, eu conheço ela? (Transitiva.) Três perguntas bobas que separam uma turma, uma fila e uma bagunça.

## Fácil

**1.** “É irmão de” é reflexiva?

> [!resposta] Ver a resolução
>
> **Não**: ninguém é irmão de si mesmo.

**2.** “Tem a mesma idade que” é simétrica?

> [!resposta] Ver a resolução
>
> **Sim**.

**3.** $<$ nos números é transitiva?

> [!resposta] Ver a resolução
>
> **Sim**: $a < b$ e $b < c$ dão $a < c$.

**4.** Escreva os pares de “divide” em $\{1, 2, 4\}$.

> [!resposta] Ver a resolução
>
> $(1,1), (1,2), (1,4), (2,2), (2,4), (4,4)$

**5.** Quais três propriedades formam uma equivalência?

> [!resposta] Ver a resolução
>
> Reflexiva, simétrica e transitiva.

## Médio

**6.** Quantas classes tem “mesmo resto por 5” nos inteiros?

> [!resposta] Ver a resolução
>
> **5**

**7.** $R = \{(1,2), (2,1)\}$ em $\{1, 2\}$ é transitiva?

> [!resposta] Ver a resolução
>
> **Não**: $1 \to 2 \to 1$ pediria $(1, 1)$.

**8.** “Mora na mesma rua que” é equivalência (cada um em uma rua)?

> [!resposta] Ver a resolução
>
> **Sim**. As classes são as ruas.

**9.** Por que $\subseteq$ é ordem parcial, e não total?

> [!resposta] Ver a resolução
>
> $\{1\}$ e $\{2\}$ não se comparam.

**10.** Quantos traços tem o diagrama de Hasse dos divisores de 6?

> [!resposta] Ver a resolução
>
> 1–2, 1–3, 2–6, 3–6: **4**

## Difícil

**11.** Ache o fecho transitivo de $\{(a, b), (b, c), (c, a)\}$.

> [!resposta] Ver a resolução
>
> Todos alcançam todos, inclusive a si: os **9** pares.

**12.** Quantas relações reflexivas há em um conjunto de 4 elementos?

> [!resposta] Ver a resolução
>
> A diagonal é obrigatória; sobram $16 - 4 = 12$ pares livres.
>
> $2^{12} = 4.096$

**13.** E quantas simétricas?

> [!resposta] Ver a resolução
>
> Diagonal livre (4) e cada par de fora decide junto com o seu reflexo (6).
>
> $2^{10} = 1.024$

**14.** Prove que $a \sim b \iff a^2 = b^2$ é equivalência em $\mathbb{Z}$ e ache a classe do 3.

> [!resposta] Ver a resolução
>
> É “mesmo valor de $f(x) = x^2$”, e toda relação desse tipo é equivalência.
>
> $[3] = \{-3, 3\}$

**15.** Nos divisores de 36, ache os elementos que cobrem o 6 (logo acima no Hasse).

> [!resposta] Ver a resolução
>
> Multiplique por **um** primo: $12$ e $18$.

## Muito difícil

**16.** Ache o erro: “simétrica e transitiva implicam reflexiva: de $a\,R\,b$ vem $b\,R\,a$, e então $a\,R\,a$”.

> [!resposta] Ver a resolução
>
> Isso supõe que **existe** um $b$ com $a\,R\,b$.
>
> Se $a$ não se liga a ninguém, não há de onde tirar $a\,R\,a$. A relação vazia é o contraexemplo.

**17.** Quantas relações de equivalência há em um conjunto de 4 elementos?

> [!resposta] Ver a resolução
>
> São as partições: 1 bloco, 1; 2 blocos, 7; 3 blocos, 6; 4 blocos, 1.
>
> $1 + 7 + 6 + 1 = 15$ (número de Bell)

**18.** Em $\mathbb{Z} \times \mathbb{Z}^*$ (segundo diferente de zero), $(a, b) \sim (c, d)$ quando $ad = bc$. Prove a transitiva. O que são as classes?

> [!resposta] Ver a resolução
>
> $ad = bc$ e $cf = de$. Multiplique a primeira por $f$: $adf = bcf = bde$.
>
> $d \ne 0$: corte e fica $af = be$. $\blacksquare$
>
> São os **números racionais**: a classe de $(1, 2)$ é $\frac12$.

**19.** Prove que todo conjunto finito não vazio, com uma ordem parcial, tem um elemento **maximal**.

> [!resposta] Ver a resolução
>
> Comece em qualquer $a_1$. Se não é maximal, há $a_2$ acima. Se $a_2$ não é, há $a_3$…
>
> Pela transitiva e pela antissimétrica, nenhum se repete.
>
> O conjunto é finito: a subida para, e para em um maximal. $\blacksquare$

**20.** Entre 10 números diferentes em fila, há sempre 4 que sobem **ou** 4 que descem (não precisam ser vizinhos). Prove.

> [!resposta] Ver a resolução
>
> Dê a cada número o par ($s$, $d$): o tamanho da maior subida e da maior descida que **terminam** nele.
>
> Dois números nunca têm o mesmo par: se o segundo é maior, o $s$ dele é maior; se é menor, o $d$ é maior.
>
> Se tudo fosse até 3, haveria só $3 \cdot 3 = 9$ pares para 10 números. $\blacksquare$ (Erdős e Szekeres)

## Errou algum? Volte aqui

- **1, 2, 3, 7, 13 e 16:** [Reflexiva, simétrica e transitiva](/conceitos/propriedades-das-relacoes)
- **4 e 12:** [O que é uma relação](/conceitos/o-que-e-uma-relacao)
- **5, 8 e 14:** [Relação de equivalência](/conceitos/relacao-de-equivalencia)
- **6, 17 e 18:** [Classes de equivalência](/conceitos/classes-de-equivalencia)
- **9, 19 e 20:** [Relação de ordem](/conceitos/relacao-de-ordem)
- **10 e 15:** [Diagrama de Hasse](/conceitos/diagrama-de-hasse)
- **11:** [Fecho de uma relação](/conceitos/fecho-de-uma-relacao)
