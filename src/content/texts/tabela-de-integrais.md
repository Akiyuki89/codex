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

Toda linha da tabela se prova **derivando o resultado**. Veja as que não saem de olho:

```conta
$\int a^x\, dx$
(a^x)' = a^x \ln a | a derivada de uma exponencial leva o $\ln$ da base
\left(\frac{a^x}{\ln a}\right)' = \frac{a^x \ln a}{\ln a} = a^x | divida por $\ln a$, que é um número, e ele cancela
\int 2^x\, dx = \frac{2^x}{\ln 2} + C | com $a = 2$
```

```conta
$\int \ln x\, dx$
(x\ln x - x)' | derive o resultado da tabela
= 1 \cdot \ln x + x \cdot \frac{1}{x} - 1 | regra do produto em $x\ln x$; a derivada de $x$ é 1
= \ln x + 1 - 1 = \ln x | $x \cdot \frac{1}{x} = 1$, e os uns se cancelam
```

O caminho de ida, que descobre $x\ln x - x$ sem adivinhar, é a [integração por partes](/conceitos/integracao-por-partes).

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

As três que parecem tiradas da cartola:

```conta
$\int \operatorname{tg} x\, dx$
\big(\ln u\big)' = \frac{u'}{u} | a derivada do logaritmo de alguma coisa
\big(-\ln(\cos x)\big)' = -\frac{-\sen x}{\cos x} | aqui $u = \cos x$ e $u' = -\operatorname{sen} x$
= \frac{\sen x}{\cos x} = \tg x | menos com menos dá mais; seno sobre cosseno é a tangente
```

```conta
$\int \operatorname{cotg} x\, dx$
\big(\ln(\sen x)\big)' = \frac{\cos x}{\sen x} | agora $u = \operatorname{sen} x$ e $u' = \cos x$
= \operatorname{cotg} x | cosseno sobre seno é a cotangente
```

```conta
$\int \sec x\, dx$
u = \sec x + \tg x | o que está dentro do logaritmo
u' = \sec x\tg x + \sec^2 x | derive cada parcela
u' = \sec x\,(\tg x + \sec x) = \sec x \cdot u | $\sec x$ em evidência: o próprio $u$ reaparece
(\ln u)' = \frac{u'}{u} = \sec x | o $u$ cancela
```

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

```conta
De onde vem o $\frac{1}{a}\operatorname{arctg}\frac{x}{a}$
\left(\arctg\frac{x}{a}\right)' = \frac{1}{1 + \left(\frac{x}{a}\right)^2} \cdot \frac{1}{a} | regra da cadeia: a derivada de $\frac{x}{a}$ é $\frac{1}{a}$
1 + \frac{x^2}{a^2} = \frac{a^2 + x^2}{a^2} | junte em uma fração só
= \frac{a^2}{a^2 + x^2} \cdot \frac{1}{a} = \frac{a}{a^2 + x^2} | dividir por uma fração é multiplicar pela invertida; um $a$ cancela
\left(\frac{1}{a}\arctg\frac{x}{a}\right)' = \frac{1}{a^2 + x^2} | o $\frac{1}{a}$ da frente cancela o $a$ que sobrou
```

```conta
Com números: $\int_0^3 \frac{1}{9 + x^2}\, dx$
9 = 3^2 \Rightarrow a = 3 | reconheça o $a$
\left[\frac{1}{3}\arctg\frac{x}{3}\right]_0^3 | use a linha da tabela
= \frac{1}{3}\arctg 1 - \frac{1}{3}\arctg 0 | ponha as pontas
= \frac{1}{3} \cdot \frac{\pi}{4} = \frac{\pi}{12} \approx 0,262 | o ângulo de tangente 1 é $\frac{\pi}{4}$
```

## Quando há ax + b dentro

Se o $x$ foi trocado por algo de **primeiro grau**, faça a integral normal e **divida por $a$**:

$$
\int f(ax + b)\, dx = \frac{1}{a}F(ax + b) + C
$$

