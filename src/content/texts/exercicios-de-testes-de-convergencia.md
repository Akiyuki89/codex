> [!analogia] A triagem do hospital
>
> O enfermeiro não faz todos os exames em todo mundo. Ele olha e decide qual fazer. Aqui também: **termos não vão a zero?** Diverge, acabou. **Tem fatorial?** Razão. **Tem sinal alternado?** Leibniz. **Parece $\frac{1}{n^p}$?** Compare. Decida antes de calcular.

## Aquecimento

**1.** $\displaystyle\sum \frac{3n^2}{n^2 + 8}$

> [!resposta] Ver a resolução
>
> Os termos vão para 3. **Diverge.** Nem precisa de teste.

**2.** $\displaystyle\sum \frac{1}{n^2 + 5}$

> [!resposta] Ver a resolução
>
> É menor que $\frac{1}{n^2}$, que converge. **Converge**, por comparação.

**3.** $\displaystyle\sum \frac{2^n}{n!}$

> [!resposta] Ver a resolução
>
> Fatorial: teste da razão.
>
> $\frac{a_{n+1}}{a_n} = \frac{2}{n + 1} \to 0 < 1$. **Converge.**

**4.** $\displaystyle\sum \frac{(-1)^n}{\sqrt{n}}$

> [!resposta] Ver a resolução
>
> Alternada, e $\frac{1}{\sqrt{n}}$ desce até zero. **Converge**, por Leibniz.

**5.** $\displaystyle\sum \left(\frac{n}{2n + 1}\right)^n$

> [!resposta] Ver a resolução
>
> Tudo elevado a $n$: teste da raiz.
>
> $\frac{n}{2n + 1} \to \frac{1}{2} < 1$. **Converge.**

## Para firmar

**6.** $\displaystyle\sum_{n=2}^{\infty} \frac{1}{n\ln n}$

> [!resposta] Ver a resolução
>
> Teste da integral: $\int \frac{dx}{x\ln x} = \ln(\ln x)$.
>
> Cresce sem parar (bem devagar). **Diverge.**

**7.** $\displaystyle\sum \frac{\sqrt{n}}{n^2 + 3}$

> [!resposta] Ver a resolução
>
> Para $n$ grande, parece $\frac{n^{1/2}}{n^2} = \frac{1}{n^{3/2}}$.
>
> $p = \frac{3}{2} > 1$. **Converge**, pela comparação no limite.

**8.** $\displaystyle\sum \frac{n^4}{3^n}$

> [!resposta] Ver a resolução
>
> Razão: $\left(\frac{n + 1}{n}\right)^4 \cdot \frac{1}{3} \to \frac{1}{3} < 1$. **Converge.**
>
> A exponencial vence qualquer potência.

**9.** $\displaystyle\sum \frac{(-1)^n}{n^2}$ converge absolutamente ou só condicionalmente?

> [!resposta] Ver a resolução
>
> Tire os sinais: $\sum \frac{1}{n^2}$ converge.
>
> Converge **absolutamente**.

**10.** $\displaystyle\sum \frac{\cos n}{n^3}$

> [!resposta] Ver a resolução
>
> Os sinais são bagunçados: Leibniz não serve.
>
> Mas $\left\lvert \frac{\cos n}{n^3} \right\rvert \le \frac{1}{n^3}$, que converge. **Converge absolutamente.**

## Desafio

**11.** $\displaystyle\sum \frac{n!}{n^n}$

> [!resposta] Ver a resolução
>
> Razão: $\frac{(n + 1)!}{(n + 1)^{n+1}} \cdot \frac{n^n}{n!} = \left(\frac{n}{n + 1}\right)^n$.
>
> Isso vai para $\frac{1}{e} \approx 0,37 < 1$. **Converge.**

**12.** O teste da razão em $\displaystyle\sum \frac{1}{n^2}$ dá 1. O que isso diz?

> [!resposta] Ver a resolução
>
> **Nada.** Com 1, o teste não decide.
>
> Ele também dá 1 em $\sum \frac{1}{n}$, que diverge. Use a série $p$: aqui converge.

**13.** $\displaystyle\sum \frac{(-1)^n n}{n^2 + 1}$: absoluta, condicional ou diverge?

> [!resposta] Ver a resolução
>
> Alternada, e $\frac{n}{n^2 + 1}$ desce até zero: converge.
>
> Sem os sinais, parece $\frac{1}{n}$: diverge.
>
> Logo, converge **condicionalmente**.

**14.** Quantos termos de $\displaystyle\sum_{n=1}^{\infty} \frac{(-1)^{n+1}}{n^2}$ garantem erro menor que $0,01$?

> [!resposta] Ver a resolução
>
> Em série alternada, o erro é menor que o **próximo** termo.
>
> $\frac{1}{(n + 1)^2} < 0,01$ pede $n + 1 > 10$. **10 termos** bastam: $\frac{1}{121} \approx 0,008$.

**15.** Para que valores de $p$ converge $\displaystyle\sum_{n=2}^{\infty} \frac{1}{n(\ln n)^p}$?

> [!resposta] Ver a resolução
>
> Teste da integral, com $u = \ln x$: vira $\int \frac{du}{u^p}$.
>
> É a série $p$ disfarçada: converge só para $p > 1$.
>
> Por isso $\frac{1}{n\ln n}$ diverge e $\frac{1}{n(\ln n)^2}$ converge.

## Errou algum? Volte aqui

- **1:** [O que é uma série infinita](/conceitos/o-que-e-uma-serie)
- **2 e 7:** [Teste da comparação](/conceitos/teste-da-comparacao)
- **6 e 15:** [Teste da integral](/conceitos/teste-da-integral)
- **3, 5, 8, 11 e 12:** [Teste da razão e teste da raiz](/conceitos/teste-da-razao-e-da-raiz)
- **4 e 14:** [Séries alternadas e o teste de Leibniz](/conceitos/teste-de-leibniz)
- **9, 10 e 13:** [Convergência absoluta e condicional](/conceitos/convergencia-absoluta)
