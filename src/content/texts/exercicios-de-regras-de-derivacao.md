> [!analogia] A cebola
>
> Uma função composta é uma cebola. Derive a **casca de fora** primeiro, sem mexer no recheio. Depois multiplique pela derivada da próxima camada, e assim até o miolo. Quem erra a regra da cadeia quase sempre parou na primeira casca.

## Um exercício feito do começo ao fim

Antes de qualquer conta, diga o nome da regra que está **por fora**. Aqui é uma multiplicação, então é a regra do produto. Só depois entram a potência e a cadeia, dentro dela.

Derive $f(x) = x^3(2x + 1)^4$.

```conta
Produto por fora, cadeia por dentro
u = x^3 \qquad v = (2x + 1)^4 | dê um nome a cada parte do produto
u' = 3x^2 | regra da potência: o 3 desce e o expoente perde 1
v' = 4(2x + 1)^3 \cdot 2 | cadeia: derive a casca e multiplique pela derivada do miolo, que é 2
v' = 8(2x + 1)^3 | $4 \cdot 2 = 8$
f' = u'v + uv' | regra do produto: derive um, copie o outro, e troque
f' = 3x^2(2x + 1)^4 + 8x^3(2x + 1)^3 | ponha as quatro peças no lugar
f' = x^2(2x + 1)^3\big[3(2x + 1) + 8x\big] | em evidência, o que se repete nas duas parcelas
f' = x^2(2x + 1)^3(14x + 3) | $6x + 3 + 8x = 14x + 3$
```

Confira em $x = 1$. Pela fórmula, $1 \cdot 27 \cdot 17 = 459$. Dando um passo pequeno na função original, $\frac{f(1,001) - f(1)}{0,001} \approx 460$. Os dois concordam.

## Fácil

**1.** $f(x) = 5x^3 - 2x^2 + 7x - 1$

> [!resposta] Ver a resolução
>
> A derivada de uma soma é a soma das derivadas. Derive um termo de cada vez: o expoente desce multiplicando e depois perde 1.
>
> $5x^3$: o 3 desce, $5 \cdot 3 = 15$, e sobra $x^2$. Dá $15x^2$.
>
> $-2x^2$: o 2 desce, $-2 \cdot 2 = -4$, e sobra $x$. Dá $-4x$.
>
> $7x$: é uma reta de inclinação 7. Dá $7$.
>
> $-1$: número parado não muda. Dá $0$.
>
> $$
> f'(x) = 15x^2 - 4x + 7
> $$
>
> Confira com um passo pequeno em $x = 1$: a fórmula dá $18$, e $\frac{f(1,001) - f(1)}{0,001} \approx 18,01$.

**2.** $f(x) = \sqrt{x} + \dfrac{1}{x^2}$

> [!resposta] Ver a resolução
>
> A regra da potência serve para qualquer expoente. Escreva tudo como potência: raiz quadrada é expoente $\frac{1}{2}$, e “1 dividido por” é expoente negativo.
>
> $$
> f(x) = x^{\frac{1}{2}} + x^{-2}
> $$
>
> Primeiro termo: o $\frac{1}{2}$ desce, e o expoente perde 1, $\frac{1}{2} - 1 = -\frac{1}{2}$.
>
> $$
> \frac{1}{2}x^{-\frac{1}{2}} = \frac{1}{2\sqrt{x}}
> $$
>
> Segundo termo: o $-2$ desce, e $-2 - 1 = -3$.
>
> $$
> -2x^{-3} = -\frac{2}{x^3}
> $$
>
> Junte:
>
> $$
> f'(x) = \frac{1}{2\sqrt{x}} - \frac{2}{x^3}
> $$
>
> Cuidado: o expoente $-2$ vai para $-3$, e não para $-1$. Perder 1 é andar para trás.

**3.** $f(x) = 3\operatorname{sen} x - 2\cos x$

