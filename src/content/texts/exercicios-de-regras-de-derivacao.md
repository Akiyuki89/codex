> [!analogia] A cebola
>
> Uma função composta é uma cebola. Derive a **casca de fora** primeiro, sem mexer no recheio. Depois multiplique pela derivada da próxima camada, e assim até o miolo. Quem erra a regra da cadeia quase sempre parou na primeira casca.

## Aquecimento

**1.** $f(x) = 5x^3 - 2x^2 + 7x - 1$

> [!resposta] Ver a resolução
>
> O expoente desce multiplicando e perde 1. A constante some.
>
> $f'(x) = 15x^2 - 4x + 7$

**2.** $f(x) = \sqrt{x} + \dfrac{1}{x^2}$

> [!resposta] Ver a resolução
>
> Escreva como potências: $x^{\frac{1}{2}} + x^{-2}$.
>
> $f'(x) = \frac{1}{2\sqrt{x}} - \frac{2}{x^3}$

**3.** $f(x) = 3\operatorname{sen} x - 2\cos x$

> [!resposta] Ver a resolução
>
> Seno vira cosseno. Cosseno vira **menos** seno.
>
> $f'(x) = 3\cos x + 2\operatorname{sen} x$

**4.** $f(x) = 4e^x + \ln x$

> [!resposta] Ver a resolução
>
> $e^x$ é a única que não muda.
>
> $f'(x) = 4e^x + \frac{1}{x}$

**5.** $f(x) = (x + 3)^8$

> [!resposta] Ver a resolução
>
> Cadeia, com miolo simples: a derivada de dentro é 1.
>
> $f'(x) = 8(x + 3)^7$

## Para firmar

**6.** $f(x) = x^2 e^x$

> [!resposta] Ver a resolução
>
> Produto: derive um, copie o outro, some a troca.
>
> $2x \cdot e^x + x^2 \cdot e^x = x(x + 2)e^x$

**7.** $f(x) = \dfrac{2x - 1}{x + 4}$

> [!resposta] Ver a resolução
>
> Quociente: (derivada de cima · baixo − cima · derivada de baixo) sobre baixo ao quadrado.
>
> $$
> \frac{2(x + 4) - (2x - 1)}{(x + 4)^2} = \frac{9}{(x + 4)^2}
> $$

**8.** $f(x) = \operatorname{sen}(x^2)$

> [!resposta] Ver a resolução
>
> Casca: seno, que vira cosseno com o mesmo recheio. Miolo: $x^2$, que dá $2x$.
>
> $f'(x) = 2x\cos(x^2)$

**9.** $f(x) = \ln(x^2 + 1)$

> [!resposta] Ver a resolução
>
> Logaritmo: derivada de dentro sobre o de dentro.
>
> $f'(x) = \frac{2x}{x^2 + 1}$

**10.** Ache $y'$ em $x^2 + y^2 = 25$ e a inclinação no ponto $(3, 4)$.

> [!resposta] Ver a resolução
>
> Derive tudo em $x$. Quando derivar $y$, multiplique por $y'$.
>
> $2x + 2y \cdot y' = 0$, então $y' = -\frac{x}{y}$.
>
> Em $(3, 4)$: $-\frac{3}{4}$.

## Desafio

**11.** $f(x) = e^{3x}\cos 2x$

> [!resposta] Ver a resolução
>
> Produto por fora, cadeia em cada pedaço.
>
> $3e^{3x} \cdot \cos 2x + e^{3x} \cdot (-2\operatorname{sen} 2x)$
>
> $$
> f'(x) = e^{3x}(3\cos 2x - 2\operatorname{sen} 2x)
> $$

**12.** $f(x) = \sqrt{1 + \operatorname{sen}^2 x}$

> [!resposta] Ver a resolução
>
> Três cascas: raiz, quadrado, seno.
>
> Raiz: $\frac{1}{2\sqrt{1 + \operatorname{sen}^2 x}}$. Quadrado: $2\operatorname{sen} x$. Seno: $\cos x$.
>
> $$
> f'(x) = \frac{\operatorname{sen} x\cos x}{\sqrt{1 + \operatorname{sen}^2 x}}
> $$

**13.** $f(x) = x^{\operatorname{sen} x}$, com $x > 0$

> [!resposta] Ver a resolução
>
> O $x$ está na base **e** no expoente: passe logaritmo.
>
> $\ln y = \operatorname{sen} x \cdot \ln x$, e derivando: $\frac{y'}{y} = \cos x \ln x + \frac{\operatorname{sen} x}{x}$
>
> $$
> y' = x^{\operatorname{sen} x}\left(\cos x \ln x + \frac{\operatorname{sen} x}{x}\right)
> $$

**14.** Qual é a 50ª derivada de $f(x) = e^{2x}$? E de $f(x) = \cos x$?

> [!resposta] Ver a resolução
>
> Cada derivada de $e^{2x}$ solta mais um 2: $2^{50}e^{2x}$.
>
> O cosseno se repete de 4 em 4. $50 = 12 \cdot 4 + 2$: é a segunda derivada, $-\cos x$.

**15.** $f$ e $g$ são inversas uma da outra, $f(3) = 5$ e $f'(3) = 4$. Ache $h'(5)$ para $h(x) = x \cdot g(x)$.

> [!resposta] Ver a resolução
>
> $g(5) = 3$, porque a inversa desfaz.
>
> $g'(5) = \frac{1}{f'(3)} = \frac{1}{4}$
>
> Produto: $h'(5) = g(5) + 5g'(5) = 3 + \frac{5}{4} = 4,25$

## Errou algum? Volte aqui

- **1:** [Propriedades das derivadas: soma, diferença e constante](/conceitos/propriedades-das-derivadas)
- **2:** [Regra da potência](/conceitos/regra-da-potencia)
- **3:** [Derivadas do seno, do cosseno e da tangente](/conceitos/derivadas-trigonometricas)
- **4 e 9:** [Derivada da exponencial e do logaritmo](/conceitos/derivada-da-exponencial-e-do-logaritmo)
- **6 e 11:** [Regra do produto](/conceitos/regra-do-produto)
- **7:** [Regra do quociente](/conceitos/regra-do-quociente)
- **5, 8 e 12:** [Regra da cadeia](/conceitos/regra-da-cadeia)
- **10:** [Derivação implícita](/conceitos/derivacao-implicita)
- **13:** [Derivação logarítmica](/conceitos/derivacao-logaritmica)
- **14:** [Derivadas de ordem superior](/conceitos/derivadas-de-ordem-superior)
- **15:** [Derivada da função inversa](/conceitos/derivada-da-funcao-inversa)
