> [!analogia] O juiz surdo para “é óbvio”
>
> Imagine que você explica tudo a um juiz simpático, mas que nunca viu nada de matemática e não aceita “dá para ver que”. A cada frase ele pergunta: **por quê?** Quando ele para de perguntar, a prova acabou.

## Fácil

**1.** Dê um contraexemplo: “todo número primo é ímpar”.

> [!resposta] Ver a resolução
>
> **2**

**2.** Escreva “$n$ é ímpar” com uma letra nova.

> [!resposta] Ver a resolução
>
> $n = 2k + 1$, com $k$ inteiro.

**3.** Para provar por absurdo que $\sqrt2$ é irracional, por onde se começa?

> [!resposta] Ver a resolução
>
> Supondo que ela é **racional**: $\sqrt2 = \frac{a}{b}$.

**4.** Dê um contraexemplo: “se $a > b$, então $a^2 > b^2$”.

> [!resposta] Ver a resolução
>
> $1 > -2$, mas $1 < 4$.

**5.** Quantos exemplos bastam para provar um “para todo” sobre os naturais?

> [!resposta] Ver a resolução
>
> **Nenhuma** quantidade: exemplo não prova “para todo”.

## Médio

**6.** Prove: a soma de dois ímpares é par.

> [!resposta] Ver a resolução
>
> $(2a + 1) + (2b + 1) = 2(a + b + 1)$ $\blacksquare$

**7.** Prove: o produto de dois ímpares é ímpar.

> [!resposta] Ver a resolução
>
> $(2a + 1)(2b + 1) = 2(2ab + a + b) + 1$ $\blacksquare$

**8.** Prove: se $n^2$ é par, então $n$ é par.

> [!resposta] Ver a resolução
>
> Contrapositiva: se $n$ é ímpar, $n^2$ é ímpar (questão anterior). $\blacksquare$

**9.** Prove: $n^2 + n$ é sempre par.

> [!resposta] Ver a resolução
>
> $n(n + 1)$: dois vizinhos, um deles é par. $\blacksquare$

**10.** Dê um contraexemplo: “$n^2 + n + 41$ é primo para todo $n \ge 0$”.

> [!resposta] Ver a resolução
>
> $n = 40$: $40 \cdot 41 + 41 = 41 \cdot 41$.

## Difícil

**11.** Prove: se $3n + 2$ é ímpar, então $n$ é ímpar.

> [!resposta] Ver a resolução
>
> Contrapositiva: se $n = 2k$, então $3n + 2 = 2(3k + 1)$, par. $\blacksquare$

**12.** Prove por casos: $|x| \cdot |y| = |xy|$.

> [!resposta] Ver a resolução
>
> Mesmo sinal (ou zero): $xy \ge 0$, e $|x||y| = xy$.
>
> Sinais opostos: $xy < 0$, e $|x||y| = -xy = |xy|$. $\blacksquare$

**13.** Prove: a soma de um racional com um irracional é irracional.

> [!resposta] Ver a resolução
>
> Suponha $r + x = s$, com $r$ e $s$ racionais.
>
> Então $x = s - r$ seria racional. Absurdo. $\blacksquare$

**14.** Prove que o resto de $n^2$ por 4 é 0 ou 1.

> [!resposta] Ver a resolução
>
> $n = 2k$: $4k^2$, resto 0.
>
> $n = 2k + 1$: $4(k^2 + k) + 1$, resto 1. $\blacksquare$

**15.** Prove que 2.027 não é soma de dois quadrados.

> [!resposta] Ver a resolução
>
> Pela anterior, a soma de dois quadrados deixa resto 0, 1 ou 2 por 4.
>
> $2.027 = 4 \cdot 506 + 3$: resto 3. Impossível. $\blacksquare$

## Muito difícil

**16.** Prove que $\sqrt3$ é irracional.

> [!resposta] Ver a resolução
>
> Suponha $\sqrt3 = \frac{a}{b}$, já simplificada. Então $a^2 = 3b^2$.
>
> $a^2$ é múltiplo de 3, logo $a$ também é: $a = 3c$.
>
> $9c^2 = 3b^2$, $b^2 = 3c^2$: $b$ também é múltiplo de 3. Mas a fração estava simplificada. $\blacksquare$

**17.** Prove que existem irracionais $a$ e $b$ com $a^b$ racional.

> [!resposta] Ver a resolução
>
> Olhe $x = \sqrt2^{\sqrt2}$. Se é racional, pronto: $a = b = \sqrt2$.
>
> Se é irracional, use $a = x$, $b = \sqrt2$: $x^{\sqrt2} = \sqrt2^{2} = 2$.
>
> Provamos que existe **sem saber qual** dos dois casos vale. $\blacksquare$

**18.** Prove que há infinitos primos.

> [!resposta] Ver a resolução
>
> Suponha que fossem só $p_1, \dots, p_k$. Seja $N = p_1 p_2 \cdots p_k + 1$.
>
> Dividido por qualquer um deles, $N$ deixa resto 1.
>
> Mas $N > 1$ tem algum divisor primo, que não está na lista. Absurdo. $\blacksquare$

**19.** Prove que, se $a$, $b$, $c$ são ímpares, $ax^2 + bx + c = 0$ não tem raiz racional.

> [!resposta] Ver a resolução
>
> Suponha a raiz $\frac{p}{q}$, simplificada: $ap^2 + bpq + cq^2 = 0$.
>
> $p$ e $q$ ímpares: soma de três ímpares, ímpar. Não é 0.
>
> Só um deles par: dois termos pares e um ímpar, soma ímpar. Não é 0.
>
> Os dois pares não pode: estava simplificada. $\blacksquare$

**20.** Prove que o tabuleiro 8 por 8 sem dois cantos **opostos** não pode ser coberto por dominós.

> [!resposta] Ver a resolução
>
> Cada dominó cobre uma casa clara e uma escura.
>
> Cantos opostos têm a **mesma cor**: sobram 32 de uma e 30 da outra.
>
> 31 dominós cobririam 31 de cada. Impossível. $\blacksquare$

## Errou algum? Volte aqui

- **1, 4 e 10:** [Contraexemplo](/conceitos/contraexemplo)
- **2, 6, 7 e 9:** [Prova direta](/conceitos/prova-direta)
- **3, 13, 16, 18 e 19:** [Prova por absurdo](/conceitos/prova-por-absurdo)
- **5:** [O que é uma demonstração](/conceitos/o-que-e-uma-demonstracao)
- **8 e 11:** [Prova pela contrapositiva](/conceitos/prova-pela-contrapositiva)
- **12, 14 e 15:** [Prova por casos](/conceitos/prova-por-casos)
- **17:** [Existência e unicidade](/conceitos/existencia-e-unicidade)
- **20:** [Invariantes](/conceitos/invariantes-na-matematica)
