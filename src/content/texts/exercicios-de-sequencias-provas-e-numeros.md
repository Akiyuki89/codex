> [!analogia] Os dominós
>
> Esta lista tem muito de dominó. Na **sequência**, cada peça diz qual é a próxima. Na **indução**, você mostra que a primeira cai e que cada uma derruba a seguinte. No **resto**, as peças formam um círculo, e tudo volta a se repetir. Procure sempre a regra de uma peça para a outra.

## Fácil

**1.** Em uma PA, $a_1 = 7$ e a razão é 4. Qual é o 20º termo?

> [!resposta] Ver a resolução
>
> Do 1º ao 20º são **19** passos.
>
> $7 + 19 \cdot 4 = 83$

**2.** Em uma PG, $a_1 = 5$ e a razão é 2. Qual é o 8º termo?

> [!resposta] Ver a resolução
>
> São 7 multiplicações por 2.
>
> $5 \cdot 2^7 = 640$

**3.** Calcule $\displaystyle\sum_{k=1}^{4} (2k + 1)$.

> [!resposta] Ver a resolução
>
> Troque $k$ por 1, 2, 3 e 4: $3 + 5 + 7 + 9 = 24$.

**4.** Calcule $(3 + 2i) + (1 - 5i)$ e $(3 + 2i)(1 - 5i)$.

> [!resposta] Ver a resolução
>
> Soma: $4 - 3i$.
>
> Produto: $3 - 15i + 2i - 10i^2$. Como $i^2 = -1$, o último vira $+10$.
>
> $13 - 13i$

**5.** Ache o MDC e o MMC de 24 e 36.

> [!resposta] Ver a resolução
>
> $24 = 2^3 \cdot 3$ e $36 = 2^2 \cdot 3^2$.
>
> MDC: o que têm em comum, $2^2 \cdot 3 = 12$.
>
> MMC: o maior de cada, $2^3 \cdot 3^2 = 72$.

## Médio

**6.** Em uma PA, $a_3 = 11$ e $a_8 = 31$. Ache a razão e o primeiro termo.

> [!resposta] Ver a resolução
>
> Do 3º ao 8º são 5 passos, e o valor subiu 20. Razão $\frac{20}{5} = 4$.
>
> Volte 2 passos do 3º: $11 - 8 = 3$.
>
> $a_1 = 3$

**7.** Quanto é $1 + \dfrac{1}{3} + \dfrac{1}{9} + \dfrac{1}{27} + \cdots$, sem parar?

> [!resposta] Ver a resolução
>
> PG infinita de razão $\frac{1}{3}$, menor que 1: a soma existe.
>
> $$
> \frac{1}{1 - \frac{1}{3}} = \frac{3}{2}
> $$

**8.** Que dia da semana será daqui a 100 dias, se hoje é terça?

> [!resposta] Ver a resolução
>
> Os dias se repetem de 7 em 7. $100 = 14 \cdot 7 + 2$.
>
> Terça mais 2: **quinta**.

**9.** Prove ou derrube: “se $n$ é ímpar, $n^2 + n$ é par”.

> [!resposta] Ver a resolução
>
> $n^2 + n = n(n + 1)$: dois números seguidos multiplicados.
>
> Um deles é sempre par. Então o produto é par. **Verdade.**
>
> E vale para qualquer inteiro, não só para os ímpares.

**10.** Resolva $x^2 - 4x + 13 = 0$.

> [!resposta] Ver a resolução
>
> $\Delta = 16 - 52 = -36$. Nos reais, não há solução.
>
> $\sqrt{-36} = 6i$
>
> $x = \frac{4 \pm 6i}{2} = 2 \pm 3i$

## Difícil

**11.** Prove por indução que $1 + 3 + 5 + \cdots + (2n - 1) = n^2$.

> [!resposta] Ver a resolução
>
> **Primeira peça:** com $n = 1$, $1 = 1^2$. Certo.
>
> **Uma derruba a outra:** suponha que vale para $n$. O próximo ímpar é $2n + 1$.
>
> $$
> n^2 + (2n + 1) = (n + 1)^2
> $$
>
> É a mesma fórmula, com $n + 1$. Vale para todos.

**12.** Qual é o último algarismo de $7^{2026}$?

> [!resposta] Ver a resolução
>
> Olhe só o final das potências de 7: $7, 9, 3, 1, 7, 9, \ldots$ Repete de 4 em 4.
>
> $2026 = 506 \cdot 4 + 2$. É o segundo do ciclo.
>
> Último algarismo: **9**.

