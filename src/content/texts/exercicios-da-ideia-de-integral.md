> [!analogia] A conta de água
>
> O hidrômetro mostra quanto passou no **total**. A torneira mostra a **vazão** de agora. Integrar é ir da vazão para o total: somar tudo o que passou, pedacinho por pedacinho. No gráfico da vazão, o total é a área embaixo da curva.

```figura
titulo: Mais fatias, menos erro
plano: -0.3 4.4 -0.4 4.6
altura: 240
controle: n 2 24 4 2
leitura: {n} retângulos somam {soma(4/n*((k-0.5)*4/n)^2/4,1,n)}. O exato é 5,33
retangulos verde: x^2/4 0 4 n 0.5
curva ambar: x^2/4
```

## Fácil

**1.** $\displaystyle\int (6x^2 - 4x + 5)\, dx$

> [!resposta] Ver a resolução
>
> O expoente sobe 1 e divide.
>
> $2x^3 - 2x^2 + 5x + C$

**2.** $\displaystyle\int_1^3 2x\, dx$

> [!resposta] Ver a resolução
>
> Antiderivada: $x^2$.
>
> $9 - 1 = 8$

**3.** Calcule $\displaystyle\int_0^6 (6 - x)\, dx$ só com geometria.

> [!resposta] Ver a resolução
>
> É um triângulo de base 6 e altura 6.
>
> $\frac{6 \cdot 6}{2} = 18$

**4.** $\displaystyle\int_0^5 f = 12$ e $\displaystyle\int_0^2 f = 4$. Quanto é $\displaystyle\int_2^5 f$?

> [!resposta] Ver a resolução
>
> O caminho todo menos o primeiro trecho: $12 - 4 = 8$.

**5.** $\displaystyle\int_{-3}^{3} (x^5 - 2x)\, dx$

> [!resposta] Ver a resolução
>
> A função é ímpar, e o intervalo é simétrico.
>
> O que há de um lado cancela o do outro: **0**.

## Médio

**6.** $f'(x) = 3x^2 - 4$ e $f(2) = 1$. Ache $f$.

> [!resposta] Ver a resolução
>
> $f(x) = x^3 - 4x + C$.
>
> $f(2) = 8 - 8 + C = 1$, então $C = 1$.
>
> $f(x) = x^3 - 4x + 1$

**7.** Aproxime $\displaystyle\int_0^4 x^2\, dx$ com 4 retângulos, pela direita. Compare com o exato.

> [!resposta] Ver a resolução
>
> Alturas em $1, 2, 3, 4$: $1 + 4 + 9 + 16 = 30$, com largura 1.
>
> Exato: $\frac{64}{3} \approx 21,3$.
>
> Deu mais porque a função sobe: a direita é sempre o lado mais alto.

**8.** $\displaystyle\int_1^e \frac{3}{x}\, dx$

> [!resposta] Ver a resolução
>
> Antiderivada: $3\ln x$.
>
> $3\ln e - 3\ln 1 = 3$

**9.** Qual é o valor médio de $f(x) = 3x^2$ em $[0, 4]$?

> [!resposta] Ver a resolução
>
> Integral dividida pelo tamanho do intervalo.
>
> $\frac{1}{4}\big[x^3\big]_0^4 = \frac{64}{4} = 16$

**10.** $\dfrac{d}{dx}\displaystyle\int_0^x \sqrt{1 + t^4}\, dt$

> [!resposta] Ver a resolução
>
> Derivar desfaz integrar: troque $t$ por $x$.
>
> $\sqrt{1 + x^4}$. Não precisa achar a integral.

## Difícil

**11.** Qual é a **área total** entre $y = x^2 - 1$ e o eixo, de 0 a 2?

> [!resposta] Ver a resolução
>
> A curva cruza o eixo em $x = 1$. Separe.
>
> De 0 a 1: $-\frac{2}{3}$. De 1 a 2: $\frac{4}{3}$.
>
> Área: $\frac{2}{3} + \frac{4}{3} = 2$. A integral direta daria só $\frac{2}{3}$.

**12.** Escreva como integral e calcule: $\displaystyle\lim_{n \to \infty} \sum_{k=1}^{n} \left(\frac{k}{n}\right)^4 \cdot \frac{1}{n}$

> [!resposta] Ver a resolução
>
> $\frac{1}{n}$ é a largura e $\frac{k}{n}$ é o ponto, indo de 0 a 1.
>
> $$
> \int_0^1 x^4\, dx = \frac{1}{5}
> $$

