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

### 1. Tire o ln

$\ln y = \ln x^x = x\ln x$

### 2. Derive os dois lados

$\frac{y'}{y} = \ln x + 1$

### 3. Isole

$y' = y(\ln x + 1)$

### 4. Volte

$y' = x^x(\ln x + 1)$

O $\frac{y'}{y}$ é a derivada [implícita](/conceitos/derivacao-implicita) de $\ln y$.

## O caso confortável: muita coisa multiplicada

**Derive $y = \frac{x^3 \sqrt{x + 1}}{(2x + 5)^4}$.** Por produto, quociente e cadeia, seria uma página. Com logaritmo:

$$
\ln y = 3\ln x + \frac{1}{2}\ln(x + 1) - 4\ln(2x + 5)
$$

$$
\frac{y'}{y} = \frac{3}{x} + \frac{1}{2(x + 1)} - \frac{8}{2x + 5}
$$

Multiplique por $y$, e está pronto. Não precisa juntar tudo.

## Qual regra para qual potência

| Tipo | Exemplo | Regra |
| --- | --- | --- |
| variável elevada a número | $x^5$ | potência |
| número elevado a variável | $5^x$ | exponencial |
| número elevado a número | $5^2$ | derivada zero |
| variável elevada a variável | $x^{\operatorname{sen} x}$ | logarítmica |

## Outro exemplo

**$y = x^{\operatorname{sen} x}$.** $\ln y = \operatorname{sen} x \cdot \ln x$. Pelo produto:

$$
y' = x^{\operatorname{sen} x}\left(\cos x \ln x + \frac{\operatorname{sen} x}{x}\right)
$$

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

Ela também mede a **sensibilidade** de uma fórmula. Com $V = \frac{4}{3}\pi r^3$, $\ln V = \text{constante} + 3\ln r$. Logo, um erro de 1% no raio vira cerca de **3%** no volume. O expoente é o amplificador do erro.

## Treine

**1.** Derive $y = x^{2x}$.

> [!resposta] Ver a resposta
>
> $\ln y = 2x\ln x$, então $y' = x^{2x}(2\ln x + 2)$.

**2.** Derive $y = (x + 1)(x + 2)(x + 3)$ com logaritmo.

> [!resposta] Ver a resposta
>
> $y' = y\left(\frac{1}{x + 1} + \frac{1}{x + 2} + \frac{1}{x + 3}\right)$.

**3.** O lado de um quadrado é medido com erro de 2%. Qual é o erro aproximado na área?

> [!resposta] Ver a resposta
>
> O expoente é 2: cerca de **4%**.