**13.** Prove que não existe o maior número primo.

> [!resposta] Ver a resolução
>
> Suponha que exista. Então a lista de primos acaba: $2, 3, 5, \ldots, p$.
>
> Multiplique **todos** e some 1.
>
> Esse número deixa resto 1 na divisão por qualquer primo da lista.
>
> Então o primo que o divide **não está** na lista. Contradição: a lista nunca acaba.

**14.** Multiplicar por $i$ gira um ponto em quantos graus? Calcule $(1 + i)^8$ usando giros.

> [!resposta] Ver a resolução
>
> $i$ leva $(1, 0)$ para $(0, 1)$: gira **$90°$**.
>
> $1 + i$ tem tamanho $\sqrt{2}$ e ângulo $45°$.
>
> Na potência 8: tamanho $(\sqrt{2})^8 = 16$ e ângulo $8 \cdot 45° = 360°$, uma volta inteira.
>
> Resposta: **16**.

**15.** Um cofre pede um número entre 1 e 100 que deixa resto 2 na divisão por 3, resto 3 na divisão por 5 e resto 2 na divisão por 7. Quais servem?

> [!resposta] Ver a resolução
>
> Resto 2 por 3 **e** por 7: é $21k + 2$. São $2, 23, 44, 65, 86$.
>
> Qual tem resto 3 por 5? $23 = 4 \cdot 5 + 3$. Os outros dão resto 2, 4, 0 e 1.
>
> Só o **23**. O próximo seria $23 + 105 = 128$, que passa de 100.

## Muito difícil

**16.** Calcule $\displaystyle\sum_{k=1}^{100} \frac{1}{k(k + 1)}$.

> [!resposta] Ver a resolução
>
> $\frac{1}{k(k + 1)} = \frac{1}{k} - \frac{1}{k + 1}$: tudo cancela, menos as pontas.
>
> $1 - \frac{1}{101} = \frac{100}{101}$

**17.** Prove que $\sqrt{3}$ é irracional.

> [!resposta] Ver a resolução
>
> Suponha $\sqrt{3} = \frac{p}{q}$, já simplificada. Então $p^2 = 3q^2$: $p^2$ é múltiplo de 3, e $p$ também.
>
> Escreva $p = 3m$: $9m^2 = 3q^2$, então $q^2 = 3m^2$, e $q$ também é múltiplo de 3.
>
> Os dois divisíveis por 3: não estava simplificada. Contradição.

**18.** Ache o resto de $3^{100}$ na divisão por 7.

> [!resposta] Ver a resolução
>
> Potências de 3, resto por 7: $3, 2, 6, 4, 5, 1$, e repete de **6** em 6.
>
> $100 = 16 \cdot 6 + 4$: é o quarto, **4**.

**19.** Resolva $z^4 = -16$ nos complexos.

> [!resposta] Ver a resolução
>
> Tamanho: $\sqrt[4]{16} = 2$. O ângulo de $-16$ é $180°$.
>
> Dividido por 4: $45°$, e depois de $90°$ em $90°$.
>
> $z = \pm\sqrt{2} \pm i\sqrt{2}$, os quatro cantos de um quadrado.

**20.** Uma loja só vende caixas de 6, 9 e 20 bombons. Qual é o maior número que **não** dá para comprar?

> [!resposta] Ver a resolução
>
> Com 6 e 9, saem todos os múltiplos de 3 a partir de 6.
>
> Com uma de 20 (resto 2 por 3), saem os números com resto 2 a partir de 26. Com duas (40, resto 1), os de resto 1 a partir de 46.
>
> O maior que falha é o último de resto 1: $43$. De 44 em diante, sempre dá.

## Errou algum? Volte aqui

- **1, 2, 6 e 7:** [Progressão aritmética e geométrica](/conceitos/progressao-aritmetica-e-geometrica)
- **3 e 16:** [Somatórios](/conceitos/somatorios)
- **11:** [Indução matemática](/conceitos/inducao-matematica)
- **9, 13 e 17:** [Tipos de demonstração](/conceitos/tipos-de-demonstracao)
- **4, 10, 14 e 19:** [Números complexos](/conceitos/numeros-complexos)
- **8, 12, 15, 18 e 20:** [Aritmética modular](/conceitos/aritmetica-modular)
- **5:** [Números primos e MDC](/conceitos/numeros-primos-e-mdc)
