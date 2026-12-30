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

$$
\frac{e^{x + h} - e^x}{h} = e^x \cdot \frac{e^h - 1}{h} \;\to\; e^x \cdot 1
$$

O último pedaço é um dos [limites fundamentais](/conceitos/limites-fundamentais). Para outra base, ele vai para $\ln a$, e daí sai $a^x \ln a$.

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

Se $y = \ln x$, então $e^y = x$. Derive os dois lados. À esquerda, a cadeia:

$$
e^y \cdot y' = 1 \quad\Rightarrow\quad y' = \frac{1}{e^y} = \frac{1}{x}
$$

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
> $e^x + x e^x = (x + 1)e^x$.

**2.** Derive $\ln(5x)$. Por que o 5 sumiu?

> [!resposta] Ver a resposta
>
> $\frac{5}{5x} = \frac{1}{x}$. Porque $\ln(5x) = \ln 5 + \ln x$, e $\ln 5$ é constante.

**3.** Em que ponto a tangente a $y = e^x$ passa pela origem?

> [!resposta] Ver a resposta
>
> $y = e^a(1 + x - a)$. Em $x = 0$, dá $e^a(1 - a) = 0$, então $a = 1$: o ponto $(1, e)$.
