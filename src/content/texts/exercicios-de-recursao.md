> [!analogia] A receita que cita a si mesma
>
> “Para arrumar o quarto: guarde **uma** coisa e arrume o quarto.” Funciona! Cada vez há menos coisa, e um dia a receita acaba, porque há a linha que todos esquecem: “se não há nada fora do lugar, pare”.

## Um exercício feito do começo ao fim

Uma contagem que não está na lista: **quantas palavras de 4 letras, usando só A, B e C, não têm dois A seguidos?**

```conta
Olhar o fim da palavra e descer
a_n = \text{palavras boas de } n \text{ letras} | dê nome ao que procura
2a_{n-1} | termina em B ou C: antes cabe qualquer palavra boa
2a_{n-2} | termina em A: a letra anterior tem de ser B ou C, e antes dela, qualquer boa
a_n = 2a_{n-1} + 2a_{n-2} | os dois casos não se misturam: some
a_1 = 3,\quad a_2 = 9 - 1 = 8 | as bases: de 2 letras, só AA é proibida
a_3 = 2 \cdot 8 + 2 \cdot 3 = 22 | use os dois anteriores
a_4 = 2 \cdot 22 + 2 \cdot 8 = 60 | das $3^4 = 81$ palavras, **60** servem
```

## Fácil

**1.** $a_1 = 2$ e $a_n = 3a_{n-1}$. Ache $a_4$.

> [!resposta] Ver a resolução
>
> Cada termo é o anterior vezes 3.
>
> $a_2 = 3 \cdot 2 = 6$; $\ a_3 = 3 \cdot 6 = 18$; $\ a_4 = 3 \cdot 18 = 54$.
>
> **54**. Confira: $2 \cdot 3^3 = 54$.

**2.** Quantos movimentos pede a torre de Hanói com 5 discos?

> [!resposta] Ver a resolução
>
> Para levar $n$ discos: tire os $n - 1$ de cima, mova o maior, ponha os $n - 1$ de volta. $h_n = 2h_{n-1} + 1$.
>
> De 1 em diante: 1, 3, 7, 15, **31**.
>
> $$
> 2^5 - 1 = 31
> $$

**3.** Qual é o próximo: 1, 1, 2, 3, 5, 8, 13?

> [!resposta] Ver a resolução
>
> Cada número é a soma dos dois anteriores: $3 + 5 = 8$, $\ 5 + 8 = 13$.
>
> $$
> 8 + 13 = 21
> $$

**4.** Qual a base da definição $n! = n \cdot (n - 1)!$?

> [!resposta] Ver a resolução
>
> A regra desce: $3! = 3 \cdot 2!$, $2! = 2 \cdot 1!$, $1! = 1 \cdot 0!$. Tem de parar.
>
> $$
> 0! = 1
> $$
>
> Sem essa linha, a conta seguiria para $(-1)!$ e nunca acabaria. E tem de ser 1, para $1! = 1 \cdot 0!$ dar 1.

**5.** Em Josephus (um sim, um não) com 8 pessoas, quem sobra?

> [!resposta] Ver a resolução
>
> Elimina-se um sim, um não, começando pelo 2. Na primeira volta saem 2, 4, 6, 8. Ficam 1, 3, 5, 7, e a vez volta ao 1.
>
> Agora saem 3 e 7. Ficam 1 e 5. Sai o 5.
>
> Sobra **a primeira**. Com potência de 2 é sempre assim: cada volta corta pela metade e recomeça no 1.

## Médio

**6.** $a_0 = 1$ e $a_n = a_{n-1} + 2n$. Ache $a_3$.

> [!resposta] Ver a resolução
>
> Ponha $n = 1$, 2 e 3, um por vez.
>
> $a_1 = 1 + 2 \cdot 1 = 3$; $\ a_2 = 3 + 2 \cdot 2 = 7$; $\ a_3 = 7 + 2 \cdot 3 = 13$.
>
> **13**.

**7.** Defina por recursão a soma dos dígitos de $n$.

> [!resposta] Ver a resolução
>
> **Base:** se $n < 10$, há um dígito só, e a soma é o próprio $n$.
>
> **Passo:** tire o último dígito, some-o, e repita com o que sobrou.
>
> $$
> S(472) = 2 + S(47) = 2 + 7 + S(4) = 13
> $$
>
> A cada passo o número tem um dígito a menos: a conta para.

**8.** Josephus com 25 pessoas?

> [!resposta] Ver a resolução
>
> Separe a maior potência de 2 que cabe em 25: $16$. Sobram $L = 9$.
>
> Depois de eliminar 9 pessoas, restam 16, e quem tem a vez ganha. Saem os pares até $2 \cdot 9 = 18$, e a vez é da seguinte:
>
> $$
> 2 \cdot 9 + 1 = 19
> $$

**9.** Quantos segundos leva a torre de 10 discos, a um movimento por segundo?

> [!resposta] Ver a resolução
>
> São $2^{10} - 1 = 1.023$ movimentos, um por segundo.
>
> $$
> \frac{1023}{60} \approx 17,05
> $$
>
> Pouco mais de **17 minutos**. Com 20 discos, seriam 12 dias.

