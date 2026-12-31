> [!analogia] O salário em dobro
>
> Um emprego paga um milhão por dia. O outro, um centavo no primeiro dia, e **o dobro** a cada dia. No dia 10, o segundo recebeu R\$ 5,12, e todos riem dele. No dia 30, são mais de R\$ 5 milhões. Quem cresce mais ganha; só não se sabe **quando** quem olha para o dia 10.

## Fácil

**1.** Qual a ordem teta de $4n^2 + 100n$?

> [!resposta] Ver a resolução
>
> $\Theta(n^2)$

**2.** Quem cresce mais: $n$ ou $\log n$?

> [!resposta] Ver a resolução
>
> $n$

**3.** $5n = O(n^2)$?

> [!resposta] Ver a resolução
>
> **Sim**: O é só um teto.

**4.** Quem cresce mais: $2^n$ ou $n^{50}$?

> [!resposta] Ver a resolução
>
> $2^n$

**5.** Em $T(n) = 4T(n/2) + n$, quem são $a$, $b$ e $d$?

> [!resposta] Ver a resolução
>
> **4, 2 e 1**

## Médio

**6.** Resolva $T(n) = 4T(n/2) + n$.

> [!resposta] Ver a resolução
>
> $\log_2 4 = 2 > 1$: $\Theta(n^2)$

**7.** Resolva $T(n) = 2T(n/2) + n$.

> [!resposta] Ver a resolução
>
> Empate: $\Theta(n \log n)$

**8.** Resolva $T(n) = 3T(n/4) + n$.

> [!resposta] Ver a resolução
>
> $\log_4 3 \approx 0,79 < 1$: $\Theta(n)$

**9.** $3^n = O(2^n)$?

> [!resposta] Ver a resolução
>
> **Não**: $1,5^n$ não tem teto.

**10.** Ponha em ordem: $n^3$, $n \log n$, $1,1^n$, $\sqrt n$, $\log n$.

> [!resposta] Ver a resolução
>
> $\log n \prec \sqrt n \prec n\log n \prec n^3 \prec 1,1^n$

## Difícil

**11.** Prove que $n^2 + 5n + 6 = O(n^2)$, achando $c$ e $n_0$.

> [!resposta] Ver a resolução
>
> Para $n \ge 1$: $5n \le 5n^2$ e $6 \le 6n^2$.
>
> $c = 12$, $n_0 = 1$. (Outros pares também servem.)

**12.** Resolva $T(n) = T(n - 1) + n$.

> [!resposta] Ver a resolução
>
> Desenrole: $1 + 2 + \cdots + n = \Theta(n^2)$. O teorema mestre não serve aqui.

**13.** Resolva $T(n) = 8T(n/2) + n^3$.

> [!resposta] Ver a resolução
>
> $\log_2 8 = 3 = d$: $\Theta(n^3 \log n)$

**14.** Dobrar $n$ faz um trabalho passar de 10 para 80 segundos, e de 80 para 640. Qual a ordem provável?

> [!resposta] Ver a resolução
>
> Multiplica por 8: $2^d = 8$, $d = 3$.
>
> $\Theta(n^3)$

**15.** Compare $\log(n!)$ com $n \log n$.

> [!resposta] Ver a resolução
>
> $n! \le n^n$: $\log(n!) \le n\log n$.
>
> E metade dos fatores passa de $\frac n2$: $\log(n!) \ge \frac n2 \log\frac n2$.
>
> Mesma ordem: $\Theta(n \log n)$

## Muito difícil

**16.** Um método faz $100n$ contas; o outro, $2n^2$. A partir de que $n$ o primeiro ganha?

> [!resposta] Ver a resolução
>
> $100n < 2n^2$ quando $n > 50$.
>
> Até 50, o “pior” é melhor.

**17.** $T(n) = T(\sqrt n) + 1$. Resolva.

> [!resposta] Ver a resolução
>
> Troque $n = 2^m$: $S(m) = S(m/2) + 1$, que dá $\log m$.
>
> $m = \log_2 n$: $\Theta(\log \log n)$

**18.** $T(n) = 2T(n/2) + n\log n$. O teorema de bolso não serve. Some por andares.

> [!resposta] Ver a resolução
>
> O andar $k$ custa $n(\log n - k)$, com $k$ de 0 a $\log n$.
>
> $n(1 + 2 + \cdots + \log n) = \Theta(n \log^2 n)$

**19.** $T(n) = T(n/3) + T(2n/3) + n$. Resolva pela árvore.

> [!resposta] Ver a resolução
>
> Cada andar completo soma $n$.
>
> O ramo mais curto tem $\log_3 n$ andares, o mais longo, $\log_{3/2} n$.
>
> Os dois são da ordem de $\log n$: $\Theta(n\log n)$

**20.** $f(n) = n^{\log n}$ cresce mais que toda potência $n^k$ e menos que $2^n$? Prove.

> [!resposta] Ver a resolução
>
> Contra $n^k$: a razão é $n^{\log n - k} \to \infty$.
>
> Contra $2^n$: tire o log (base 2): $(\log n)^2$ contra $n$.
>
> $n$ ganha disparado: a razão $2^{(\log n)^2 - n} \to 0$. $\blacksquare$ Há mundos entre as potências e a exponencial.

## Errou algum? Volte aqui

- **1, 3, 9, 11 e 16:** [Notações O, Ômega e Teta](/conceitos/notacao-o-omega-e-teta)
- **2, 4, 10, 14, 15 e 20:** [Comparar crescimentos](/conceitos/comparar-crescimentos)
- **5, 6, 7, 8 e 13:** [Teorema mestre](/conceitos/teorema-mestre)
- **12 e 17:** [Desenrolar uma recorrência](/conceitos/desenrolar-uma-recorrencia)
- **18 e 19:** [Recorrências de dividir para conquistar](/conceitos/recorrencias-de-dividir-para-conquistar)
