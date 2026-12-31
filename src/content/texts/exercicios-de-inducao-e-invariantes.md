> [!analogia] A fila de dominós e o baralho marcado
>
> Indução é a fila: derrube o primeiro, garanta que cada um derruba o próximo, e vá tomar café. Invariante é o baralho marcado: embaralhe quanto quiser, há uma marca que não sai. Se a marca do começo e a do fim são diferentes, o truque é impossível.

## Fácil

**1.** Na prova por indução, o que é a base?

> [!resposta] Ver a resolução
>
> Mostrar que vale no **primeiro** caso.

**2.** Na hipótese de indução, supõe-se o quê?

> [!resposta] Ver a resolução
>
> Que vale para **um** $n$ qualquer, para mostrar o $n + 1$.

**3.** Verifique a base de $1 + 3 + \cdots + (2n - 1) = n^2$.

> [!resposta] Ver a resolução
>
> $n = 1$: $1 = 1^2$. Certo.

**4.** O que a indução forte supõe a mais?

> [!resposta] Ver a resolução
>
> Que vale para **todos** os anteriores, e não só o último.

**5.** Você tem 10 moedas com a coroa para cima, e vira 2 de cada vez. O que não muda?

> [!resposta] Ver a resolução
>
> A **paridade** do número de caras.

## Médio

**6.** Prove que $1 + 3 + \cdots + (2n - 1) = n^2$.

> [!resposta] Ver a resolução
>
> Passo: $n^2 + (2n + 1) = (n + 1)^2$. Com a base, vale sempre. $\blacksquare$

**7.** Prove que $1 + 2 + 4 + \cdots + 2^n = 2^{n+1} - 1$.

> [!resposta] Ver a resolução
>
> Base: $1 = 2 - 1$.
>
> Passo: $2^{n+1} - 1 + 2^{n+1} = 2^{n+2} - 1$. $\blacksquare$

**8.** Prove que $2^n > n$ para todo $n \ge 0$.

> [!resposta] Ver a resolução
>
> Base: $1 > 0$.
>
> Passo: $2^{n+1} = 2 \cdot 2^n \ge 2(n + 1) > n + 1$, usando que $2^n > n$ dá $2^n \ge n + 1$. $\blacksquare$

**9.** Prove que $4^n - 1$ é múltiplo de 3.

> [!resposta] Ver a resolução
>
> Base: $0$.
>
> Passo: $4^{n+1} - 1 = 4(4^n - 1) + 3$, soma de múltiplos de 3. $\blacksquare$

**10.** Com 5 moedas de coroa para cima, virando 2 de cada vez, dá para ficar com todas de cara?

> [!resposta] Ver a resolução
>
> Caras começam em 0, par, e continuam pares. Cinco é ímpar: **não**.

## Difícil

**11.** Prove que $n! > 2^n$ para $n \ge 4$.

> [!resposta] Ver a resolução
>
> Base: $24 > 16$.
>
> Passo: $(n + 1)! = (n + 1)n! > (n + 1)2^n > 2 \cdot 2^n$. $\blacksquare$

**12.** Prove que toda quantia de 8 reais ou mais se paga só com notas de 3 e de 5.

> [!resposta] Ver a resolução
>
> Bases: $8 = 3 + 5$, $9 = 3 + 3 + 3$, $10 = 5 + 5$.
>
> Para $n \ge 11$, pague $n - 3$ (que é $\ge 8$) e junte uma nota de 3. $\blacksquare$

**13.** Prove que todo inteiro $n \ge 2$ é primo ou produto de primos.

> [!resposta] Ver a resolução
>
> Forte: suponha para todos os menores.
>
> Se $n$ é primo, pronto. Se não, $n = ab$ com $a$ e $b$ menores, e cada um é produto de primos. $\blacksquare$