> [!resposta] Ver a resolução
>
> O número que multiplica fica onde está. Derive só o seno e o cosseno.
>
> O seno vira cosseno: $3\sen x$ dá $3\cos x$.
>
> O cosseno vira **menos** seno:
>
> $$
> -2\cos x \;\to\; -2 \cdot (-\sen x) = +2\sen x
> $$
>
> Menos com menos deu mais.
>
> $$
> f'(x) = 3\cos x + 2\sen x
> $$
>
> Confira em $x = 0$: a fórmula dá $3$. E de fato, em $x = 0,01$, a função passou de $-2$ para perto de $-1,9699$: subiu $0,0301$ em $0,01$.

**4.** $f(x) = 4e^x + \ln x$

> [!resposta] Ver a resolução
>
> São dois termos. Derive cada um.
>
> $e^x$ é a função que é igual à própria derivada. O 4 fica: $4e^x$ continua $4e^x$.
>
> O logaritmo natural tem derivada pronta: $\ln x$ vira $\frac{1}{x}$.
>
> $$
> f'(x) = 4e^x + \frac{1}{x}
> $$
>
> Vale para $x > 0$, onde o logaritmo existe.
>
> Confira em $x = 1$: a fórmula dá $4e + 1 \approx 11,87$, e um passo de $0,001$ na função dá quase o mesmo, $11,88$.

**5.** $f(x) = (x + 3)^8$

> [!resposta] Ver a resolução
>
> Abrir essa potência daria nove termos. A regra da cadeia evita isso.
>
> **Casca:** algo elevado a 8. O 8 desce, o expoente vira 7, e o de dentro fica **igual**: $8(x + 3)^7$.
>
> **Miolo:** $x + 3$, com derivada $1$.
>
> Multiplique a casca pela derivada do miolo:
>
> $$
> f'(x) = 8(x + 3)^7 \cdot 1 = 8(x + 3)^7
> $$
>
> O 1 não mudou nada aqui. Se fosse $(5x + 3)^8$, o miolo daria 5, e a resposta seria $40(5x + 3)^7$.

## Médio

**6.** $f(x) = x^2 e^x$

> [!resposta] Ver a resolução
>
> São duas funções multiplicadas: regra do **produto**. Dê nomes: $u = x^2$ e $v = e^x$.
>
> $$
> u' = 2x \qquad v' = e^x
> $$
>
> A regra: derive o primeiro e copie o segundo, mais copie o primeiro e derive o segundo.
>
> $$
> f' = u'v + uv' = 2x \cdot e^x + x^2 \cdot e^x
> $$
>
> O $xe^x$ está nas duas parcelas. Ponha em evidência:
>
> $$
> f'(x) = xe^x(2 + x)
> $$
>
> Confira em $x = 1$: $e \cdot 3 \approx 8,15$. Quem só multiplica as derivadas acharia $2e \approx 5,44$, que está errado.

**7.** $f(x) = \dfrac{2x - 1}{x + 4}$

> [!resposta] Ver a resolução
>
> É uma divisão: regra do **quociente**. De cima, $u = 2x - 1$. De baixo, $v = x + 4$.
>
> $$
> u' = 2 \qquad v' = 1
> $$
>
> A regra, com o **menos** no meio e a ordem certa:
>
> $$
> f' = \frac{u'v - uv'}{v^2}
> $$
>
> $$
> = \frac{2(x + 4) - (2x - 1) \cdot 1}{(x + 4)^2}
> $$
>
> Abra em cima. O menos troca o sinal dos dois termos do parêntese:
>
> $$
> 2x + 8 - 2x + 1 = 9
> $$
>
> O $2x$ cancelou:
>
> $$
> f'(x) = \frac{9}{(x + 4)^2}
> $$
>
> Ela é sempre positiva: a função só sobe, em cada lado de $x = -4$.

**8.** $f(x) = \operatorname{sen}(x^2)$

> [!resposta] Ver a resolução
>
> Há uma função dentro da outra: **cadeia**.
>
> **Casca:** seno de alguma coisa. Vira cosseno da **mesma** coisa: $\cos(x^2)$.
>
> **Miolo:** $x^2$. Derivada: $2x$.
>
> Multiplique:
>
> $$
> f'(x) = \cos(x^2) \cdot 2x = 2x\cos(x^2)
> $$
>
> Dois erros comuns: esquecer o $2x$, ou derivar o miolo no lugar e escrever $\cos(2x)$.
>
> Confira em $x = 1$: $2\cos 1 \approx 1,081$. Um passo de $0,001$ na função dá $1,080$.

