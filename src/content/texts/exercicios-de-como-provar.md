> [!analogia] O juiz surdo para “é óbvio”
>
> Imagine que você explica tudo a um juiz simpático, mas que nunca viu nada de matemática e não aceita “dá para ver que”. A cada frase ele pergunta: **por quê?** Quando ele para de perguntar, a prova acabou.

## Um exercício feito do começo ao fim

Uma prova que não está na lista: **se $n$ é ímpar, então $n^2 - 1$ é múltiplo de 8.**

```conta
Da definição até a conclusão, com o motivo de cada linha
n = 2k + 1 | é o que “ímpar” quer dizer, com $k$ inteiro
n^2 - 1 = (n - 1)(n + 1) | diferença de quadrados: fatorar mostra os divisores
= 2k \cdot (2k + 2) | troque $n$ por $2k + 1$ em cada parêntese
= 4k(k + 1) | tire um 2 do segundo parêntese e junte com o outro
k(k + 1) = 2m | dois inteiros vizinhos: um deles é par
n^2 - 1 = 8m\ \blacksquare | um múltiplo de 8, como se queria
n = 7:\quad 49 - 1 = 48 = 8 \cdot 6 | um exemplo não prova, mas confere a conta
```

## Fácil

**1.** Dê um contraexemplo: “todo número primo é ímpar”.

> [!resposta] Ver a resolução
>
> Um contraexemplo tem de cumprir o começo (ser primo) e falhar no fim (não ser ímpar).
>
> Olhe os menores: o **2** é primo, porque só tem os divisores 1 e 2, e é par. Um só já derruba o “todo”.

**2.** Escreva “$n$ é ímpar” com uma letra nova.

> [!resposta] Ver a resolução
>
> Ímpar é o que sobra 1 ao dividir por 2: dois grupos iguais e um a mais.
>
> $$
> n = 2k + 1
> $$
>
> com $k$ **inteiro**. Sem dizer que $k$ é inteiro, não valeria nada: 4 também é $2 \cdot 1,5 + 1$.

**3.** Para provar por absurdo que $\sqrt2$ é irracional, por onde se começa?

> [!resposta] Ver a resolução
>
> No absurdo, supõe-se o **contrário** do que se quer. Quer-se irracional; suponha racional:
>
> $$
> \sqrt2 = \frac{a}{b}
> $$
>
> com $a$ e $b$ inteiros, e a fração já simplificada. É essa simplificação que vai ser quebrada no fim.

**4.** Dê um contraexemplo: “se $a > b$, então $a^2 > b^2$”.

> [!resposta] Ver a resolução
>
> Com positivos a frase vale. Procure nos negativos, em que o quadrado inverte a ordem.
>
> $1 > -2$: o começo vale. $1^2 = 1$ e $(-2)^2 = 4$: $1 > 4$ é falso.
>
> **$a = 1$, $b = -2$** derruba a frase.

**5.** Quantos exemplos bastam para provar um “para todo” sobre os naturais?

> [!resposta] Ver a resolução
>
> **Nenhuma** quantidade. Mil exemplos deixam infinitos sem olhar, e o contraexemplo pode estar lá.
>
> O exercício 10 mostra uma frase que vale 40 vezes seguidas e falha na seguinte. “Para todo” pede uma letra que sirva para qualquer um.

## Médio

**6.** Prove: a soma de dois ímpares é par.

> [!resposta] Ver a resolução
>
> Dê uma letra para cada ímpar, porque podem ser diferentes: $2a + 1$ e $2b + 1$.
>
> **Some:** $2a + 1 + 2b + 1 = 2a + 2b + 2$.
>
> **Ponha 2 em evidência:**
>
> $$
> 2(a + b + 1)
> $$
>
> $a + b + 1$ é inteiro. Duas vezes um inteiro é par. $\blacksquare$
>
> Com $3 + 5$: $a = 1$, $b = 2$, e $2 \cdot 4 = 8$.

**7.** Prove: o produto de dois ímpares é ímpar.

> [!resposta] Ver a resolução
>
> Sejam $2a + 1$ e $2b + 1$. Multiplique cada parte por cada parte:
>
> $$
> (2a + 1)(2b + 1) = 4ab + 2a + 2b + 1
> $$
>
> **Separe o 1** e ponha 2 em evidência no resto: $2(2ab + a + b) + 1$.
>
> Tem a forma “duas vezes um inteiro, mais 1”: é ímpar. $\blacksquare$
>
> Com $3 \cdot 5$: $2(4 + 1 + 2) + 1 = 15$.

**8.** Prove: se $n^2$ é par, então $n$ é par.

> [!resposta] Ver a resolução
>
> Direto é difícil: saber de $n^2$ diz pouco sobre $n$. Use a contrapositiva, que vale o mesmo:
>
> “se $n$ **não** é par, então $n^2$ **não** é par”.
>
> Se $n$ é ímpar, $n^2 = n \cdot n$ é um produto de dois ímpares. Pela questão anterior, é ímpar. $\blacksquare$