**14.** Ache o erro: “todos os cavalos têm a mesma cor. Vale para 1. Se vale para $n$, em um grupo de $n + 1$ tire o primeiro: os outros têm a mesma cor; tire o último: idem. Logo, todos iguais.”

> [!resposta] Ver a resolução
>
> Os dois grupos precisam ter cavalos **em comum**.
>
> Com $n + 1 = 2$, não têm: um grupo é só o segundo, o outro é só o primeiro.
>
> O passo falha de 1 para 2, e a fila de dominós para ali.

**15.** Quebre um chocolate de $m \times n$ quadradinhos em pedaços unitários. Cada quebra parte **um** pedaço em dois. Quantas quebras?

> [!resposta] Ver a resolução
>
> Cada quebra aumenta o número de pedaços em **1**.
>
> De 1 até $mn$: sempre $mn - 1$, não importa a ordem.

## Muito difícil

**16.** Cubra um tabuleiro $2^n \times 2^n$ sem **uma** casa qualquer com peças em L de 3 casas. Prove que sempre dá.

> [!resposta] Ver a resolução
>
> Base: $2 \times 2$ sem uma casa é um L.
>
> Passo: divida em 4 quadros. Um tem o buraco. Ponha um L no centro, tomando uma casa de cada um dos **outros três**.
>
> Agora cada quadro tem um buraco, e a hipótese cobre os quatro. $\blacksquare$

**17.** No quadro estão os números de 1 a 10. Apague dois, $a$ e $b$, e escreva $a + b - 1$. Repita até sobrar um. Qual?

> [!resposta] Ver a resolução
>
> Cada passo tira **1** da soma e tira **1** da quantidade: soma menos quantidade não muda.
>
> Começa $55 - 10 = 45$. No fim há um número $x$: $x - 1 = 45$.
>
> **46**

**18.** Em um torneio, todos jogam contra todos, sem empates. Prove que dá para pôr os jogadores em fila com cada um tendo vencido o **seguinte**.

> [!resposta] Ver a resolução
>
> Indução. Com 1, óbvio.
>
> Tire o jogador $x$ e forme a fila dos outros. Ponha $x$ logo **antes** do primeiro da fila que ele venceu; se não venceu ninguém, no fim.
>
> Quem está antes dele o venceu, e ele venceu quem vem depois. $\blacksquare$

**19.** Há 13 camaleões cinza, 15 marrons e 17 vermelhos. Quando dois de cores diferentes se encontram, **ambos** viram a terceira cor. Podem ficar todos iguais?

> [!resposta] Ver a resolução
>
> Cada encontro muda as quantidades em $-1, -1, +2$: a **diferença** entre duas cores muda em 0 ou 3.
>
> Restos por 3 no começo: 1, 0, 2, todos diferentes, e continuam diferentes.
>
> Todos iguais seria 45, 0, 0: restos 0, 0, 0. **Não**.

**20.** São dados $2n$ pontos no plano, $n$ verdes e $n$ âmbar, sem três alinhados. Prove que dá para ligá-los em pares verde e âmbar com segmentos que **não se cruzam**.

> [!resposta] Ver a resolução
>
> Há um número finito de jeitos de parear. Escolha o de **menor soma** dos comprimentos.
>
> Se dois segmentos se cruzassem, trocar os parceiros daria dois lados no lugar de duas diagonais, com soma **menor** (desigualdade triangular).
>
> Contradição: o menor não tem cruzamentos. $\blacksquare$

## Errou algum? Volte aqui

- **1, 2, 3, 6, 7, 8, 9, 11, 16 e 18:** [Indução matemática](/conceitos/inducao-matematica)
- **4, 12 e 13:** [Indução forte](/conceitos/inducao-forte)
- **5, 10, 15, 17 e 19:** [Invariantes](/conceitos/invariantes-na-matematica)
- **14:** [Erros comuns em demonstrações](/conceitos/erros-comuns-em-demonstracoes)
- **20:** [Princípio do extremo](/conceitos/principio-do-extremo)