**9.** $f(x) = \ln(x^2 + 1)$

> [!resposta] Ver a resolução
>
> Cadeia de novo.
>
> **Casca:** logaritmo. A derivada de $\ln u$ é $\frac{1}{u}$, com o miolo intacto: $\frac{1}{x^2 + 1}$.
>
> **Miolo:** $x^2 + 1$. Derivada: $2x$. O 1 some, porque é constante.
>
> Multiplique:
>
> $$
> f'(x) = \frac{1}{x^2 + 1} \cdot 2x = \frac{2x}{x^2 + 1}
> $$
>
> Um jeito de lembrar: no logaritmo, a derivada do de dentro fica **em cima**, e o de dentro fica **embaixo**.
>
> Confira em $x = 2$: $\frac{4}{5} = 0,8$.

**10.** Ache $y'$ em $x^2 + y^2 = 25$ e a inclinação no ponto $(3, 4)$.

> [!resposta] Ver a resolução
>
> Aqui o $y$ não está isolado, mas depende do $x$. Derive os dois lados em relação a $x$.
>
> $x^2$ vira $2x$. O $y^2$ é uma cadeia, porque $y$ é uma função: a casca dá $2y$, e o miolo dá $y'$. O 25 é constante e vira 0.
>
> $$
> 2x + 2y \cdot y' = 0
> $$
>
> Isole o $y'$. Passe o $2x$ e divida por $2y$:
>
> $$
> y' = -\frac{2x}{2y} = -\frac{x}{y}
> $$
>
> No ponto $(3, 4)$:
>
> $$
> y' = -\frac{3}{4}
> $$
>
> Confira pelo desenho. É um círculo de raio 5. O raio até $(3, 4)$ tem inclinação $\frac{4}{3}$, e a tangente é perpendicular a ele: $\frac{4}{3} \cdot \left(-\frac{3}{4}\right) = -1$. Certo.

## Difícil

**11.** $f(x) = e^{3x}\cos 2x$

> [!resposta] Ver a resolução
>
> Por fora é um **produto**: $u = e^{3x}$ e $v = \cos 2x$. Cada um, sozinho, pede a cadeia.
>
> $e^{3x}$: a casca não muda, e o miolo $3x$ dá 3.
>
> $$
> u' = 3e^{3x}
> $$
>
> $\cos 2x$: a casca vira $-\sen 2x$, e o miolo $2x$ dá 2.
>
> $$
> v' = -2\sen 2x
> $$
>
> Junte com $u'v + uv'$:
>
> $$
> 3e^{3x}\cos 2x + e^{3x} \cdot (-2\sen 2x)
> $$
>
> O $e^{3x}$ está nos dois. Em evidência:
>
> $$
> f'(x) = e^{3x}(3\cos 2x - 2\sen 2x)
> $$
>
> Confira em $x = 0$: dá $1 \cdot (3 - 0) = 3$. Um passo de $0,001$ na função dá $3,0025$.

**12.** $f(x) = \sqrt{1 + \operatorname{sen}^2 x}$

> [!resposta] Ver a resolução
>
> Três camadas, da casca ao miolo: **raiz**, depois **quadrado**, depois **seno**. Derive uma por vez, sem mexer no que está dentro.
>
> **Raiz de algo:** $\sqrt{u}$ vira $\frac{1}{2\sqrt{u}}$.
>
> $$
> \frac{1}{2\sqrt{1 + \sen^2 x}}
> $$
>
> **O de dentro da raiz:** $1 + (\sen x)^2$. O 1 some. O quadrado desce o 2, com o seno intacto: $2\sen x$.
>
> **O miolo:** $\sen x$ vira $\cos x$.
>
> Multiplique as três:
>
> $$
> \frac{1}{2\sqrt{1 + \sen^2 x}} \cdot 2\sen x \cdot \cos x
> $$
>
> O 2 de cima corta com o de baixo:
>
> $$
> f'(x) = \frac{\sen x\cos x}{\sqrt{1 + \sen^2 x}}
> $$
>
> Confira em $x = 0$: dá 0. Faz sentido, porque em 0 o seno ao quadrado tem o seu menor valor, e a curva está plana.

