> [!analogia] Cadeiras no cinema infinito
>
> No cinema comum, mais gente que cadeira dá briga. No cinema infinito, lotado, sempre cabe mais um: todos pulam uma cadeira. Mas existe uma plateia que **nunca** cabe, nem ali: a dos números reais. Há infinitos e infinitos.

## Fácil

**1.** $f(x) = 2x$ de $\mathbb{Z}$ para $\mathbb{Z}$ é injetora? E sobrejetora?

> [!resposta] Ver a resolução
>
> Injetora **sim**; sobrejetora **não**: ninguém chega ao 1.

**2.** Para uma função ter inversa, ela precisa ser o quê?

> [!resposta] Ver a resolução
>
> **Bijetora**.

**3.** $f(x) = x^2$ nos reais é injetora?

> [!resposta] Ver a resolução
>
> **Não**: $f(1) = f(-1)$.

**4.** Os números pares são enumeráveis?

> [!resposta] Ver a resolução
>
> **Sim**: $n \mapsto 2n$.

**5.** Um mata-mata tem 16 times. Quantos jogos?

> [!resposta] Ver a resolução
>
> Um eliminado por jogo: **15**.

## Médio

**6.** Quantas funções há de 3 elementos em 4?

> [!resposta] Ver a resolução
>
> $4^3 = 64$

**7.** E quantas delas são injetoras?

> [!resposta] Ver a resolução
>
> $4 \cdot 3 \cdot 2 = 24$

**8.** Quantas bijeções de um conjunto de 5 nele mesmo?

> [!resposta] Ver a resolução
>
> $5! = 120$

**9.** Prove que $f(x) = 5x - 2$ é injetora nos reais.

> [!resposta] Ver a resolução
>
> $5a - 2 = 5b - 2 \Rightarrow a = b$. $\blacksquare$

**10.** No hotel de Hilbert lotado chegam 100 pessoas. O que fazer?

> [!resposta] Ver a resolução
>
> Cada hóspede vai do quarto $n$ para o $n + 100$.

## Difícil

**11.** Quantas funções **sobrejetoras** há de 4 elementos em 2?

> [!resposta] Ver a resolução
>
> Todas menos as constantes: $2^4 - 2 = 14$

**12.** E de 4 elementos em 3?

> [!resposta] Ver a resolução
>
> Total $3^4 = 81$; tire as que perdem um destino: $3 \cdot 2^4 = 48$; devolva as que perdem dois: 3.
>
> $81 - 48 + 3 = 36$

**13.** Ache uma bijeção de $\mathbb{N} = \{0, 1, 2, \dots\}$ em $\mathbb{Z}$.

> [!resposta] Ver a resolução
>
> $n$ par vai para $\frac{n}{2}$; $n$ ímpar, para $-\frac{n + 1}{2}$.
>
> $0, -1, 1, -2, 2, \dots$

**14.** Prove que, se $g \circ f$ é injetora, então $f$ é injetora.

> [!resposta] Ver a resolução
>
> Suponha $f(a) = f(b)$. Então $g(f(a)) = g(f(b))$.
>
> Como $g \circ f$ é injetora, $a = b$. $\blacksquare$

**15.** Ache uma bijeção do intervalo $(0, 1)$ em toda a reta.

> [!resposta] Ver a resolução
>
> $f(x) = \tan\!\left(\pi x - \frac{\pi}{2}\right)$: sobe de $-\infty$ a $\infty$.
>
> Um pedacinho tem tantos pontos quanto a reta inteira.

## Muito difícil

**16.** Quantas partes de $\{1, \dots, 9\}$ têm soma dos elementos **maior** que 22?

> [!resposta] Ver a resolução
>
> A soma total é 45. Case cada parte com o seu **complemento**: as somas somam 45.
>
> Exatamente uma das duas passa de 22,5.
>
> Metade: $\frac{2^9}{2} = 256$

**17.** Prove que as palavras finitas de um alfabeto de 26 letras são enumeráveis.

> [!resposta] Ver a resolução
>
> Liste por **tamanho**, e, em cada tamanho, em ordem alfabética.
>
> De tamanho $k$ há $26^k$, um número finito: toda palavra tem a sua vez. $\blacksquare$
>
> Em ordem de dicionário puro não serviria: antes do “b” viriam infinitas com “a”.

**18.** Prove que as sequências **infinitas** de 0 e 1 não são enumeráveis.

> [!resposta] Ver a resolução
>
> Suponha uma lista $s_1, s_2, \dots$
>
> Faça $t$ com o $n$-ésimo termo **trocado** em relação ao $n$-ésimo termo de $s_n$.
>
> $t$ difere de cada $s_n$ na posição $n$: não está na lista. $\blacksquare$

**19.** O conjunto das partes **finitas** de $\mathbb{N}$ é enumerável? E o de todas as partes?

> [!resposta] Ver a resolução
>
> As finitas, **sim**: a parte $\{a, b, \dots\}$ vira o número $2^a + 2^b + \cdots$, sem repetir.
>
> Todas, **não**: cada parte é uma sequência infinita de 0 e 1.

**20.** Chegam ao hotel lotado **infinitos ônibus**, cada um com infinitos passageiros. Aloje todos.

> [!resposta] Ver a resolução
>
> Hóspede do quarto $n$ vai para $2^n$. Passageiro $n$ do ônibus $k$ vai para $p_k^{\,n}$, com $p_1 = 3$, $p_2 = 5$, $p_3 = 7$… os primos ímpares.
>
> Potências de primos diferentes nunca coincidem.
>
> E ainda sobram quartos: o 6, o 10, o 12…

## Errou algum? Volte aqui

- **1, 2, 3, 6, 7, 8, 9, 11, 12 e 14:** [Injetora, sobrejetora e bijetora](/conceitos/injetora-sobrejetora-e-bijetora)
- **4, 10, 13, 17, 19 e 20:** [Infinitos que dá para listar](/conceitos/conjuntos-enumeraveis)
- **5, 15 e 16:** [Contar com pares perfeitos](/conceitos/contar-com-bijecoes)
- **18:** [A diagonal de Cantor](/conceitos/diagonal-de-cantor)
