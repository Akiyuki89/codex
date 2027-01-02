> [!definicao]
>
> O **limite no infinito** diz para onde $f(x)$ vai quando $x$ **cresce sem parar**. Se vai para um número $L$, a reta $y = L$ é uma **assíntota horizontal**: a curva fica cada vez mais colada nela.

$$
\lim_{x \to \infty} f(x) = L
$$

> [!analogia] O café na mesa
>
> O café começa a 80 °C e esfria. Depressa no começo, devagar depois. Em uma hora, está quase na temperatura da sala, 25 °C. Em um dia, também. Ele se aproxima de 25 e **não passa** disso. Perguntar “e no longo prazo?” é perguntar o limite no infinito.

```figura
titulo: O café se aproxima da temperatura da sala
plano: 0 90 0 90
altura: 260
marcas: 15 20
curva verde: 25+55*exp(-0.06*x)
tracejado lilas: 0 25 90 25
texto lilas: 68 16 | sala: 25 °C
ponto ambar: 0 80
```

## A regra de ouro

$$
\lim_{x \to \infty} \frac{1}{x} = 0 \qquad\qquad \lim_{x \to \infty} \frac{k}{x^n} = 0
$$

Uma pizza dividida entre cada vez mais gente: a fatia vai para **nada**: $\frac{1}{10} = 0,1$; $\frac{1}{1.000} = 0,001$; $\frac{1}{1.000.000} = 0,000001$. Quase todo limite no infinito se resolve fazendo aparecer pedaços assim.

## Polinômios: o mais forte manda

**$\lim_{x \to \infty} (2x^3 - 50x^2 - 9)$.** Ponha o termo de maior grau em evidência:

```conta
Pôr o mais forte em evidência
2x^3 - 50x^2 - 9 = 2x^3\left(1 - \frac{50x^2}{2x^3} - \frac{9}{2x^3}\right) | divida cada parcela por $2x^3$
= 2x^3\left(1 - \frac{25}{x} - \frac{9}{2x^3}\right) | $\frac{50}{2} = 25$ e $\frac{x^2}{x^3} = \frac{1}{x}$
\left(1 - \frac{25}{x} - \frac{9}{2x^3}\right) \to 1 | as frações somem
\to \infty \cdot 1 = \infty | sobra o comportamento de $2x^3$
```

Em $x = 10$ o $-50x^2$ ainda ganha: $2.000 - 5.000 - 9 = -3.009$. Em $x = 1.000$: $2$ bilhões contra $50$ milhões.

Os outros viram migalhas. Para saber o destino de um polinômio, olhe **só** para o termo de maior grau.

E para $x \to -\infty$, veja o expoente. Par fica positivo; ímpar fica negativo: $\lim_{x \to -\infty} 2x^3 = -\infty$.

## Frações: compare os graus

**$\lim_{x \to \infty} \frac{6x^2 - x + 4}{2x^2 + 7}$.** Dá $\frac{\infty}{\infty}$. Divida **tudo** pela maior potência de baixo, $x^2$.

```conta
Dividir as cinco parcelas
\frac{\frac{6x^2}{x^2} - \frac{x}{x^2} + \frac{4}{x^2}}{\frac{2x^2}{x^2} + \frac{7}{x^2}} | dividir em cima e embaixo pelo mesmo não muda a fração
= \frac{6 - \frac{1}{x} + \frac{4}{x^2}}{2 + \frac{7}{x^2}} | corte as potências
\to \frac{6 - 0 + 0}{2 + 0} = 3 | tudo o que tem $x$ embaixo vai a zero
\frac{6.000.000 - 1.000 + 4}{2.000.000 + 7} = 2,9995 | confira em $x = 1.000$
```

Isso dá um atalho:

| Graus | Limite | Exemplo |
| --- | --- | --- |
| maior embaixo | $0$ | $\frac{5x}{x^2 + 1} \to 0$ |
| iguais | divisão dos líderes | $\frac{6x^2 - x}{2x^2 + 7} \to 3$ |
| maior em cima | $\pm\infty$ | $\frac{x^3}{x + 1} \to \infty$ |

```conta
Os outros dois casos, com a conta
\frac{5x}{x^2 + 1} = \frac{\frac{5}{x}}{1 + \frac{1}{x^2}} \to \frac{0}{1} = 0 | maior embaixo: divida por $x^2$, e em cima só sobra migalha
\frac{x^3}{x + 1} = \frac{x^2}{1 + \frac{1}{x}} \to \frac{\infty}{1} = \infty | maior em cima: divida por $x$, e ainda sobra $x^2$
```