**9.** Prove: $n^2 + n$ é sempre par.

> [!resposta] Ver a resolução
>
> Fatore:
>
> $$
> n^2 + n = n(n + 1)
> $$
>
> São dois inteiros **vizinhos**. Um deles é par, e qualquer coisa vezes um par é par. $\blacksquare$
>
> Por extenso: se $n = 2k$, dá $2k(n + 1)$. Se $n$ é ímpar, $n + 1 = 2k$, e dá $n \cdot 2k$.

**10.** Dê um contraexemplo: “$n^2 + n + 41$ é primo para todo $n \ge 0$”.

> [!resposta] Ver a resolução
>
> Procure um $n$ que faça aparecer um fator em comum. Com $n = 40$, $n^2 + n = 40 \cdot 41$, e o 41 está nos dois termos:
>
> $$
> 40 \cdot 41 + 41 = 41(40 + 1) = 41 \cdot 41
> $$
>
> Não é primo: é $1.681$.
>
> De $n = 0$ a $39$ a fórmula dá primos, sem falhar. Quarenta exemplos, e a frase é falsa.

## Difícil

**11.** Prove: se $3n + 2$ é ímpar, então $n$ é ímpar.

> [!resposta] Ver a resolução
>
> Use a contrapositiva: “se $n$ é par, então $3n + 2$ é par”.
>
> Seja $n = 2k$. Troque:
>
> $$
> 3(2k) + 2 = 6k + 2 = 2(3k + 1)
> $$
>
> É duas vezes um inteiro: par. $\blacksquare$
>
> Assim parte-se de $n$, que dá para trocar por uma conta.

**12.** Prove por casos: $|x| \cdot |y| = |xy|$.

> [!resposta] Ver a resolução
>
> O módulo troca o sinal dos negativos e deixa os outros. Separe pelos sinais.
>
> **Os dois positivos, ou algum zero:** nada muda. $\lvert x \rvert\lvert y \rvert = xy$, que não é negativo, e é $\lvert xy \rvert$.
>
> **Os dois negativos:** $\lvert x \rvert\lvert y \rvert = (-x)(-y) = xy$, que é positivo: é $\lvert xy \rvert$.
>
> **Sinais opostos**, digamos $x < 0 < y$: $\lvert x \rvert\lvert y \rvert = (-x)y = -xy$. E $xy$ é negativo, então $\lvert xy \rvert = -xy$. Iguais.
>
> Não sobrou nenhum caso. $\blacksquare$

**13.** Prove: a soma de um racional com um irracional é irracional.

> [!resposta] Ver a resolução
>
> Seja $r$ racional e $x$ irracional. Suponha o contrário do que se quer: $r + x = s$, com $s$ **racional**.
>
> **Isole $x$:** $x = s - r$.
>
> **A diferença de dois racionais é racional:** $\frac{a}{b} - \frac{c}{d} = \frac{ad - bc}{bd}$, uma fração de inteiros.
>
> Então $x$ seria racional. Mas ele é irracional. Absurdo: $r + x$ é irracional. $\blacksquare$

**14.** Prove que o resto de $n^2$ por 4 é 0 ou 1.

> [!resposta] Ver a resolução
>
> Todo inteiro é par ou ímpar. Dois casos.
>
> **Par:** $n = 2k$. $n^2 = 4k^2$, que é múltiplo de 4: resto **0**.
>
> **Ímpar:** $n = 2k + 1$.
>
> $$
> n^2 = 4k^2 + 4k + 1 = 4(k^2 + k) + 1
> $$
>
> Um múltiplo de 4, mais 1: resto **1**. $\blacksquare$
>
> Confira: 9 deixa 1, 16 deixa 0, 25 deixa 1.

**15.** Prove que 2.027 não é soma de dois quadrados.

> [!resposta] Ver a resolução
>
> Há 46 quadrados até 2.027, e mais de mil pares para testar. O resto por 4 resolve de uma vez.
>
> **Cada quadrado** deixa 0 ou 1 (questão anterior). **A soma de dois** deixa:
>
> $$
> 0 + 0 = 0, \quad 0 + 1 = 1, \quad 1 + 1 = 2
> $$
>
> Nunca 3.
>
> **E o 2.027:** $4 \cdot 506 = 2.024$, e sobram 3.
>
> Resto 3 é impossível para uma soma de dois quadrados. $\blacksquare$

## Muito difícil

**16.** Prove que $\sqrt3$ é irracional.

> [!resposta] Ver a resolução
>
> **Suponha** $\sqrt3 = \frac{a}{b}$, com a fração já simplificada.
>
> **Eleve ao quadrado:** $3 = \frac{a^2}{b^2}$, ou $a^2 = 3b^2$. Então $a^2$ é múltiplo de 3.
>
> **$a$ também é.** Se não fosse, $a = 3k \pm 1$, e $a^2 = 9k^2 \pm 6k + 1$ deixaria resto 1. Logo $a = 3c$.
>
> **Troque:** $9c^2 = 3b^2$, e $b^2 = 3c^2$. Pelo mesmo motivo, $b$ é múltiplo de 3.
>
> **O choque:** $a$ e $b$ têm o 3 em comum, e a fração estava simplificada. Absurdo.
>
> $\sqrt3$ é irracional. $\blacksquare$

