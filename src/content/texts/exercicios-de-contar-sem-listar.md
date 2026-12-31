> [!analogia] O guarda-roupa
>
> Três camisetas e duas calças. Você não precisa vestir tudo para saber quantos visuais tem: para **cada** camiseta, há duas calças, e $3 \cdot 2 = 6$. Ponha mais dois tênis e dobra: 12. Contar sem listar é isso: descobrir quantas escolhas há em cada etapa e multiplicar.

## Fácil

**1.** Quantos visuais dá para montar com 5 camisetas, 3 calças e 2 tênis?

> [!resposta] Ver a resolução
>
> $5 \cdot 3 \cdot 2 = 30$

**2.** Um cofre pede 4 algarismos, de 0 a 9, podendo repetir. Quantas senhas?

> [!resposta] Ver a resolução
>
> $10^4 = 10.000$

**3.** Para ir ao trabalho há 3 linhas de ônibus **ou** 2 de metrô. Quantas opções?

> [!resposta] Ver a resolução
>
> Uma coisa ou outra: $3 + 2 = 5$.

**4.** Simplifique $\dfrac{12!}{11!}$.

> [!resposta] Ver a resolução
>
> $12! = 12 \cdot 11!$, então dá **12**.

**5.** Qual é o contrário de “todos passaram”?

> [!resposta] Ver a resolução
>
> “**Pelo menos um** não passou.” Não é “ninguém passou”.

## Médio

**6.** Quantas placas há com 3 letras (de 26), 1 algarismo, 1 letra e 2 algarismos?

> [!resposta] Ver a resolução
>
> $26^4 \cdot 10^3 = 456.976.000$

**7.** Quantos números **pares** de 3 algarismos diferentes há com 1, 2, 3, 4 e 5?

> [!resposta] Ver a resolução
>
> Comece pelo fim, que é o exigente: 2 opções.
>
> Depois sobram 4 e 3: $2 \cdot 4 \cdot 3 = 24$.

**8.** Uma senha tem 4 algarismos. Em quantas há **pelo menos um** 7?

> [!resposta] Ver a resolução
>
> Todas menos as sem 7: $10^4 - 9^4 = 10.000 - 6.561 = 3.439$.

**9.** Resolva $\dfrac{(n + 1)!}{(n - 1)!} = 30$.

> [!resposta] Ver a resolução
>
> Sobram dois fatores: $(n + 1)n = 30$.
>
> $n = 5$. (O outro, $-6$, não serve em fatorial.)

**10.** De A a B há 3 estradas, e de B a C há 4. De quantos jeitos ir e voltar de A a C sem repetir estrada?

> [!resposta] Ver a resolução
>
> Ida: $3 \cdot 4 = 12$. Volta: $3 \cdot 2 = 6$, uma a menos em cada trecho.
>
> $12 \cdot 6 = 72$

## Difícil

**11.** Quantos números pares de 3 algarismos **diferentes** há, usando de 0 a 9?

> [!resposta] Ver a resolução
>
> O zero atrapalha: divida em casos.
>
> Termina em 0: $9 \cdot 8 = 72$.
>
> Termina em 2, 4, 6 ou 8: $4 \cdot 8 \cdot 8 = 256$ (a primeira casa não pode ser 0 nem repetir).
>
> Total: **328**.

**12.** Quantos divisores tem $360 = 2^3 \cdot 3^2 \cdot 5$?

> [!resposta] Ver a resolução
>
> Cada divisor escolhe quantos 2 leva (0 a 3), quantos 3 (0 a 2) e quantos 5 (0 ou 1).
>
> $4 \cdot 3 \cdot 2 = 24$

**13.** Com quantos zeros termina $100!$?

> [!resposta] Ver a resolução
>
> Cada zero é um par de 2 e 5, e o 5 é o mais raro.
>
> Múltiplos de 5: 20. Os de 25 dão mais um cada: 4.
>
> **24** zeros.