- $\int e^{3x}\, dx = \frac{1}{3}e^{3x} + C$
- $\int \cos(5x - 1)\, dx = \frac{1}{5}\operatorname{sen}(5x - 1) + C$
- $\int (2x + 7)^4\, dx = \frac{(2x + 7)^5}{10} + C$
- $\int \frac{1}{4x + 1}\, dx = \frac{1}{4}\ln\lvert 4x + 1 \rvert + C$

```conta
De onde vem a divisão por $a$
\big(F(ax + b)\big)' = F'(ax + b) \cdot a | regra da cadeia: a derivada de $ax + b$ é $a$
\big(F(ax + b)\big)' = a \cdot f(ax + b) | $F$ é a antiderivada de $f$, então $F' = f$
\left(\frac{1}{a}F(ax + b)\right)' = f(ax + b) | divida por $a$ para cancelar o que sobrou
```

```conta
Com números: $\int (2x + 7)^4\, dx$
F(u) = \frac{u^5}{5} | a integral normal de $u^4$
a = 2 | o número que multiplica o $x$
\frac{1}{2} \cdot \frac{(2x + 7)^5}{5} = \frac{(2x + 7)^5}{10} | divida por 2
\left(\frac{(2x + 7)^5}{10}\right)' = \frac{5(2x + 7)^4 \cdot 2}{10} = (2x + 7)^4 | prova real: $5 \cdot 2 = 10$ cancela o de baixo
```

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

Terminando as quatro:

```conta
$\int \frac{x^3 - 2}{x}\, dx$
\frac{x^3}{x} - \frac{2}{x} = x^2 - \frac{2}{x} | divida cada parcela de cima por $x$
\int \left(x^2 - \frac{2}{x}\right) dx = \frac{x^3}{3} - 2\ln\lvert x \rvert + C | agora as duas estão na tabela
```

```conta
$\int x\sqrt{x}\, dx$
x^1 \cdot x^{\frac{1}{2}} = x^{\frac{3}{2}} | na multiplicação, some os expoentes
\frac{x^{\frac{5}{2}}}{\frac{5}{2}} = \frac{2}{5}x^{\frac{5}{2}} + C | some 1 ao expoente e divida por ele
```

```conta
$\int \operatorname{tg}^2 x\, dx$
1 + \tg^2 x = \sec^2 x | a identidade fundamental dividida por $\cos^2 x$
\tg^2 x = \sec^2 x - 1 | isole a tangente
\int (\sec^2 x - 1)\, dx = \tg x - x + C | quem tem derivada $\sec^2 x$ é a tangente
```

```conta
$\int \operatorname{sen}^2 x\, dx$
\cos 2x = 1 - 2\sen^2 x | o cosseno do arco duplo
\sen^2 x = \frac{1 - \cos 2x}{2} | isole o seno ao quadrado
\int \left(\frac{1}{2} - \frac{\cos 2x}{2}\right) dx = \frac{x}{2} - \frac{\sen 2x}{4} + C | o 2 de dentro do cosseno divide mais uma vez
```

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
> $\int 2e^x\, dx = 2e^x$, porque a exponencial não muda.
>
> $\int \operatorname{sen} x\, dx = -\cos x$, e há um menos na frente: $-(-\cos x) = +\cos x$.
>
> $$
> 2e^x + \cos x + C
> $$
>
> Derivando de volta: $2e^x - \operatorname{sen} x$.

**2.** $\int \frac{1}{25 + x^2}\, dx$

> [!resposta] Ver a resposta
>
> $25 = 5^2$, então $a = 5$ na linha $\int \frac{1}{a^2 + x^2}\, dx = \frac{1}{a}\arctg\frac{x}{a}$.
>
> $$
> \frac{1}{5}\arctg\frac{x}{5} + C
> $$

**3.** $\int \operatorname{sen}(2x)\, dx$

> [!resposta] Ver a resposta
>
> A integral do seno é $-\cos$. Dentro há $2x$, de primeiro grau com $a = 2$: divida por 2.
>
> $$
> -\frac{1}{2}\cos(2x) + C
> $$
>
> Derivando: $-\frac{1}{2} \cdot \big(-\operatorname{sen}(2x)\big) \cdot 2 = \operatorname{sen}(2x)$.