**17.** Prove que existem irracionais $a$ e $b$ com $a^b$ racional.

> [!resposta] Ver a resolução
>
> Já se sabe que $\sqrt2$ é irracional. Olhe o número $x = \sqrt2^{\sqrt2}$. Ele é racional, ou não é.
>
> **Se $x$ é racional:** pronto, com $a = \sqrt2$ e $b = \sqrt2$.
>
> **Se $x$ é irracional:** use $a = x$ e $b = \sqrt2$, os dois irracionais. Potência de potência multiplica os expoentes:
>
> $$
> \left(\sqrt2^{\sqrt2}\right)^{\sqrt2} = \sqrt2^{\sqrt2 \cdot \sqrt2} = \sqrt2^{2} = 2
> $$
>
> que é racional.
>
> Um dos dois casos vale, e nos dois há um par que serve. $\blacksquare$
>
> Provamos que existe **sem saber qual** é. Há provas que constroem, e esta não é uma delas.

**18.** Prove que há infinitos primos.

> [!resposta] Ver a resolução
>
> **Suponha** que os primos fossem só $p_1, p_2, \dots, p_k$. Construa um número que nenhum deles divide:
>
> $$
> N = p_1 p_2 \cdots p_k + 1
> $$
>
> **Divida $N$ por qualquer $p_i$.** O produto é múltiplo de $p_i$, e sobra o 1. Resto 1: não divide.
>
> **Mas $N > 1$ tem algum divisor primo:** ou ele é primo, ou se quebra em primos. Esse divisor não está na lista.
>
> A lista era completa, e falta um. Absurdo. Os primos são infinitos. $\blacksquare$
>
> **Cuidado:** $N$ não precisa ser primo. $2 \cdot 3 \cdot 5 \cdot 7 \cdot 11 \cdot 13 + 1 = 30.031 = 59 \cdot 509$. Os dois estavam fora da lista.

**19.** Prove que, se $a$, $b$, $c$ são ímpares, $ax^2 + bx + c = 0$ não tem raiz racional.

> [!resposta] Ver a resolução
>
> **Suponha** uma raiz racional $\frac{p}{q}$, já simplificada. Ponha na equação e multiplique tudo por $q^2$:
>
> $$
> ap^2 + bpq + cq^2 = 0
> $$
>
> Agora olhe só par ou ímpar, com $a$, $b$, $c$ ímpares.
>
> **$p$ e $q$ ímpares:** os três termos são produtos de ímpares. Ímpar + ímpar + ímpar é **ímpar**.
>
> **$p$ par e $q$ ímpar:** $ap^2$ e $bpq$ são pares, e $cq^2$ é ímpar. A soma é **ímpar**. **$p$ ímpar e $q$ par:** só $ap^2$ é ímpar. De novo ímpar.
>
> **Os dois pares:** não pode, a fração estava simplificada.
>
> Em todos os casos possíveis a soma é ímpar, e 0 é par. Absurdo: não há raiz racional. $\blacksquare$
>
> Por exemplo, $x^2 + 3x + 1 = 0$ tem raízes com $\sqrt5$.

**20.** Prove que o tabuleiro 8 por 8 sem dois cantos **opostos** não pode ser coberto por dominós.

> [!resposta] Ver a resolução
>
> Testar todos os encaixes não acaba. Use as **cores**.
>
> **O dominó:** cobre duas casas vizinhas, e vizinhas têm cores diferentes. Cada um cobre uma clara e uma escura.
>
> **O tabuleiro:** tem 32 claras e 32 escuras. Dois cantos opostos estão na mesma diagonal, e têm a **mesma** cor. Tirando os dois, ficam 30 de uma e 32 da outra.
>
> **A conta:** sobram 62 casas, que pediriam 31 dominós. Eles cobririam:
>
> $$
> 31 \text{ claras e } 31 \text{ escuras}
> $$
>
> Mas há 30 e 32. Impossível. $\blacksquare$
>
> O número de casas, 62, é par e não avisava nada. A cor é que avisou.

## Errou algum? Volte aqui

- **1, 4 e 10:** [Contraexemplo](/conceitos/contraexemplo)
- **2, 6, 7 e 9:** [Prova direta](/conceitos/prova-direta)
- **3, 13, 16, 18 e 19:** [Prova por absurdo](/conceitos/prova-por-absurdo)
- **5:** [O que é uma demonstração](/conceitos/o-que-e-uma-demonstracao)
- **8 e 11:** [Prova pela contrapositiva](/conceitos/prova-pela-contrapositiva)
- **12, 14 e 15:** [Prova por casos](/conceitos/prova-por-casos)
- **17:** [Existência e unicidade](/conceitos/existencia-e-unicidade)
- **20:** [Invariantes](/conceitos/invariantes-na-matematica)
