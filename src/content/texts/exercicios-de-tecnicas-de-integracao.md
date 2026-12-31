> [!analogia] O molho de chaves
>
> Não existe uma chave que abra todas as integrais. Existe um **molho**, e experiência para olhar a fechadura e saber qual testar primeiro. Nesta lista, antes de calcular, escreva ao lado o nome da chave. Errou a chave? Tente a próxima, sem medo.

## Fácil

**1.** $\displaystyle\int (3x + 1)^4\, dx$

> [!resposta] Ver a resolução
>
> $u = 3x + 1$, $du = 3\, dx$.
>
> $\frac{1}{3} \cdot \frac{u^5}{5} = \frac{(3x + 1)^5}{15} + C$

**2.** $\displaystyle\int 2x\, e^{x^2}\, dx$

> [!resposta] Ver a resolução
>
> A derivada de $x^2$ está ali fora: $u = x^2$.
>
> $\int e^u\, du = e^{x^2} + C$

**3.** $\displaystyle\int x e^x\, dx$

> [!resposta] Ver a resolução
>
> Produto de tipos diferentes: partes, com $u = x$ e $dv = e^x dx$.
>
> $x e^x - \int e^x\, dx = (x - 1)e^x + C$

**4.** $\displaystyle\int \frac{1}{x^2 + 9}\, dx$

> [!resposta] Ver a resolução
>
> É da tabela: $\int \frac{dx}{x^2 + a^2} = \frac{1}{a}\arctg\frac{x}{a}$.
>
> $\frac{1}{3}\arctg\frac{x}{3} + C$

**5.** $\displaystyle\int_0^{\infty} e^{-x}\, dx$

> [!resposta] Ver a resolução
>
> Vá até $b$ e deixe $b$ crescer: $1 - e^{-b} \to 1$.
>
> Converge, e vale **1**.

## Médio

**6.** $\displaystyle\int \operatorname{sen}^4 x\cos x\, dx$

> [!resposta] Ver a resolução
>
> $u = \operatorname{sen} x$, $du = \cos x\, dx$.
>
> $\frac{\operatorname{sen}^5 x}{5} + C$

**7.** $\displaystyle\int x\operatorname{sen} x\, dx$

> [!resposta] Ver a resolução
>
> Partes: $u = x$ e $dv = \operatorname{sen} x\, dx$, com $v = -\cos x$.
>
> $-x\cos x + \int \cos x\, dx = -x\cos x + \operatorname{sen} x + C$

**8.** $\displaystyle\int \frac{x + 5}{(x - 1)(x + 2)}\, dx$

> [!resposta] Ver a resolução
>
> $\frac{A}{x - 1} + \frac{B}{x + 2}$. Em $x = 1$: $A = \frac{6}{3} = 2$. Em $x = -2$: $B = \frac{3}{-3} = -1$.
>
> $2\ln\lvert x - 1 \rvert - \ln\lvert x + 2 \rvert + C$

**9.** $\displaystyle\int_0^{\pi/2} \operatorname{sen}^2 x\, dx$

> [!resposta] Ver a resolução
>
> Potência par: use $\operatorname{sen}^2 x = \frac{1 - \cos 2x}{2}$.
>
> $\left[\frac{x}{2} - \frac{\operatorname{sen} 2x}{4}\right]_0^{\pi/2} = \frac{\pi}{4}$

**10.** $\displaystyle\int_1^{\infty} \frac{1}{x^3}\, dx$

> [!resposta] Ver a resolução
>
> $\left[-\frac{1}{2x^2}\right]_1^b = \frac{1}{2} - \frac{1}{2b^2}$
>
> Com $b \to \infty$: $\frac{1}{2}$.

## Difícil

**11.** $\displaystyle\int e^x\cos x\, dx$

> [!resposta] Ver a resolução
>
> Partes duas vezes, e a integral **volta**. Chame de $I$.
>
> $I = e^x\operatorname{sen} x - \int e^x\operatorname{sen} x\, dx = e^x\operatorname{sen} x + e^x\cos x - I$
>
> $2I = e^x(\operatorname{sen} x + \cos x)$
>
> $$
> I = \frac{e^x(\operatorname{sen} x + \cos x)}{2} + C
> $$

**12.** $\displaystyle\int \frac{dx}{\sqrt{9 - x^2}}$ e $\displaystyle\int \frac{x}{\sqrt{9 - x^2}}\, dx$. São a mesma técnica?

> [!resposta] Ver a resolução
>
> **Não.** Na primeira, troca trigonométrica (ou tabela): $\arcsen\frac{x}{3} + C$.
>
> Na segunda, o $x$ de cima é quase a derivada de dentro: $u = 9 - x^2$. Dá $-\sqrt{9 - x^2} + C$.

