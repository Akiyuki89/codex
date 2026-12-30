> [!definicao]
>
> A **tabela de integrais** é a de derivadas lida ao contrário. Todas levam $+\,C$, omitido aqui para caber.

> [!analogia] O dicionário nos dois sentidos
>
> A tabela de derivadas é um dicionário português–inglês. Esta é a parte inglês–português do **mesmo** livro. Se você sabe que $(\operatorname{sen} x)' = \cos x$, já sabe que $\int \cos x\, dx = \operatorname{sen} x$. Não há nada novo para decorar: há um hábito novo de leitura.

```figura
titulo: Verde é a função; lilás, uma antiderivada
plano: -0.3 6.5 -1.8 2.6
altura: 260
marcas: pi/2 1
passo: ∫ cos x dx = sen x. Onde o cosseno é positivo, o seno sobe.
curva verde: cos(x)
curva lilas: sen(x)
passo: ∫ sen x dx = −cos x. Onde o seno é positivo, −cos x sobe.
curva verde: sen(x)
curva lilas: -cos(x)
passo: ∫ 1/x dx = ln x. Sempre positivo, sempre sobe.
curva verde: 1/x 0.3 6.5
curva lilas: ln(x) 0.15 6.5
```

## Básicas

| Integral | Resultado |
| --- | --- |
| $\int k\, dx$ | $kx$ |
| $\int x^n\, dx$ | $\frac{x^{n+1}}{n+1}$, se $n \neq -1$ |
| $\int \frac{1}{x}\, dx$ | $\ln\lvert x \rvert$ |
| $\int e^x\, dx$ | $e^x$ |
| $\int a^x\, dx$ | $\frac{a^x}{\ln a}$ |
| $\int \ln x\, dx$ | $x\ln x - x$ |

## Trigonométricas

| Integral | Resultado |
| --- | --- |
| $\int \operatorname{sen} x\, dx$ | $-\cos x$ |
| $\int \cos x\, dx$ | $\operatorname{sen} x$ |
| $\int \sec^2 x\, dx$ | $\tg x$ |
| $\int \sec x\tg x\, dx$ | $\sec x$ |
| $\int \tg x\, dx$ | $-\ln\lvert \cos x \rvert$ |
| $\int \operatorname{cotg} x\, dx$ | $\ln\lvert \operatorname{sen} x \rvert$ |
| $\int \sec x\, dx$ | $\ln\lvert \sec x + \tg x \rvert$ |

> [!nao] O sinal do seno
>
> $\int \operatorname{sen} x\, dx = -\cos x$, com **menos**. Confira: a derivada de $-\cos x$ é $+\operatorname{sen} x$. Na derivada, o menos está no cosseno. Na integral, está no seno.

## Que dão arco

| Integral | Resultado |
| --- | --- |
| $\int \frac{1}{1 + x^2}\, dx$ | $\arctg x$ |
| $\int \frac{1}{a^2 + x^2}\, dx$ | $\frac{1}{a}\arctg\frac{x}{a}$ |
| $\int \frac{1}{\sqrt{1 - x^2}}\, dx$ | $\arcsen x$ |
| $\int \frac{1}{\sqrt{a^2 - x^2}}\, dx$ | $\arcsen\frac{x}{a}$ |

## Quando há ax + b dentro

Se o $x$ foi trocado por algo de **primeiro grau**, faça a integral normal e **divida por $a$**:

$$
\int f(ax + b)\, dx = \frac{1}{a}F(ax + b) + C
$$

- $\int e^{3x}\, dx = \frac{1}{3}e^{3x} + C$
- $\int \cos(5x - 1)\, dx = \frac{1}{5}\operatorname{sen}(5x - 1) + C$
- $\int (2x + 7)^4\, dx = \frac{(2x + 7)^5}{10} + C$
- $\int \frac{1}{4x + 1}\, dx = \frac{1}{4}\ln\lvert 4x + 1 \rvert + C$

> [!sim] Por que divide
>
> Derivando, a cadeia **multiplica** por $a$. Para voltar, divida.

> [!atencao] Só com primeiro grau
>
> $\int e^{x^2}\, dx$ **não é** $\frac{e^{x^2}}{2x}$. Dividir por algo que tem $x$ não funciona, porque $2x$ não é constante.

## Arrumar para caber na tabela

| Assim não está na tabela | Assim está |
| --- | --- |
| $\int \frac{x^3 - 2}{x}\, dx$ | $\int \left(x^2 - \frac{2}{x}\right) dx$ |
| $\int x\sqrt{x}\, dx$ | $\int x^{\frac{3}{2}}\, dx$ |
| $\int \tg^2 x\, dx$ | $\int (\sec^2 x - 1)\, dx$ |
| $\int \operatorname{sen}^2 x\, dx$ | $\int \frac{1 - \cos 2x}{2}\, dx$ |

A maior parte do trabalho de integrar é **álgebra** para chegar à tabela. Quando nem isso basta, entram as técnicas.

## Indo mais fundo: o módulo dentro do logaritmo

Por que $\ln\lvert x \rvert$, e não $\ln x$? Porque $\frac{1}{x}$ existe também para negativos, e $\ln x$ não. Para $x < 0$, a derivada de $\ln(-x)$ é $\frac{-1}{-x} = \frac{1}{x}$. Serve também. O módulo junta os dois casos.

Há um detalhe que quase todo livro omite. Como a função tem um **buraco** em 0, os dois lados são independentes, e a constante de um pode ser diferente da do outro:

$$
F(x) = \begin{cases} \ln x + C_1 & \text{se } x > 0 \\ \ln(-x) + C_2 & \text{se } x < 0 \end{cases}
$$

A derivada disso é $\frac{1}{x}$ em todo o domínio, com qualquer $C_1$ e $C_2$. A frase “todas diferem por uma constante” vale em **um intervalo**. Se o domínio tem dois pedaços, há duas constantes.

## Treine

**1.** $\int (2e^x - \operatorname{sen} x)\, dx$

> [!resposta] Ver a resposta
>
> $2e^x + \cos x + C$.

**2.** $\int \frac{1}{25 + x^2}\, dx$

> [!resposta] Ver a resposta
>
> $\frac{1}{5}\arctg\frac{x}{5} + C$.

**3.** $\int \operatorname{sen}(2x)\, dx$

> [!resposta] Ver a resposta
>
> $-\frac{1}{2}\cos(2x) + C$.
