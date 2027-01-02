> [!definicao]
>
> Na **derivação logarítmica**, você aplica $\ln$ dos dois lados, usa as propriedades para transformar multiplicação em soma e expoente em fator, e **só então** deriva.

> [!analogia] Desmontar antes de mudar
>
> Para passar um armário pela porta, você o **desmonta**, leva as peças e monta de novo do outro lado. O logaritmo é a chave de fenda: ele separa produtos, divisões e potências em peças soltas. Derive as peças e monte de volta.

```figura
titulo: y = xˣ desce um pouco e depois dispara
plano: -0.2 2.4 -0.5 5
altura: 260
curva verde: x^x 0.001 2.4
ponto ambar: 1/e e^(-1/e) | mínimo em 1/e @ 0.75 0.25
ponto lilas: 1 1
ponto lilas: 2 4 | (2, 4) @ 1.6 4.2
```

## O caso obrigatório: x na base e no expoente

**Derive $y = x^x$.** Nenhuma regra direta serve. A da potência exige expoente fixo. A da exponencial, base fixa.

```conta
Quatro passos para $x^x$
\ln y = \ln x^x = x\ln x | logaritmo dos dois lados: o expoente desce
\frac{y'}{y} = (x\ln x)' | à esquerda, a derivada implícita de $\ln y$
\frac{y'}{y} = 1 \cdot \ln x + x \cdot \frac{1}{x} = \ln x + 1 | à direita, regra do produto
y' = y(\ln x + 1) | multiplique por $y$
y' = x^x(\ln x + 1) | troque $y$ pelo que ele é
x = 2: \; 4(0,693 + 1) \approx 6,77 | usando em $x = 2$
```

O $\frac{y'}{y}$ vem da [derivação implícita](/conceitos/derivacao-implicita): $\ln y$ tem $y$ dentro, e a cadeia traz o $y'$.

## O caso confortável: muita coisa multiplicada

**Derive $y = \frac{x^3 \sqrt{x + 1}}{(2x + 5)^4}$.** Por produto, quociente e cadeia, seria uma página. Com logaritmo:

```conta
Desmontar, derivar as peças, montar
\ln y = \ln x^3 + \ln(x + 1)^{\frac{1}{2}} - \ln(2x + 5)^4 | produto vira soma; divisão vira diferença
= 3\ln x + \frac{1}{2}\ln(x + 1) - 4\ln(2x + 5) | os expoentes descem
\frac{y'}{y} = \frac{3}{x} + \frac{1}{2(x + 1)} - 4 \cdot \frac{2}{2x + 5} | derive cada peça; na última, o de dentro tem derivada 2
y' = \frac{x^3\sqrt{x + 1}}{(2x + 5)^4}\left(\frac{3}{x} + \frac{1}{2(x + 1)} - \frac{8}{2x + 5}\right) | multiplique por $y$
```

Multiplique por $y$, e está pronto. Não precisa juntar tudo.

## Qual regra para qual potência

| Tipo | Exemplo | Regra |
| --- | --- | --- |
| variável elevada a número | $x^5$ | potência |
| número elevado a variável | $5^x$ | exponencial |
| número elevado a número | $5^2$ | derivada zero |
| variável elevada a variável | $x^{\operatorname{sen} x}$ | logarítmica |

## Outro exemplo

```conta
Derivar $y = x^{\operatorname{sen} x}$
\ln y = \sen x \cdot \ln x | o expoente desce
\frac{y'}{y} = \cos x \cdot \ln x + \sen x \cdot \frac{1}{x} | produto, à direita
y' = x^{\sen x}\left(\cos x\ln x + \frac{\sen x}{x}\right) | multiplique por $y$
```

> [!nao] Esquecer de multiplicar por y no fim
>
> $\ln x + 1$ é $\frac{y'}{y}$, ainda não é $y'$.

> [!nao] Logaritmo de soma não abre
>
> $y = x^2 + x^x$ não pode ser atacada com $\ln$ no total, porque $\ln(a + b)$ não se separa. Derive cada parcela sozinha, e use a logarítmica **só** na segunda.

> [!atencao] O logaritmo quer positivos
>
> Em rigor, use $\ln \lvert y \rvert$. A derivada dá o mesmo, então o resultado final vale também onde $y$ é negativo.

## Indo mais fundo: a taxa percentual

O número que aparece à esquerda tem vida própria:

$$
\frac{y'}{y} = \text{crescimento proporcional}
$$

Uma cidade de 1 milhão que ganha 10 mil pessoas por ano e outra de 100 mil que ganha as mesmas 10 mil têm o mesmo $y'$. Mas uma cresce **1%**, e a outra, **10%**. A derivada logarítmica enxerga a diferença.

Ela também mede a **sensibilidade** de uma fórmula. Com $V = \frac{4}{3}\pi r^3$, $\ln V = \text{constante} + 3\ln r$. Derivando em relação a $r$: $\frac{V'}{V} = \frac{3}{r}$. Logo, um erro de 1% no raio vira cerca de **3%** no volume. De fato, $1,01^3 = 1,0303$. O expoente é o amplificador do erro.

## Treine

**1.** Derive $y = x^{2x}$.

> [!resposta] Ver a resposta
>
> $\ln y = 2x\ln x$. Derive: $\frac{y'}{y} = 2 \cdot \ln x + 2x \cdot \frac{1}{x} = 2\ln x + 2$.
>
> Multiplique por $y$: **$y' = x^{2x}(2\ln x + 2)$**.

**2.** Derive $y = (x + 1)(x + 2)(x + 3)$ com logaritmo.

> [!resposta] Ver a resposta
>
> $\ln y = \ln(x + 1) + \ln(x + 2) + \ln(x + 3)$. Cada peça tem derivada 1 dividido por ela.
>
> $$
> y' = y\left(\frac{1}{x + 1} + \frac{1}{x + 2} + \frac{1}{x + 3}\right)
> $$
>
> Confira em $x = 0$: $6\left(1 + \frac{1}{2} + \frac{1}{3}\right) = 6 + 3 + 2 = 11$.

**3.** O lado de um quadrado é medido com erro de 2%. Qual é o erro aproximado na área?

> [!resposta] Ver a resposta
>
> $A = \ell^2$, então $\ln A = 2\ln \ell$: o erro é multiplicado pelo expoente, 2.
>
> $2 \cdot 2\%$ = cerca de **4%**. De fato, $1,02^2 = 1,0404$.