**13.** $\displaystyle\int \frac{x^2 + 1}{x^2 - x}\, dx$

> [!resposta] Ver a resolução
>
> Grau igual em cima e embaixo: divida antes. $1 + \frac{x + 1}{x^2 - x}$.
>
> $\frac{x + 1}{x(x - 1)} = -\frac{1}{x} + \frac{2}{x - 1}$
>
> $x - \ln\lvert x \rvert + 2\ln\lvert x - 1 \rvert + C$

**14.** $\displaystyle\int \ln x\, dx$

> [!resposta] Ver a resolução
>
> Parece não ter produto. Tem: $\ln x \cdot 1$.
>
> Partes com $u = \ln x$ e $dv = dx$: $x\ln x - \int x \cdot \frac{1}{x}\, dx$.
>
> $x\ln x - x + C$

**15.** Estime $\displaystyle\int_0^1 \frac{4}{1 + x^2}\, dx$ com Simpson e 2 fatias. Que número famoso aparece?

> [!resposta] Ver a resolução
>
> Pontos $0$, $0,5$ e $1$: alturas $4$, $3,2$ e $2$.
>
> $$
> \frac{0,5}{3}(4 + 4 \cdot 3,2 + 2) \approx 3,133
> $$
>
> O exato é $4\arctg 1 = \pi$.

## Muito difícil

**16.** $\displaystyle\int \frac{dx}{1 + e^x}$

> [!resposta] Ver a resolução
>
> Multiplique em cima e embaixo por $e^{-x}$: $\int \frac{e^{-x}}{e^{-x} + 1}\, dx$.
>
> $u = e^{-x} + 1$: $-\ln(1 + e^{-x}) + C$.
>
> É o mesmo que $x - \ln(1 + e^x) + C$.

**17.** $\displaystyle\int \sec x\, dx$

> [!resposta] Ver a resolução
>
> O truque: multiplique por $\frac{\sec x + \tg x}{\sec x + \tg x}$.
>
> Em cima fica $\sec^2 x + \sec x\tg x$, a derivada exata do de baixo.
>
> $\ln\lvert \sec x + \tg x \rvert + C$

**18.** Ache uma fórmula que desça o expoente em $I_n = \displaystyle\int_0^{\infty} x^n e^{-x}\, dx$ e calcule $I_5$.

> [!resposta] Ver a resolução
>
> Partes, com $u = x^n$: $I_n = \big[-x^n e^{-x}\big]_0^{\infty} + n\int_0^{\infty} x^{n-1}e^{-x}\, dx = n \cdot I_{n-1}$.
>
> $I_0 = 1$, então $I_n = n!$.
>
> $I_5 = 120$

**19.** $\displaystyle\int \sqrt{\tg x}\, dx$ parece simples. Que troca começa a resolver?

> [!resposta] Ver a resolução
>
> $u = \sqrt{\tg x}$: $x = \arctg u^2$ e $dx = \frac{2u}{1 + u^4}\, du$.
>
> Vira $\int \frac{2u^2}{1 + u^4}\, du$, uma fração de polinômios.
>
> Fatore $u^4 + 1 = (u^2 + \sqrt{2}u + 1)(u^2 - \sqrt{2}u + 1)$ e use frações parciais. Dá logaritmo e arco tangente. O importante é achar o caminho.

**20.** $\displaystyle\int_0^1 \frac{\ln x}{\sqrt{x}}\, dx$ converge? Quanto vale?

> [!resposta] Ver a resolução
>
> Problema em 0. Partes, com $u = \ln x$ e $dv = x^{-1/2}dx$: $2\sqrt{x}\ln x - \int \frac{2}{\sqrt{x}}\, dx = 2\sqrt{x}\ln x - 4\sqrt{x}$.
>
> Em 1: $-4$. Em 0: $\sqrt{x}\ln x \to 0$.
>
> **Converge**, e vale $-4$.

## Errou algum? Volte aqui

- **1, 2, 16 e 17:** [Integração por substituição](/conceitos/integracao-por-substituicao)
- **3, 7, 11, 14 e 18:** [Integração por partes](/conceitos/integracao-por-partes)
- **4:** [Tabela de integrais](/conceitos/tabela-de-integrais)
- **5, 10 e 20:** [Integrais impróprias](/conceitos/integrais-improprias)
- **6 e 9:** [Integrais de potências de seno e cosseno](/conceitos/integrais-trigonometricas)
- **8 e 13:** [Frações parciais](/conceitos/fracoes-parciais)
- **12:** [Substituição trigonométrica](/conceitos/substituicao-trigonometrica)
- **15:** [Integração numérica: trapézios e Simpson](/conceitos/integracao-numerica)
- **19:** [Qual técnica de integração usar](/conceitos/qual-tecnica-de-integracao-usar)
