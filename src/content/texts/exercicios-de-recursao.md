> [!analogia] A receita que cita a si mesma
>
> “Para arrumar o quarto: guarde **uma** coisa e arrume o quarto.” Funciona! Cada vez há menos coisa, e um dia a receita acaba, porque há a linha que todos esquecem: “se não há nada fora do lugar, pare”.

## Fácil

**1.** $a_1 = 2$ e $a_n = 3a_{n-1}$. Ache $a_4$.

> [!resposta] Ver a resolução
>
> 2, 6, 18, **54**

**2.** Quantos movimentos pede a torre de Hanói com 5 discos?

> [!resposta] Ver a resolução
>
> $2^5 - 1 = 31$

**3.** Qual é o próximo: 1, 1, 2, 3, 5, 8, 13?

> [!resposta] Ver a resolução
>
> **21**

**4.** Qual a base da definição $n! = n \cdot (n - 1)!$?

> [!resposta] Ver a resolução
>
> $0! = 1$

**5.** Em Josephus (um sim, um não) com 8 pessoas, quem sobra?

> [!resposta] Ver a resolução
>
> 8 é potência de 2: **a primeira**.

## Médio

**6.** $a_0 = 1$ e $a_n = a_{n-1} + 2n$. Ache $a_3$.

> [!resposta] Ver a resolução
>
> 1, 3, 7, **13**

**7.** Defina por recursão a soma dos dígitos de $n$.

> [!resposta] Ver a resolução
>
> Se $n < 10$, é $n$. Senão, o último dígito mais a soma dos dígitos do resto.

**8.** Josephus com 25 pessoas?

> [!resposta] Ver a resolução
>
> $25 = 16 + 9$: $2 \cdot 9 + 1 = 19$

**9.** Quantos segundos leva a torre de 10 discos, a um movimento por segundo?

> [!resposta] Ver a resolução
>
> 1.023 segundos: pouco mais de **17 minutos**.

**10.** De quantos jeitos se sobe uma escada de 7 degraus, de 1 em 1 ou de 2 em 2?

> [!resposta] Ver a resolução
>
> 1, 2, 3, 5, 8, 13, **21**

## Difícil

**11.** E se também puder subir **3** de uma vez, com 5 degraus?

> [!resposta] Ver a resolução
>
> $a_n = a_{n-1} + a_{n-2} + a_{n-3}$: 1, 2, 4, 7, **13**

**12.** Quantas palavras de 6 letras com A e B não têm **dois A seguidos**?

> [!resposta] Ver a resolução
>
> Termina em B: $a_{n-1}$. Termina em BA: $a_{n-2}$.
>
> 2, 3, 5, 8, 13, **21**

**13.** Em quantas regiões, no máximo, 5 retas dividem o plano?

> [!resposta] Ver a resolução
>
> A $n$-ésima reta cruza as outras $n - 1$ e corta $n$ regiões: $r_n = r_{n-1} + n$, $r_0 = 1$.
>
> 2, 4, 7, 11, **16**

**14.** Mostre que $F_1 + F_3 + F_5 + \cdots + F_{2n-1} = F_{2n}$.

> [!resposta] Ver a resolução
>
> Base: $F_1 = F_2 = 1$.
>
> Passo: $F_{2n} + F_{2n+1} = F_{2n+2}$. $\blacksquare$

**15.** Hanói com a regra extra: só se pode mover entre pinos **vizinhos** (A–B e B–C). Quantos movimentos de A a C, com $n$ discos?

> [!resposta] Ver a resolução
>
> Leve $n - 1$ até C, o maior a B, os $n - 1$ de volta a A, o maior a C, os $n - 1$ a C.
>
> $a_n = 3a_{n-1} + 2$: $a_n = 3^n - 1$. Com 3 discos, 26.

## Muito difícil

**16.** De quantos jeitos se cobre um retângulo 3 por 4 com dominós?

> [!resposta] Ver a resolução
>
> Seja $a_n$ para $3 \times 2n$: $a_0 = 1$, $a_1 = 3$.
>
> Vale $a_n = 4a_{n-1} - a_{n-2}$ (blocos de largura 2 têm 3 jeitos, e os maiores sem corte, 2).
>
> $a_2 = 12 - 1 = 11$

**17.** De quantos jeitos $n$ cartas podem ir em $n$ envelopes, **todas no envelope errado**? Ache a recorrência e o valor para 5.

> [!resposta] Ver a resolução
>
> A carta 1 vai ao envelope $k$: $n - 1$ opções.
>
> Se a carta $k$ vai ao 1, sobram $D_{n-2}$. Se não, é como se o 1 fosse o envelope dela: $D_{n-1}$.
>
> $D_n = (n - 1)(D_{n-1} + D_{n-2})$: 0, 1, 2, 9, **44**

**18.** Prove que o MDC de $F_n$ e $F_{n+1}$ é sempre 1.

> [!resposta] Ver a resolução
>
> Quem divide $F_{n+1}$ e $F_n$ divide a diferença, $F_{n-1}$.
>
> Descendo, divide $F_2$ e $F_1$, que valem 1. $\blacksquare$

**19.** Prove a fórmula de Josephus $J(2^m + L) = 2L + 1$, com $0 \le L < 2^m$.

> [!resposta] Ver a resolução
>
> Elimine $L$ pessoas: saem 2, 4, …, $2L$.
>
> Restam $2^m$, e a vez é da pessoa $2L + 1$.
>
> Com potência de 2, quem começa ganha: cada volta corta pela metade e recomeça nele. $\blacksquare$

**20.** $a_0 = 0$, $a_{2n} = a_n$ e $a_{2n+1} = a_n + 1$. O que $a_n$ conta? Ache $a_{2.027}$.

> [!resposta] Ver a resolução
>
> Dobrar põe um 0 no fim do binário; dobrar e somar 1 põe um 1.
>
> $a_n$ conta os **1 em binário**.
>
> $2.027 = 11111101011_2$: **9**

## Errou algum? Volte aqui

- **1, 4, 6, 7, 11, 13, 16, 17 e 20:** [O que é recursão](/conceitos/o-que-e-recursao)
- **2, 9 e 15:** [Torre de Hanói](/conceitos/torre-de-hanoi)
- **3, 10, 12, 14 e 18:** [Fibonacci e a razão áurea](/conceitos/fibonacci-e-a-razao-aurea)
- **5, 8 e 19:** [Problema de Josephus](/conceitos/problema-de-josephus)
