> [!analogia] O velocímetro
>
> A viagem de 200 km em 2 horas teve **média** de 100 km/h. Mas o velocímetro, naquele segundo, marcava 80. A taxa média olha a viagem inteira. A **derivada** é o velocímetro: olha um instante só.

```figura
titulo: A inclinação em cada ponto
plano: -0.4 4.4 -0.8 4.8
altura: 240
controle: a 0 4 1 0.25
leitura: em x = {a}, a derivada é {4-2*a}
curva verde: 4*x-x^2
curva ambar: (4-2*a)*(x-a)+4*a-a^2
ponto lilas: a 4*a-a^2
```

## Fácil

**1.** Uma planta tinha 12 cm na semana 2 e 27 cm na semana 7. Qual foi a taxa média?

> [!resposta] Ver a resolução
>
> Cresceu 15 cm em 5 semanas: **3 cm por semana**.

**2.** $f'(10) = 0$. O que a curva faz em $x = 10$?

> [!resposta] Ver a resolução
>
> Está **plana** naquele ponto: a tangente é horizontal.
>
> Pode ser um topo, um fundo ou só uma pausa.

**3.** $C(x)$ é o custo, em reais, de fazer $x$ bolos. O que quer dizer $C'(50) = 8$?

> [!resposta] Ver a resolução
>
> Quando já se fazem 50 bolos, o próximo custa **cerca de R\$ 8**.
>
> A unidade da derivada é a de cima dividida pela de baixo: reais por bolo.

**4.** Qual é a derivada de $f(x) = -4x + 9$ em qualquer ponto?

> [!resposta] Ver a resolução
>
> É uma reta: a inclinação é sempre a mesma. $f'(x) = -4$.

**5.** Onde $f(x) = \lvert x + 2 \rvert$ não tem derivada?

> [!resposta] Ver a resolução
>
> No bico, em $x = -2$. À esquerda a inclinação é $-1$, e à direita, $1$.

## Médio

**6.** Derive $f(x) = 3x^2$ pela definição.

> [!resposta] Ver a resolução
>
> $$
> \frac{3(x + h)^2 - 3x^2}{h} = \frac{6xh + 3h^2}{h} = 6x + 3h
> $$
>
> Com $h$ indo a zero: $f'(x) = 6x$.

**7.** Ache a tangente a $y = x^2 + 1$ em $x = 2$. Use $y' = 2x$.

> [!resposta] Ver a resolução
>
> Ponto: $(2, 5)$. Inclinação: $4$.
>
> $y - 5 = 4(x - 2)$
>
> $$
> y = 4x - 3
> $$

**8.** Ache a reta normal no mesmo ponto do exercício 7.

> [!resposta] Ver a resolução
>
> Normal é perpendicular: vire a inclinação e troque o sinal. $-\frac{1}{4}$.
>
> $y - 5 = -\frac{1}{4}(x - 2)$, ou $y = -\frac{x}{4} + \frac{11}{2}$.

**9.** $f$ sobe até $x = 1$, fica plana até $x = 3$ e desce depois. Descreva $f'$.

> [!resposta] Ver a resolução
>
> Antes de 1: positiva.
>
> Entre 1 e 3: **zero**.
>
> Depois de 3: negativa.

**10.** Para que valores de $x$ a tangente a $y = x^3 - 3x$ é paralela a $y = 9x$? Use $y' = 3x^2 - 3$.

> [!resposta] Ver a resolução
>
> Paralela: mesma inclinação. $3x^2 - 3 = 9$.
>
> $x^2 = 4$: $x = 2$ ou $x = -2$.

## Difícil

**11.** Derive $f(x) = \dfrac{1}{x}$ pela definição.

> [!resposta] Ver a resolução
>
> $$
> \frac{\frac{1}{x + h} - \frac{1}{x}}{h} = \frac{-h}{h \cdot x(x + h)} = \frac{-1}{x(x + h)}
> $$
>
> Com $h \to 0$: $f'(x) = -\frac{1}{x^2}$. Sempre negativa: a curva só desce.

**12.** Ache $a$ e $b$ para $f$ ser derivável em $x = 1$: $f(x) = \begin{cases} x^2, & x \le 1 \\ ax + b, & x > 1 \end{cases}$

> [!resposta] Ver a resolução
>
> Sem salto: $1 = a + b$.
>
> Sem bico: inclinações iguais, $2 \cdot 1 = a$.
>
> $a = 2$ e $b = -1$. A reta é a própria tangente.

**13.** De que função, e em que ponto, é esta derivada? $\displaystyle\lim_{h \to 0} \frac{(2 + h)^5 - 32}{h}$

