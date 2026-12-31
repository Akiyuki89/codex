> [!analogia] O atalho da montanha
>
> A recorrência é a trilha: degrau por degrau, chega-se ao topo. A forma fechada é o teleférico: diga o número do degrau e pronto. Estes exercícios são sobre construir teleféricos. E, ao construir um, sempre teste com um saco de batatas antes: $n = 0$, 1, 2.

## Fácil

**1.** $a_0 = 7$ e $a_n = a_{n-1} + 3$. Ache $a_n$.

> [!resposta] Ver a resolução
>
> $7 + 3n$

**2.** $a_0 = 5$ e $a_n = 2a_{n-1}$.

> [!resposta] Ver a resolução
>
> $5 \cdot 2^n$

**3.** Qual a equação característica de $a_n = 7a_{n-1} - 10a_{n-2}$?

> [!resposta] Ver a resolução
>
> $r^2 - 7r + 10 = 0$

**4.** Quais as raízes dela?

> [!resposta] Ver a resolução
>
> **2 e 5**

**5.** $a_n = \frac12 a_{n-1} + 4$. Para onde a sequência vai?

> [!resposta] Ver a resolução
>
> Empate: $x = \frac{x}{2} + 4$, $x = 8$.

## Médio

**6.** $a_n = 7a_{n-1} - 10a_{n-2}$, com $a_0 = 2$ e $a_1 = 7$.

> [!resposta] Ver a resolução
>
> $A + B = 2$ e $2A + 5B = 7$: $A = B = 1$.
>
> $a_n = 2^n + 5^n$

**7.** $a_0 = 1$ e $a_n = a_{n-1} + n^2$. Escreva a forma fechada.

> [!resposta] Ver a resolução
>
> $1 + \frac{n(n+1)(2n+1)}{6}$

**8.** $a_0 = 0$ e $a_n = 3a_{n-1} + 2$.

> [!resposta] Ver a resolução
>
> Empate $-1$, distância 1: $a_n = 3^n - 1$

**9.** $a_n = 6a_{n-1} - 9a_{n-2}$, com $a_0 = 1$ e $a_1 = 6$.

> [!resposta] Ver a resolução
>
> Raiz dupla 3: $(A + Bn)3^n$. $A = 1$ e $3(1 + B) = 6$.
>
> $a_n = (1 + n)3^n$

**10.** $a_0 = 3$ e $a_n = \frac{n + 1}{n}a_{n-1}$.

> [!resposta] Ver a resolução
>
> Desenrole: $3 \cdot \frac21 \cdot \frac32 \cdots \frac{n+1}{n}$, e tudo se cancela.
>
> $a_n = 3(n + 1)$

## Difícil

**11.** $a_0 = 0$ e $a_n = 2a_{n-1} + 3^n$.

> [!resposta] Ver a resolução
>
> Particular $C \cdot 3^n$: $C = \frac{2C}{3} + 1$, $C = 3$.
>
> $a_n = 3^{n+1} - 3 \cdot 2^n$

**12.** $a_0 = 1$ e $a_n = 3a_{n-1} + 3^n$.

> [!resposta] Ver a resolução
>
> O chute é da homogênea: use $Cn3^n$, com $C = 1$.
>
> $a_n = (n + 1)3^n$

**13.** $a_n = 2a_{n-1} + 3a_{n-2}$, com $a_0 = 0$ e $a_1 = 4$. Ache a fórmula e $a_{10}$.

> [!resposta] Ver a resolução
>
> Raízes 3 e $-1$: $a_n = 3^n - (-1)^n$.
>
> $a_{10} = 59.049 - 1 = 59.048$

**14.** Dívida de R\$ 5.000, juro de 3% ao mês, parcela de R\$ 200. Em quantos meses acaba?

> [!resposta] Ver a resolução
>
> Empate: $\frac{200}{0,03} \approx 6.666,67$.
>
> $d_n = 6.666,67 - 1.666,67 \cdot 1,03^n$: zera com $1,03^n = 4$.
>
> $n \approx 46,9$: **47 meses**

**15.** $a_n = a_{n-1} + a_{n-2} + 1$, com $a_0 = 0$ e $a_1 = 1$. Ache em função de Fibonacci.

> [!resposta] Ver a resolução
>
> Some 1 dos dois lados: $b_n = a_n + 1$ dá $b_n = b_{n-1} + b_{n-2}$, com $b_0 = 1$ e $b_1 = 2$.
>
> $a_n = F_{n+2} - 1$

## Muito difícil

**16.** $a_0 = 2$ e $a_n = a_{n-1}^2$.

> [!resposta] Ver a resolução
>
> Tire o logaritmo (base 2): $b_n = 2b_{n-1}$, $b_0 = 1$, $b_n = 2^n$.
>
> $a_n = 2^{2^n}$: 2, 4, 16, 256, 65.536

**17.** $a_1 = 1$ e $a_n = \frac{a_{n-1}}{1 + a_{n-1}}$.

> [!resposta] Ver a resolução
>
> Vire de cabeça para baixo: $\frac{1}{a_n} = \frac{1}{a_{n-1}} + 1$.
>
> $\frac{1}{a_n} = n$: $a_n = \frac1n$

**18.** $a_n = 2a_{n-1} - 2a_{n-2}$, com $a_0 = 0$ e $a_1 = 1$. As raízes são complexas. Ache $a_8$.

> [!resposta] Ver a resolução
>
> $r = 1 \pm i = \sqrt2\,e^{\pm i\pi/4}$.
>
> $a_n = (\sqrt2)^n \operatorname{sen}\frac{n\pi}{4}$.
>
> $a_8 = 16 \cdot \operatorname{sen}(2\pi) = 0$

**19.** $S_n = a_1 + \cdots + a_n$ e $S_n = 2a_n - 1$. Ache $a_n$.

> [!resposta] Ver a resolução
>
> $n = 1$: $a_1 = 2a_1 - 1$, $a_1 = 1$.
>
> $a_n = S_n - S_{n-1} = 2a_n - 2a_{n-1}$: $a_n = 2a_{n-1}$.
>
> $a_n = 2^{n-1}$

**20.** Você aposta R\$ 1 por vez, com chance $\frac12$, até chegar a R\$ 10 ou quebrar. Começando com R\$ 3, qual a chance de chegar a 10?

> [!resposta] Ver a resolução
>
> $p_k = \frac12 p_{k-1} + \frac12 p_{k+1}$, com $p_0 = 0$ e $p_{10} = 1$.
>
> Característica: $r^2 - 2r + 1 = 0$, raiz dupla 1: $p_k = A + Bk$.
>
> $p_k = \frac{k}{10}$: **30%**

## Errou algum? Volte aqui

- **1, 2, 7, 10, 16, 17 e 19:** [Desenrolar uma recorrência](/conceitos/desenrolar-uma-recorrencia)
- **3, 4, 6, 9, 13, 18 e 20:** [Recorrências lineares](/conceitos/recorrencias-lineares)
- **5, 8, 11, 12, 14 e 15:** [Recorrências não homogêneas](/conceitos/recorrencias-nao-homogeneas)