**10.** De quantos jeitos se sobe uma escada de 7 degraus, de 1 em 1 ou de 2 em 2?

> [!resposta] Ver a resolução
>
> Olhe o **último** passo. Foi de 1: antes se chegou ao degrau $n - 1$. Foi de 2: ao $n - 2$.
>
> $$
> a_n = a_{n-1} + a_{n-2}
> $$
>
> **Bases:** $a_1 = 1$ e $a_2 = 2$ (1+1, ou 2).
>
> Some: 1, 2, 3, 5, 8, 13, **21**.

## Difícil

**11.** E se também puder subir **3** de uma vez, com 5 degraus?

> [!resposta] Ver a resolução
>
> Agora o último passo pode ser de 1, 2 ou 3:
>
> $$
> a_n = a_{n-1} + a_{n-2} + a_{n-3}
> $$
>
> **Bases:** $a_1 = 1$; $\ a_2 = 2$; $\ a_3 = 4$ (1+1+1, 1+2, 2+1 e 3).
>
> $a_4 = 4 + 2 + 1 = 7$ e $a_5 = 7 + 4 + 2 = 13$.
>
> **13** jeitos.

**12.** Quantas palavras de 6 letras com A e B não têm **dois A seguidos**?

> [!resposta] Ver a resolução
>
> Olhe a última letra.
>
> **É B:** antes dela cabe qualquer palavra boa de $n - 1$ letras.
>
> **É A:** a penúltima tem de ser B, e antes do “BA” cabe qualquer boa de $n - 2$.
>
> $$
> a_n = a_{n-1} + a_{n-2}
> $$
>
> **Bases:** $a_1 = 2$ (A, B) e $a_2 = 3$ (AB, BA, BB).
>
> Some: 2, 3, 5, 8, 13, **21**.

**13.** Em quantas regiões, no máximo, 5 retas dividem o plano?

> [!resposta] Ver a resolução
>
> Ponha uma reta por vez. A $n$-ésima cruza as $n - 1$ que já estão, no máximo, em pontos diferentes.
>
> Esses $n - 1$ pontos a partem em $n$ pedaços. Cada pedaço corta uma região em duas: ganham-se $n$.
>
> $$
> r_n = r_{n-1} + n, \qquad r_0 = 1
> $$
>
> Some: $1 + 1 = 2$; $2 + 2 = 4$; $4 + 3 = 7$; $7 + 4 = 11$; $11 + 5 = 16$.
>
> **16** regiões. Três retas dão 7, e não 8: nem sempre dobra.

**14.** Mostre que $F_1 + F_3 + F_5 + \cdots + F_{2n-1} = F_{2n}$.

> [!resposta] Ver a resolução
>
> Indução em $n$.
>
> **Base:** $n = 1$: à esquerda, $F_1 = 1$. À direita, $F_2 = 1$.
>
> **Hipótese:** $F_1 + F_3 + \cdots + F_{2n-1} = F_{2n}$.
>
> **Passo:** some o próximo ímpar, $F_{2n+1}$, dos dois lados:
>
> $$
> F_{2n} + F_{2n+1} = F_{2n+2}
> $$
>
> porque cada Fibonacci é a soma dos dois anteriores. É a fórmula com $n + 1$. $\blacksquare$
>
> Confira: $1 + 2 + 5 + 13 = 21 = F_8$.

**15.** Hanói com a regra extra: só se pode mover entre pinos **vizinhos** (A–B e B–C). Quantos movimentos de A a C, com $n$ discos?

> [!resposta] Ver a resolução
>
> O maior disco não pula de A a C: tem de parar em B. Para cada parada dele, os outros $n - 1$ saem do caminho.
>
> 1. Leve os $n - 1$ de A a C: $a_{n-1}$. 2. O maior vai a B: 1. 3. Os $n - 1$ voltam de C a A: $a_{n-1}$. 4. O maior vai a C: 1. 5. Os $n - 1$ vão de A a C: $a_{n-1}$.
>
> $$
> a_n = 3a_{n-1} + 2, \qquad a_0 = 0
> $$
>
> **Forma fechada.** Some 1 dos dois lados: $a_n + 1 = 3(a_{n-1} + 1)$. Então $a_n + 1$ triplica a cada disco, a partir de 1: $a_n = 3^n - 1$.
>
> Com 3 discos: $27 - 1 = 26$. Esse caminho passa por **todas** as $3^3 = 27$ posições possíveis.

## Muito difícil

**16.** De quantos jeitos se cobre um retângulo 3 por 4 com dominós?