> [!resposta] Ver a resolução
>
> O molde é $\frac{f(a + h) - f(a)}{h}$.
>
> $f(x) = x^5$ e $a = 2$, porque $2^5 = 32$.
>
> Vale $5 \cdot 2^4 = 80$.

**14.** Que tangentes de $y = x^2$ passam pelo ponto $(0, -4)$, que está fora da curva?

> [!resposta] Ver a resolução
>
> No ponto $(a, a^2)$, a tangente é $y = 2ax - a^2$.
>
> Passar por $(0, -4)$: $-a^2 = -4$, então $a = 2$ ou $a = -2$.
>
> São **duas**: $y = 4x - 4$ e $y = -4x - 4$.

**15.** $f(x) = \sqrt[3]{x}$ é contínua em 0. É derivável em 0?

> [!resposta] Ver a resolução
>
> $\frac{\sqrt[3]{h} - 0}{h} = \frac{1}{\sqrt[3]{h^2}}$
>
> Com $h \to 0$, isso vai para $+\infty$.
>
> **Não** é derivável: a tangente fica em pé. Contínua não basta.

## Muito difícil

**16.** $f(x) = x\lvert x \rvert$ é derivável em 0? Qual é a derivada?

> [!resposta] Ver a resolução
>
> $\frac{h\lvert h \rvert}{h} = \lvert h \rvert \to 0$: **é** derivável, com $f'(0) = 0$.
>
> Para $x > 0$ é $x^2$, e para $x < 0$, $-x^2$.
>
> Nos dois lados, $f'(x) = 2\lvert x \rvert$.

**17.** Sabendo que $f'(3) = 5$, calcule $\displaystyle\lim_{h \to 0} \frac{f(3 + 2h) - f(3 - h)}{h}$.

> [!resposta] Ver a resolução
>
> Some e tire $f(3)$: $\frac{f(3 + 2h) - f(3)}{h} + \frac{f(3) - f(3 - h)}{h}$.
>
> O primeiro é $2 \cdot f'(3) = 10$. O segundo é $f'(3) = 5$.
>
> Total: **15**.

**18.** Ache a reta tangente às duas parábolas $y = x^2$ e $y = (x - 2)^2 + 4$ ao mesmo tempo.

> [!resposta] Ver a resolução
>
> Tangente à primeira em $a$: $y = 2ax - a^2$. À segunda, em $b$: $y = 2(b - 2)x - b^2 + 8$.
>
> Inclinações iguais: $a = b - 2$. Alturas iguais: $a^2 = b^2 - 8$.
>
> $(b - 2)^2 = b^2 - 8$: $b = 3$ e $a = 1$.
>
> $y = 2x - 1$

**19.** Mostre que a derivada de uma função par é ímpar.

> [!resposta] Ver a resolução
>
> $f'(-x) = \lim \frac{f(-x + h) - f(-x)}{h} = \lim \frac{f(x - h) - f(x)}{h}$, porque $f$ é par.
>
> Troque $k = -h$: $-\lim \frac{f(x + k) - f(x)}{k} = -f'(x)$.
>
> No desenho: se à direita sobe, à esquerda desce igual.

**20.** $f(x) = x^2\operatorname{sen}\frac{1}{x}$, com $f(0) = 0$. É derivável em 0? A derivada é contínua ali?

> [!resposta] Ver a resolução
>
> $\frac{h^2\operatorname{sen}(1/h)}{h} = h\operatorname{sen}\frac{1}{h} \to 0$: **sim**, $f'(0) = 0$.
>
> Fora do zero: $f'(x) = 2x\operatorname{sen}\frac{1}{x} - \cos\frac{1}{x}$. O cosseno não para de balançar.
>
> A derivada existe em todo lugar, mas **não é contínua** em 0.

## Errou algum? Volte aqui

- **1 e 3:** [Taxa de variação média e instantânea](/conceitos/taxa-de-variacao)
- **2 e 4:** [O que é a derivada](/conceitos/o-que-e-a-derivada)
- **6, 11, 13 e 17:** [Calcular a derivada pela definição](/conceitos/derivada-pela-definicao)
- **7, 8, 10, 14 e 18:** [Reta tangente e reta normal](/conceitos/reta-tangente-e-reta-normal)
- **5, 12, 15, 16 e 20:** [Quando a derivada não existe](/conceitos/quando-a-derivada-nao-existe)
- **9 e 19:** [Do gráfico da função ao gráfico da derivada](/conceitos/grafico-da-derivada)