**13.** $\dfrac{d}{dx}\displaystyle\int_x^{x^2} e^{t^2}\, dt$

> [!resposta] Ver a resolução
>
> Em cima: troque $t$ por $x^2$ e multiplique por $2x$. Embaixo: o mesmo com $x$, e com sinal de menos.
>
> $$
> 2x\, e^{x^4} - e^{x^2}
> $$

**14.** $\displaystyle\int_0^3 \lvert x - 2 \rvert\, dx$

> [!resposta] Ver a resolução
>
> Quebre em $x = 2$, onde o módulo vira. São dois triângulos.
>
> $\frac{2 \cdot 2}{2} + \frac{1 \cdot 1}{2} = 2,5$

**15.** Sem calcular, mostre que $\displaystyle\int_0^1 e^{-x^2}\, dx$ fica entre $0,36$ e $1$.

> [!resposta] Ver a resolução
>
> Em $[0, 1]$, a função só desce: vai de $1$ até $e^{-1} \approx 0,368$.
>
> A área fica entre um retângulo de altura $0,368$ e outro de altura $1$, os dois de base 1.
>
> (O valor é $0,747$.)

## Muito difícil

**16.** Mostre que $\displaystyle\int_0^{\pi/2} \frac{\operatorname{sen} x}{\operatorname{sen} x + \cos x}\, dx = \frac{\pi}{4}$ sem achar antiderivada.

> [!resposta] Ver a resolução
>
> Chame de $I$. Troque $x$ por $\frac{\pi}{2} - x$: seno e cosseno trocam de lugar, e a integral é a mesma.
>
> Some as duas: $2I = \int_0^{\pi/2} \frac{\operatorname{sen} x + \cos x}{\operatorname{sen} x + \cos x}\, dx = \frac{\pi}{2}$.

**17.** $\displaystyle\lim_{x \to 0} \frac{1}{x^3}\int_0^x \operatorname{sen}(t^2)\, dt$

> [!resposta] Ver a resolução
>
> $\frac{0}{0}$: L'Hôpital. A derivada da integral é $\operatorname{sen}(x^2)$.
>
> $\frac{\operatorname{sen}(x^2)}{3x^2} \to \frac{1}{3}$

**18.** Ache $f$ contínua com $\displaystyle\int_0^x f(t)\, dt = x^2 + \int_0^1 f(t)\, dt \cdot x$.

> [!resposta] Ver a resolução
>
> A integral de 0 a 1 é um número: chame de $k$. Derive: $f(x) = 2x + k$.
>
> Ponha $x = 1$ na original: $k = 1 + k$. **Impossível!**
>
> Não existe tal função. Derivar mostra a forma, mas é preciso conferir a equação.

**19.** $\displaystyle\lim_{n \to \infty} \left(\frac{1}{n + 1} + \frac{1}{n + 2} + \cdots + \frac{1}{2n}\right)$

> [!resposta] Ver a resolução
>
> Ponha $\frac{1}{n}$ em evidência: $\frac{1}{n}\sum_{k=1}^{n} \frac{1}{1 + k/n}$.
>
> É a soma de Riemann de $\int_0^1 \frac{dx}{1 + x} = \ln 2 \approx 0,693$.

**20.** $\displaystyle\int_0^{10} \lfloor x \rfloor\, dx$ e $\displaystyle\int_0^{10} (x - \lfloor x \rfloor)\, dx$

> [!resposta] Ver a resolução
>
> Piso: degraus de altura 0, 1, …, 9, todos de largura 1. Soma **45**.
>
> A segunda: $\int_0^{10} x\, dx - 45 = 50 - 45 = 5$. São 10 triângulos de área $\frac{1}{2}$.

## Errou algum? Volte aqui

- **1 e 6:** [Antiderivadas: a derivada ao contrário](/conceitos/antiderivadas)
- **3 e 14:** [O que é a integral](/conceitos/o-que-e-a-integral)
- **11 e 20:** [Integral definida](/conceitos/integral-definida)
- **7, 12 e 19:** [Somas de Riemann](/conceitos/somas-de-riemann)
- **4, 5, 15 e 16:** [Propriedades das integrais](/conceitos/propriedades-das-integrais)
- **2, 8, 10, 13, 17 e 18:** [Teorema fundamental do cálculo](/conceitos/teorema-fundamental-do-calculo)
- **9:** [Teorema do valor médio para integrais](/conceitos/teorema-do-valor-medio-para-integrais)