**14.** Uma bandeira tem 4 faixas, e vizinhas não podem ter a mesma cor. Com 5 cores, quantas são? E quantas usam cores **todas** diferentes?

> [!resposta] Ver a resolução
>
> Primeira: 5; cada uma das outras: 4. $5 \cdot 4^3 = 320$.
>
> Todas diferentes: $5 \cdot 4 \cdot 3 \cdot 2 = 120$.

**15.** Some todos os números de 3 algarismos diferentes feitos com 1, 2 e 3.

> [!resposta] Ver a resolução
>
> São 6 números. Em cada casa, cada algarismo aparece 2 vezes: soma $2(1 + 2 + 3) = 12$.
>
> $12 \cdot 111 = 1332$

## Muito difícil

**16.** Quantos números de 1 a 9.999 têm algum algarismo **repetido**?

> [!resposta] Ver a resolução
>
> Conte os sem repetição: 1 casa: 9. 2 casas: $9 \cdot 9 = 81$. 3 casas: $9 \cdot 9 \cdot 8 = 648$. 4 casas: $9 \cdot 9 \cdot 8 \cdot 7 = 4.536$.
>
> Soma: 5.274.
>
> $9.999 - 5.274 = 4.725$

**17.** Pinte as quatro casas de um tabuleiro $2 \times 2$ com $k$ cores, sem que casas com lado comum tenham a mesma cor. De quantos jeitos?

> [!resposta] Ver a resolução
>
> Olhe as duas casas de uma diagonal.
>
> **Iguais**: $k$ jeitos, e cada uma das outras duas tem $k - 1$: $k(k - 1)^2$.
>
> **Diferentes**: $k(k - 1)$, e cada uma das outras tem $k - 2$: $k(k - 1)(k - 2)^2$.
>
> Total: $k(k - 1)(k^2 - 3k + 3)$. Com 3 cores: 18.

**18.** Mostre que $1 \cdot 1! + 2 \cdot 2! + 3 \cdot 3! + \cdots + n \cdot n! = (n + 1)! - 1$.

> [!resposta] Ver a resolução
>
> $k \cdot k! = (k + 1)! - k!$, porque $(k + 1)! = (k + 1) \cdot k!$.
>
> Somando, tudo se cancela em fila: sobra o último menos o primeiro.
>
> $(n + 1)! - 1!$

**19.** Um conjunto tem $n$ elementos. De quantos jeitos se escolhem duas partes $A$ e $B$ dele com $A$ **dentro** de $B$?

> [!resposta] Ver a resolução
>
> Não pense nas partes; pense em cada elemento.
>
> Ele tem três destinos: fora das duas, só em $B$, ou nas duas.
>
> $3^n$. Trocar de ponto de vista transformou um problema difícil em uma multiplicação.

**20.** Uma senha tem 8 símbolos entre 62 (letras e algarismos), com **pelo menos um** algarismo e **pelo menos uma** letra maiúscula. Quantas há?

> [!resposta] Ver a resolução
>
> Tire as ruins de $62^8$: sem algarismo, $52^8$; sem maiúscula, $36^8$.
>
> As sem os dois, $26^8$, foram tiradas duas vezes: devolva.
>
> $62^8 - 52^8 - 36^8 + 26^8 \approx 1,62 \cdot 10^{14}$.

## Errou algum? Volte aqui

- **1:** [O que é análise combinatória](/conceitos/o-que-e-analise-combinatoria)
- **2, 6, 7, 10, 12, 14, 15 e 19:** [Princípio da contagem](/conceitos/principio-da-contagem)
- **3, 11 e 17:** [Somar ou multiplicar](/conceitos/somar-ou-multiplicar)
- **4, 9, 13 e 18:** [Fatorial](/conceitos/fatorial)
- **5, 8, 16 e 20:** [Contar pelo contrário](/conceitos/contar-pelo-contrario)
