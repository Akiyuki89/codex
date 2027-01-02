> [!definicao]
>
> A exponencial de base $e$ é a **própria derivada**. O logaritmo natural tem derivada $\frac{1}{x}$.

$$
(e^x)' = e^x \qquad\qquad (\ln x)' = \frac{1}{x}
$$

> [!analogia] Dinheiro que rende e boato que cansa
>
> Uma dívida com juros cresce **tanto mais depressa quanto maior já é**: a rapidez é proporcional ao tamanho. Essa é a exponencial. Já um boato em uma cidade: no começo, cada hora traz muita gente nova. Quando mil pessoas sabem, uma a mais quase não muda nada. A rapidez **cai** conforme cresce. Esse é o logaritmo.

```figura
titulo: Em eˣ, a inclinação é igual à altura
plano: -2.5 2.2 -1 7
altura: 290
controle: a -2 1.75 0 0.25
leitura: altura = {exp(a)}   inclinação = {exp(a)}
curva verde: exp(x)
curva lilas: exp(a)*(1+x-a) a-1 a+0.8
ponto ambar: a exp(a)
tracejado neutro: a 0 a exp(a)
```

## As quatro fórmulas

| Função | Derivada |
| --- | --- |
| $e^x$ | $e^x$ |
| $a^x$ | $a^x \ln a$ |
| $\ln x$ | $\frac{1}{x}$ |
| $\log_a x$ | $\frac{1}{x \ln a}$ |

Com $a = e$, $\ln e = 1$, e as de baixo viram as de cima. É por isso que o Cálculo prefere a base $e$: o fator chato **some**.

## Por que eˣ é a própria derivada

```conta
Pela definição
\frac{e^{x + h} - e^x}{h} = \frac{e^x \cdot e^h - e^x}{h} | potência de soma vira produto
= e^x \cdot \frac{e^h - 1}{h} | $e^x$ não tem $h$: evidência
\to e^x \cdot 1 = e^x | o limite fundamental da exponencial vale 1
\frac{e^{0,001} - 1}{0,001} = 1,0005 | um teste com $h = 0,001$
```

O último pedaço é um dos [limites fundamentais](/conceitos/limites-fundamentais). Para outra base, escreva-a com $e$ e use a cadeia:

```conta
A derivada de $a^x$
a^x = e^{x\ln a} | porque $a = e^{\ln a}$
(e^{x\ln a})' = e^{x\ln a} \cdot \ln a | o de dentro é $x$ vezes um número, $\ln a$
= a^x\ln a | volte para a base $a$
(2^x)' \text{ em } x = 3: \; 8 \cdot 0,693 \approx 5,55 | usando com $a = 2$
```

| Base | Derivada em 0 |
| --- | --- |
| $2$ | $\ln 2 \approx 0,69$ |
| $e$ | $1$ |
| $3$ | $\ln 3 \approx 1,10$ |

Entre 2 e 3 existe uma base em que a inclinação inicial é **exatamente 1**. Essa é uma das definições do número $e$.

## Com algo dentro

Pela [cadeia](/conceitos/regra-da-cadeia):

$$
(e^{u})' = u' e^{u} \qquad\qquad (\ln u)' = \frac{u'}{u}
$$

- $(e^{x^2})' = 2x e^{x^2}$
- $(e^{-3x})' = -3e^{-3x}$
- $(\ln(x^2 + 1))' = \frac{2x}{x^2 + 1}$
- $(2^x)' = 2^x \ln 2$

```conta
Derivar $\ln(x^2 + 1)$
u = x^2 + 1 \qquad u' = 2x | o de dentro e a derivada dele
\frac{1}{u} \cdot u' = \frac{1}{x^2 + 1} \cdot 2x | por fora, $\frac{1}{\ldots}$; depois multiplique
= \frac{2x}{x^2 + 1} | a derivada do de dentro, sobre o de dentro
x = 2: \; \frac{4}{5} = 0,8 | usando em $x = 2$
```

> [!sim] Abra o logaritmo antes
>
> $\ln\frac{x^3}{x + 1}$ vira $3\ln x - \ln(x + 1)$ pelas [propriedades](/conceitos/propriedades-dos-logaritmos). A derivada sai de cabeça: $\frac{3}{x} - \frac{1}{x + 1}$.