> [!resposta] Ver a resolução
>
> Seja $a_n$ o número de jeitos para $3 \times 2n$. Olhe onde está o **primeiro corte** vertical que não parte nenhum dominó.
>
> **Corte depois de 2 colunas:** um bloco $3 \times 2$ tem 3 jeitos (três deitados; ou um deitado, em cima ou embaixo, com dois em pé). Depois, $a_{n-1}$.
>
> **Corte só depois de 4, 6, …:** blocos maiores sem corte têm 2 jeitos cada, um de cabeça para baixo do outro.
>
> $$
> a_n = 3a_{n-1} + 2a_{n-2} + 2a_{n-3} + \cdots + 2a_0
> $$
>
> **O retângulo 3 por 4** é $n = 2$, com $a_0 = 1$ e $a_1 = 3$:
>
> $$
> a_2 = 3 \cdot 3 + 2 \cdot 1 = 11
> $$
>
> Subtraindo duas linhas seguidas, a soma longa vira $a_n = 4a_{n-1} - a_{n-2}$. Confira: $4 \cdot 3 - 1 = 11$.

**17.** De quantos jeitos $n$ cartas podem ir em $n$ envelopes, **todas no envelope errado**? Ache a recorrência e o valor para 5.

> [!resposta] Ver a resolução
>
> Seja $D_n$ esse número. Siga a **carta 1**.
>
> Ela vai para algum envelope $k$ errado: $n - 1$ opções. Agora olhe a carta $k$.
>
> **Ela vai para o envelope 1:** as duas trocaram, e as outras $n - 2$ têm de estar todas erradas: $D_{n-2}$.
>
> **Ela não vai para o 1:** então o 1 é proibido para ela, como se fosse o seu. São $n - 1$ cartas, cada uma com um envelope proibido: $D_{n-1}$.
>
> $$
> D_n = (n - 1)(D_{n-1} + D_{n-2})
> $$
>
> **Bases:** $D_1 = 0$ e $D_2 = 1$.
>
> $D_3 = 2(1 + 0) = 2$; $\ D_4 = 3(2 + 1) = 9$; $\ D_5 = 4(9 + 2) = 44$.
>
> **44**, de 120: cerca de 37%.

**18.** Prove que o MDC de $F_n$ e $F_{n+1}$ é sempre 1.

> [!resposta] Ver a resolução
>
> Seja $d$ um divisor comum de $F_{n+1}$ e $F_n$.
>
> **Desça um degrau.** Como $F_{n+1} = F_n + F_{n-1}$, temos $F_{n-1} = F_{n+1} - F_n$. Quem divide dois números divide a diferença: $d$ divide $F_{n-1}$.
>
> **Repita** com o par $F_n$ e $F_{n-1}$: $d$ divide $F_{n-2}$. E assim por diante.
>
> **No fim**, $d$ divide $F_2 = 1$ e $F_1 = 1$. Só o 1 divide 1:
>
> $$
> d = 1
> $$
>
> O MDC é 1. $\blacksquare$ Confira: 21 e 34 não têm fator comum.
>
> É o algoritmo de Euclides andando sobre a própria sequência.

**19.** Prove a fórmula de Josephus $J(2^m + L) = 2L + 1$, com $0 \le L < 2^m$.

> [!resposta] Ver a resolução
>
> São $2^m + L$ pessoas em roda, e saem a 2, a 4, a 6…
>
> **Elimine só $L$ pessoas.** Saem 2, 4, …, $2L$. Cabe na primeira volta, porque $2L < 2^m + L$.
>
> **Agora restam $2^m$**, e a próxima a contar é a pessoa $2L + 1$. Ela é a “primeira” de uma roda nova.
>
> **Em uma roda com potência de 2, a primeira sobrevive.** A volta elimina metade, a última da roda entre elas, e a vez retorna à primeira, com $2^{m-1}$ pessoas. Repete até sobrar uma: ela.
>
> $$
> J(2^m + L) = 2L + 1
> $$
>
> $\blacksquare$ Confira com 5: $4 + 1$, $L = 1$, resposta 3. Saem 2, 4, 1, 5: sobra o 3.

**20.** $a_0 = 0$, $a_{2n} = a_n$ e $a_{2n+1} = a_n + 1$. O que $a_n$ conta? Ache $a_{2.027}$.

> [!resposta] Ver a resolução
>
> Veja o que as regras fazem com o número escrito em **binário**.
>
> **De $n$ para $2n$:** acrescenta um 0 no fim. E $a_{2n} = a_n$: a contagem não muda.
>
> **De $n$ para $2n + 1$:** acrescenta um 1 no fim. E $a$ aumenta 1.
>
> Então $a_n$ conta os **algarismos 1** do binário.
>
> **2.027:** tire potências de 2. $1024 + 512 + 256 + 128 + 64 + 32 = 2.016$. Sobram 11, que é $8 + 2 + 1$.
>
> $$
> 2.027 = 11111101011_2
> $$
>
> São $6 + 3 = 9$ algarismos 1: $a_{2.027} = \mathbf{9}$.

## Errou algum? Volte aqui

- **1, 4, 6, 7, 11, 13, 16, 17 e 20:** [O que é recursão](/conceitos/o-que-e-recursao)
- **2, 9 e 15:** [Torre de Hanói](/conceitos/torre-de-hanoi)
- **3, 10, 12, 14 e 18:** [Fibonacci e a razão áurea](/conceitos/fibonacci-e-a-razao-aurea)
- **5, 8 e 19:** [Problema de Josephus](/conceitos/problema-de-josephus)