**13.** $f(x) = x^{\operatorname{sen} x}$, com $x > 0$

> [!resposta] Ver a resolução
>
> O $x$ está na base **e** no expoente. A regra da potência pede expoente fixo, e a exponencial pede base fixa. Nenhuma serve direto.
>
> Chame de $y$ e tire o logaritmo dos dois lados. O expoente desce:
>
> $$
> \ln y = \ln\left(x^{\sen x}\right) = \sen x \cdot \ln x
> $$
>
> Agora é um produto. Derive os dois lados. À esquerda, pela cadeia, dá $\frac{y'}{y}$. À direita, regra do produto:
>
> $$
> \frac{y'}{y} = \cos x \cdot \ln x + \sen x \cdot \frac{1}{x}
> $$
>
> Multiplique por $y$, para isolar o $y'$:
>
> $$
> y' = y\left(\cos x\ln x + \frac{\sen x}{x}\right)
> $$
>
> Troque o $y$ pelo que ele é:
>
> $$
> y' = x^{\sen x}\left(\cos x\ln x + \frac{\sen x}{x}\right)
> $$
>
> Confira em $x = 1$: $1 \cdot (0 + \sen 1) \approx 0,841$. Um passo de $0,001$ na função dá $0,841$ também.

**14.** Qual é a 50ª derivada de $f(x) = e^{2x}$? E de $f(x) = \cos x$?

> [!resposta] Ver a resolução
>
> Não derive 50 vezes. Faça algumas e procure o padrão.
>
> **$e^{2x}$.** Cada derivada é a cadeia, e solta um 2:
>
> $$
> f' = 2e^{2x} \qquad f'' = 4e^{2x} \qquad f''' = 8e^{2x}
> $$
>
> Depois de $n$ derivadas, há $2^n$ na frente. Com 50:
>
> $$
> f^{(50)}(x) = 2^{50}e^{2x}
> $$
>
> **$\cos x$.** Derive até voltar ao começo:
>
> $$
> \cos x \to -\sen x \to -\cos x \to \sen x \to \cos x
> $$
>
> Em 4 passos ele volta. Então só importa o resto de 50 por 4:
>
> $$
> 50 = 12 \cdot 4 + 2
> $$
>
> São 12 ciclos inteiros e mais 2 passos. A segunda da lista é **$-\cos x$**.

**15.** $f$ e $g$ são inversas uma da outra, $f(3) = 5$ e $f'(3) = 4$. Ache $h'(5)$ para $h(x) = x \cdot g(x)$.

> [!resposta] Ver a resolução
>
> **O que vale $g(5)$?** $f$ leva o 3 ao 5. A inversa traz de volta: $g(5) = 3$.
>
> **O que vale $g'(5)$?** Como uma desfaz a outra, $g(f(x)) = x$. Derive os dois lados pela cadeia, em $x = 3$:
>
> $$
> g'(f(3)) \cdot f'(3) = 1
> $$
>
> $$
> g'(5) \cdot 4 = 1 \quad \Rightarrow \quad g'(5) = \frac{1}{4}
> $$
>
> **Agora $h$.** É um produto, $x \cdot g(x)$. A derivada de $x$ é 1:
>
> $$
> h'(x) = 1 \cdot g(x) + x \cdot g'(x)
> $$
>
> Em $x = 5$:
>
> $$
> h'(5) = 3 + 5 \cdot \frac{1}{4} = 3 + 1,25 = 4,25
> $$
>
> Confira com um exemplo que cumpre tudo: $f(x) = 4x - 7$ tem $f(3) = 5$ e inclinação 4. A inversa é $g(x) = \frac{x + 7}{4}$, e $h(x) = \frac{x^2 + 7x}{4}$. Então $h'(5) = \frac{10 + 7}{4} = 4,25$.

## Muito difícil

**16.** Derive $f(x) = \ln\left(x + \sqrt{x^2 + 1}\right)$ e simplifique.

> [!resposta] Ver a resolução
>
> **Casca:** logaritmo. A resposta é a derivada do miolo dividida pelo miolo.
>
> **Miolo:** $x + \sqrt{x^2 + 1}$. O $x$ dá 1. A raiz é outra cadeia:
>
> $$
> \frac{1}{2\sqrt{x^2 + 1}} \cdot 2x = \frac{x}{\sqrt{x^2 + 1}}
> $$
>
> A derivada do miolo é a soma. Ponha com o mesmo denominador:
>
> $$
> 1 + \frac{x}{\sqrt{x^2 + 1}} = \frac{\sqrt{x^2 + 1} + x}{\sqrt{x^2 + 1}}
> $$
>
> O de cima é igual ao miolo! Agora divida pelo miolo:
>
> $$
> \frac{\sqrt{x^2 + 1} + x}{\sqrt{x^2 + 1}} \cdot \frac{1}{x + \sqrt{x^2 + 1}}
> $$
>
> Corte o que se repete:
>
> $$
> f'(x) = \frac{1}{\sqrt{x^2 + 1}}
> $$
>
> Confira em $x = 0$: dá $1$. Um passo de $0,01$ na função: $\ln(0,01 + 1,00005) \approx 0,01$, e $\frac{0,01}{0,01} = 1$.

**17.** Derive $f(x) = x^{x^x}$ em $x = 1$.

> [!resposta] Ver a resolução
>
> Chame $y = x^{x^x}$. O expoente é $x^x$. Tire o logaritmo, e ele desce:
>
> $$
> \ln y = x^x \cdot \ln x
> $$
>
> Derive os dois lados. À direita é um produto:
>
> $$
> \frac{y'}{y} = (x^x)' \cdot \ln x + x^x \cdot \frac{1}{x}
> $$
>
> Parece que falta derivar $x^x$. Antes, troque $x$ por 1 e veja o que sobra. $\ln 1 = 0$, e isso apaga a primeira parcela inteira, seja qual for $(x^x)'$, que ali vale 1.
>
> $$
> \frac{y'}{y} = 0 + 1^1 \cdot \frac{1}{1} = 1
> $$
>
> E $y = 1^{1^1} = 1$. Então:
>
> $$
> y' = 1 \cdot 1 = 1
> $$
>
> A derivada em $x = 1$ é **1**.
>
> Confira com um passo pequeno: $1,001^{1,001^{1,001}} \approx 1,001$. Subiu $0,001$ em $0,001$.

**18.** Ache a inclinação de $x^3 + y^3 = 6xy$ em $(3, 3)$ e o ponto (fora da origem) com tangente horizontal.

> [!resposta] Ver a resolução
>
> Derive os dois lados, lembrando que $y$ depende de $x$. $y^3$ vira $3y^2y'$. À direita, $6xy$ é um produto: $6y + 6xy'$.
>
> $$
> 3x^2 + 3y^2y' = 6y + 6xy'
> $$
>
> Divida tudo por 3 e junte os $y'$ de um lado:
>
> $$
> y^2y' - 2xy' = 2y - x^2
> $$
>
> $$
> y' = \frac{2y - x^2}{y^2 - 2x}
> $$
>
> **Em $(3, 3)$:**
>
> $$
> y' = \frac{6 - 9}{9 - 6} = \frac{-3}{3} = -1
> $$
>
> **Tangente horizontal:** o de cima é zero, $2y - x^2 = 0$, então $y = \frac{x^2}{2}$. O ponto também está na curva. Troque:
>
> $$
> x^3 + \frac{x^6}{8} = 6x \cdot \frac{x^2}{2} = 3x^3
> $$
>
> Fora da origem, divida por $x^3$:
>
> $$
> 1 + \frac{x^3}{8} = 3 \quad \Rightarrow \quad x^3 = 16
> $$
>
> $x = \sqrt[3]{16} \approx 2,52$ e $y = \frac{x^2}{2} \approx 3,17$.
>
> Confira na curva: $16 + 32 = 48$, e $6 \cdot 2,52 \cdot 3,175 \approx 48$.

**19.** Ache a derivada de ordem $n$ de $f(x) = \dfrac{1}{1 - x}$.

> [!resposta] Ver a resolução
>
> Escreva como potência: $f(x) = (1 - x)^{-1}$. O miolo $1 - x$ tem derivada $-1$.
>
> **Primeira:** o $-1$ desce, o expoente vira $-2$, e multiplica pelo $-1$ do miolo.
>
> $$
> f' = (-1)(1 - x)^{-2} \cdot (-1) = (1 - x)^{-2}
> $$
>
> **Segunda:** $(-2) \cdot (-1) = 2$.
>
> $$
> f'' = 2(1 - x)^{-3}
> $$
>
> **Terceira:** $(-3) \cdot (-1) = 3$, e $2 \cdot 3 = 6$.
>
> $$
> f''' = 6(1 - x)^{-4}
> $$
>
> Os números $1, 2, 6$ são $1!$, $2!$ e $3!$. O expoente é sempre um a mais que a ordem:
>
> $$
> f^{(n)}(x) = \frac{n!}{(1 - x)^{n + 1}}
> $$
>
> **O padrão se mantém?** Derive a fórmula mais uma vez. Desce $-(n + 1)$, e o miolo dá $-1$: fica $n!\,(n + 1) = (n + 1)!$, com expoente $n + 2$. É a mesma fórmula para $n + 1$. Vale para todos, por indução.
>
> Confira: $f''(0) = 2! = 2$.

**20.** $f(x) = (x - 1)(x - 2)(x - 3) \cdots (x - 10)$. Quanto vale $f'(1)$?

> [!resposta] Ver a resolução
>
> Derivar um produto de dez fatores dá dez parcelas. Em cada uma, um fator é derivado (e vira 1), e os outros nove são copiados.
>
> Veja com três fatores, $(x - 1)(x - 2)(x - 3)$:
>
> $$
> (x - 2)(x - 3) + (x - 1)(x - 3) + (x - 1)(x - 2)
> $$
>
> Troque $x$ por 1. Toda parcela que ainda tem $(x - 1)$ vale zero. Sobra só a primeira, a que derivou justamente ele.
>
> Com dez fatores é igual. Sobra:
>
> $$
> f'(1) = (1 - 2)(1 - 3)(1 - 4) \cdots (1 - 10)
> $$
>
> $$
> = (-1)(-2)(-3) \cdots (-9)
> $$
>
> São **nove** números negativos. Nove sinais de menos dão menos:
>
> $$
> f'(1) = -(1 \cdot 2 \cdot 3 \cdots 9) = -9! = -362.880
> $$
>
> Confira no caso de três: $(1 - 2)(1 - 3) = 2$. Abrindo, $x^3 - 6x^2 + 11x - 6$ tem derivada $3x^2 - 12x + 11$, que em 1 dá $2$.

## Errou algum? Volte aqui

- **1:** [Propriedades das derivadas: soma, diferença e constante](/conceitos/propriedades-das-derivadas)
- **2:** [Regra da potência](/conceitos/regra-da-potencia)
- **3:** [Derivadas do seno, do cosseno e da tangente](/conceitos/derivadas-trigonometricas)
- **4 e 9:** [Derivada da exponencial e do logaritmo](/conceitos/derivada-da-exponencial-e-do-logaritmo)
- **6, 11 e 20:** [Regra do produto](/conceitos/regra-do-produto)
- **7:** [Regra do quociente](/conceitos/regra-do-quociente)
- **5, 8, 12 e 16:** [Regra da cadeia](/conceitos/regra-da-cadeia)
- **10 e 18:** [Derivação implícita](/conceitos/derivacao-implicita)
- **13 e 17:** [Derivação logarítmica](/conceitos/derivacao-logaritmica)
- **14 e 19:** [Derivadas de ordem superior](/conceitos/derivadas-de-ordem-superior)
- **15:** [Derivada da função inversa](/conceitos/derivada-da-funcao-inversa)