## Ler o gráfico do logaritmo

```figura
titulo: ln x em verde, 1/x em lilás
plano: -0.5 8 -2 4
altura: 260
curva verde: ln(x) 0.05 8 | ln x @ 6.8 2.5
curva lilas: 1/x 0.2 8 | 1/x @ 6.8 0.6
```

$\frac{1}{x}$ é sempre positivo: o logaritmo **sempre sobe**. E vai para zero: ele sobe cada vez mais devagar. Mesmo assim, nunca para. Chega a qualquer altura, se você tiver paciência.

## Os erros

> [!nao] Usar a regra da potência
>
> $(e^x)'$ não é $x e^{x - 1}$, e $(2^x)'$ não é $x 2^{x-1}$. O expoente aqui é a **variável**.

> [!nao] $(\ln 5)'$
>
> É zero. $\ln 5$ é um número.

> [!nao] $\frac{1}{\ln x}$ no lugar de $\frac{1}{x}$
>
> A derivada de $\ln x$ é $\frac{1}{x}$, sem logaritmo.

## Por que ln x tem derivada 1/x

```conta
Desfazer o logaritmo e derivar
y = \ln x \Rightarrow e^y = x | logaritmo é a pergunta “$e$ elevado a quanto dá $x$?”
e^y \cdot y' = 1 | derive os dois lados; à esquerda, cadeia, porque $y$ depende de $x$
y' = \frac{1}{e^y} | isole
y' = \frac{1}{x} | $e^y$ é o próprio $x$
\frac{\ln 2,001 - \ln 2}{0,001} \approx 0,4999 | um teste em $x = 2$: a fórmula dá $0,5$
```

Em outra base, $\log_a x = \frac{\ln x}{\ln a}$. O $\ln a$ é um número e fica embaixo: $(\log_a x)' = \frac{1}{x\ln a}$.

É a primeira amostra da [derivada da inversa](/conceitos/derivada-da-funcao-inversa).

## Indo mais fundo: a frase que descreve metade da natureza

“A rapidez é proporcional ao tamanho.” Em símbolos:

$$
y' = k \cdot y
$$

Só a exponencial faz isso: $y = C e^{kx}$. Então, sempre que a frase valer, você já sabe a fórmula:

- **bactérias** com comida sobrando: $k > 0$;
- **juros** compostos a cada instante: $k$ é a taxa;
- **material radioativo**: $k < 0$, quanto mais há, mais se desintegra;
- **remédio no sangue**: o corpo elimina uma fração por hora.

Isso é uma [equação diferencial](/conceitos/o-que-e-uma-equacao-diferencial): a incógnita não é um número, é uma função. E você acabou de resolver a mais importante delas.

E por que só ela? Suponha que $y' = ky$. Olhe para $\frac{y}{e^{kx}}$ e derive pelo quociente. O de cima dá $kye^{kx} - yke^{kx} = 0$. Derivada zero quer dizer **constante**. Logo, $y = Ce^{kx}$. Não há outra.

## Treine

**1.** Derive $x e^x$.

> [!resposta] Ver a resposta
>
> Produto: $f = x$, $f' = 1$; $g = e^x$, $g' = e^x$.
>
> $$
> 1 \cdot e^x + x \cdot e^x = (x + 1)e^x
> $$

**2.** Derive $\ln(5x)$. Por que o 5 sumiu?

> [!resposta] Ver a resposta
>
> Cadeia: $u = 5x$, $u' = 5$. Então $\frac{u'}{u} = \frac{5}{5x} = \frac{1}{x}$.
>
> O 5 sumiu porque $\ln(5x) = \ln 5 + \ln x$, e $\ln 5$ é constante: derivada zero.

**3.** Em que ponto a tangente a $y = e^x$ passa pela origem?

> [!resposta] Ver a resposta
>
> Em $x = a$, altura e inclinação são $e^a$. A tangente: $y - e^a = e^a(x - a)$.
>
> Ela passa por $(0, 0)$: $-e^a = e^a(-a)$. Divida por $-e^a$: $a = 1$.
>
> O ponto é **$(1, e)$**, e a tangente é $y = ex$.