```figura
titulo: Os três casos
plano: 0 12 -1 7
altura: 260
passo: Grau maior embaixo: a curva cai para o zero.
curva verde: 5*x/(x^2+1)
passo: Graus iguais: ela encosta na divisão dos líderes, 3.
curva verde: (6*x^2-x+4)/(2*x^2+7)
tracejado lilas: 0 3 12 3
passo: Grau maior em cima: dispara.
curva erro: x^3/(8*x+8)
```

## Com raízes, cuidado com o sinal

$\sqrt{x^2}$ é $\lvert x \rvert$, e não $x$. Para $x \to -\infty$, $\sqrt{x^2} = -x$. Por isso a mesma função pode ter **duas** assíntotas horizontais:

```conta
Os dois lados de $\frac{3x}{\sqrt{x^2 + 1}}$
\sqrt{x^2 + 1} = \sqrt{x^2\left(1 + \frac{1}{x^2}\right)} = \lvert x \rvert\sqrt{1 + \frac{1}{x^2}} | ponha $x^2$ em evidência e tire da raiz
x \to \infty: \; \frac{3x}{x\sqrt{1 + \frac{1}{x^2}}} \to \frac{3}{1} = 3 | à direita, $\lvert x \rvert = x$: cancela
x \to -\infty: \; \frac{3x}{-x\sqrt{1 + \frac{1}{x^2}}} \to \frac{3}{-1} = -3 | à esquerda, $\lvert x \rvert = -x$: sobra o menos
```

## A corrida dos gigantes

Quando dois crescem juntos, vence sempre o mais rápido, nesta ordem:

$$
\ln x \;\ll\; x \;\ll\; x^2 \;\ll\; x^{100} \;\ll\; e^x
$$

Então $\frac{x^{100}}{e^x} \to 0$ e $\frac{\ln x}{x} \to 0$. Veja [qual função vence](/conceitos/crescimento-qual-funcao-vence).

> [!nao] “A curva nunca cruza a assíntota”
>
> A **vertical**, nunca: a função nem existe ali. A **horizontal**, pode. $\frac{\operatorname{sen} x}{x}$ cruza o eixo infinitas vezes enquanto vai para 0. A assíntota horizontal fala só do **longo prazo**.

> [!nao] Nem toda função se decide
>
> $\lim_{x \to \infty} \operatorname{sen} x$ não existe. Ela sobe e desce para sempre, sem se aproximar de nada.

## Indo mais fundo: a assíntota inclinada

Quando o grau de cima é **um** a mais, a curva se cola em uma reta inclinada. Faça a [divisão](/conceitos/divisao-de-polinomios):

```conta
Dividir
x^2 + 1 = x(x - 1) + x + 1 | $x$ vezes $(x - 1)$ dá $x^2 - x$: falta devolver o $x$
x + 1 = 1 \cdot (x - 1) + 2 | continue dividindo o que sobrou
\frac{x^2 + 1}{x - 1} = x + 1 + \frac{2}{x - 1} | quociente mais resto sobre o divisor
\frac{2}{x - 1} \to 0 | o resto some: sobra a reta $y = x + 1$
```

Em $x = 101$: a curva vale $\frac{10.202}{100} = 102,02$, e a reta, $102$.

```figura
titulo: A curva se cola na reta y = x + 1
plano: -8 10 -10 14
altura: 280
curva verde: (x^2+1)/(x-1) -8 0.85
curva verde: (x^2+1)/(x-1) 1.15 10
tracejado lilas: -8 -7 10 11
tracejado ambar: 1 -10 1 14
```

O pedaço $\frac{2}{x - 1}$ é a distância entre a curva e a reta. Ele some no infinito, e sobra a reta. É a **assíntota oblíqua**.

## Treine

**1.** $\lim_{x \to \infty} \frac{7x + 1}{2x - 5}$

> [!resposta] Ver a resposta
>
> Graus iguais. Divida tudo por $x$:
>
> $$
> \frac{7 + \frac{1}{x}}{2 - \frac{5}{x}} \to \frac{7}{2}
> $$

**2.** O custo médio de fabricar $x$ camisetas é $\frac{900 + 12x}{x}$ reais. Para onde vai em grande escala?

> [!resposta] Ver a resposta
>
> Separe a fração: $\frac{900}{x} + \frac{12x}{x} = \frac{900}{x} + 12$.
>
> Com $x \to \infty$, $\frac{900}{x} \to 0$: o custo vai para **12 reais**.
>
> Com 100 camisetas, $9 + 12 = 21$ reais. Com 9.000, $12,10$. O custo fixo se dilui.

**3.** $\lim_{x \to -\infty} \frac{x^3 + 2}{x^2}$

> [!resposta] Ver a resposta
>
> Divida cada parcela por $x^2$:
>
> $$
> \frac{x^3}{x^2} + \frac{2}{x^2} = x + \frac{2}{x^2}
> $$
>
> Com $x \to -\infty$, a segunda parcela some e a primeira despenca: **$-\infty$**.
