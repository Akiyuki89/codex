> [!definicao]
>
> Uma equação **linear de primeira ordem** tem a forma $y' + p(x)\, y = q(x)$. Multiplique tudo pelo **fator integrante**:

$$
\mu = e^{\int p\, dx} \qquad\Rightarrow\qquad (\mu y)' = \mu q
$$

> [!analogia] O óculos certo
>
> Um filme 3D sem óculos é um borrão. O filme não mudou, e sem o filtro certo ele não faz sentido. O lado esquerdo, $y' + py$, é o borrão: **quase** a derivada de um produto. O fator integrante é o óculos: multiplique por ele, e a [regra do produto](/conceitos/regra-do-produto) aparece nítida.

```figura
titulo: Todas as soluções vão para o mesmo lugar
plano: -0.5 4 -1.4 6.4
altura: 300
direcoes neutro: 6-2*y 0.4
controle: p -1 6 0.5 0.5
leitura: y = 3 + ({p-3}) e^(−2x)
tracejado ambar: 0 3 4 3
curva verde: 3+(p-3)*exp(-2*x) 0 4
ponto lilas: 0 p
```

## O roteiro

**$xy' + y = 3x^2$, com $x > 0$.**

### 1. Forma padrão

Divida por $x$: $y' + \frac{1}{x}y = 3x$

### 2. Fator

$\mu = e^{\int \frac{1}{x} dx} = e^{\ln x} = x$

### 3. Multiplique

$(xy)' = 3x^2$

### 4. Integre

$xy = x^3 + C$

### 5. Isole

$y = x^2 + \frac{C}{x}$

```conta
Os passos, abertos
\frac{xy'}{x} + \frac{y}{x} = \frac{3x^2}{x} \Rightarrow y' + \frac{1}{x}y = 3x | divida **tudo** por $x$, até o lado direito
\int \frac{1}{x}\, dx = \ln x \Rightarrow \mu = e^{\ln x} = x | $p(x) = \frac{1}{x}$; a exponencial desfaz o logaritmo
x y' + y = 3x^2 | multiplique a forma padrão por $\mu = x$
(xy)' = 1 \cdot y + x \cdot y' | confira: a regra do produto dá o lado esquerdo
xy = \int 3x^2\, dx = x^3 + C | integre os dois lados
y = \frac{x^3 + C}{x} = x^2 + \frac{C}{x} | divida os **dois** termos por $x$
```

```conta
A prova real
y' = 2x - \frac{C}{x^2} | derive $x^2 + Cx^{-1}$
xy' + y = 2x^2 - \frac{C}{x} + x^2 + \frac{C}{x} | ponha na equação original
= 3x^2 | os termos com $C$ se cancelam: confere para qualquer $C$
```

> [!sim] O + C do μ
>
> No expoente, não precisa de constante: qualquer $\mu$ serve, e escolhemos o mais simples.

> [!nao] Esquecer de pôr na forma padrão
>
> O coeficiente de $y'$ tem de ser **1** antes de ler o $p$. Com $xy' + y$, muita gente usa $p = 1$, e tudo dá errado.

> [!nao] Isolar y sem dividir o C
>
> $xy = x^3 + C$ dá $x^2 + \frac{C}{x}$, e não $x^2 + C$.

## Por que funciona

```conta
Fabricar o fator
\mu y' + \ambar{\mu p}\, y | o lado esquerdo, depois de multiplicar por um $\mu$ desconhecido
(\mu y)' = \mu y' + \ambar{\mu'}\, y | o que gostaríamos que ele fosse: a derivada de um produto
\ambar{\mu'} = \ambar{\mu p} | compare: os dois só diferem no que está em âmbar
\frac{d\mu}{\mu} = p\, dx | separe: $\mu$ de um lado, $x$ do outro
\ln\mu = \int p\, dx | integre
\mu = e^{\int p\, dx} | exponencial dos dois lados
```

O fator foi **fabricado** para isso, resolvendo uma [equação separável](/conceitos/equacoes-separaveis).

## Coeficientes constantes: de cabeça

$y' + ay = b$ tem solução

$$
y = \frac{b}{a} + Ce^{-ax}
$$

```conta
De onde vem, e com números
\mu = e^{\int a\, dx} = e^{ax} | o $p$ é a constante $a$
(e^{ax}y)' = b\, e^{ax} | multiplique a equação pelo fator
e^{ax}y = \frac{b}{a}e^{ax} + C | integre: a exponencial se divide por $a$
y = \frac{b}{a} + Ce^{-ax} | divida por $e^{ax}$
y' + 2y = 6: \; y = 3 + Ce^{-2x} | $a = 2$, $b = 6$ e $\frac{6}{2} = 3$
y(0) = 0 \Rightarrow 3 + C = 0 \Rightarrow C = -3 | use a partida
y = 3 - 3e^{-2x} | é a figura do começo
```

Prova: $y' = 6e^{-2x}$, e $y' + 2y = 6e^{-2x} + 6 - 6e^{-2x} = 6$.

## As duas partes

$$
y = \underbrace{y_p}_{\text{o que fica}} + \underbrace{Ce^{-\int p}}_{\text{o que some}}
$$

A segunda resolve a equação com **zero** do lado direito. Essa estrutura, particular mais homogênea, vale para **toda** equação linear e volta na [segunda ordem](/conceitos/coeficientes-a-determinar).

## O tanque de sal

**Um tanque tem 100 L de água pura. Entram 5 L/min com 2 g de sal por litro. Mistura-se bem, e saem 5 L/min. Quanto sal há em $t$ minutos?**

```figura
titulo: Muda = entra − sai
plano: -3.2 3.4 -1.9 2.3
altura: igual
eixos: nenhum
retangulo neutro: -1.2 -1.3 2.4 2.4
retangulo lilas: -1.2 -1.3 2.4 1.9 | S gramas
passo: Entra: 5 L/min vezes 2 g/L.
seta verde: -2.8 1.7 -0.9 1.2
texto verde: -1.9 2 | 10 g/min
passo: Sai: 5 L/min vezes o que há em cada litro.
seta verde: -2.8 1.7 -0.9 1.2
texto verde: -1.9 2 | 10 g/min
seta erro: 1.2 -1 2.4 -1
texto erro: 2.3 -0.5 | S/20 g/min
```

```conta
Montar a equação
\text{entra: } 5 \cdot 2 = 10 | litros por minuto vezes gramas por litro dá gramas por minuto
\text{em cada litro há } \frac{S}{100} | o sal se espalha pelos 100 L, que não mudam
\text{sai: } 5 \cdot \frac{S}{100} = \frac{S}{20} | 5 litros por minuto, com esse sal
S' = 10 - \frac{S}{20} | muda = entra − sai
S' + \frac{1}{20}S = 10 | a forma padrão
```

```conta
Resolver
\mu = e^{t/20} | o $p$ é $\frac{1}{20}$
(e^{t/20}S)' = 10e^{t/20} | multiplique
e^{t/20}S = 200e^{t/20} + C | integre: dividir por $\frac{1}{20}$ é multiplicar por 20
S = 200 + Ce^{-t/20} | divida por $e^{t/20}$
S(0) = 0 \Rightarrow C = -200 | a água começa pura
S = 200 - 200e^{-t/20} | a resposta
S(20) = 200 - \frac{200}{e} \approx 126 | em 20 minutos, 126 g
```

**No fim:** a exponencial some, e ficam 200 g, ou seja, 2 g/L. O tanque fica igual ao que entra.

> [!sim] Entra menos sai
>
> Vale para sal, dinheiro, poluição, gente. “Muda = entra − sai” monta metade das equações do mundo.

## Indo mais fundo: a regra dos cinco tau

Um capacitor carregando por um resistor segue $V' + \frac{1}{RC}V = \frac{V_0}{RC}$. Com $V(0) = 0$, a fórmula de coeficientes constantes dá $V = V_0(1 - e^{-t/RC})$. O produto $RC$ é um **tempo**, chamado de $\tau$.

```conta
Quanto carregou em 1 e em 5 tau
t = \tau: \; 1 - e^{-1} = 1 - 0,368 = 0,632 | um tau: 63%
t = 5\tau: \; 1 - e^{-5} = 1 - 0,0067 = 0,9933 | cinco tau: 99,3%
```

Engenheiros decoram: “cinco tau, pronto”.

O detalhe curioso é que o 63% **não depende de nada**: nem da voltagem, nem do tamanho. É $1 - \frac{1}{e}$. O tanque de sal tem $\tau = 20$ min: em 20 minutos, 63% do sal final. O café, o termômetro na boca, o remédio no sangue, a velocidade do paraquedista: todos obedecem à mesma curva, cada um com o seu $\tau$. Aprender uma equação linear de primeira ordem é aprender centenas de fenômenos de uma vez.

## Treine

**1.** $y' + 3y = 12$, $y(0) = 1$.

> [!resposta] Ver a resposta
>
> $a = 3$ e $b = 12$: $y = \frac{12}{3} + Ce^{-3x} = 4 + Ce^{-3x}$.
>
> $y(0) = 4 + C = 1$, então $C = -3$.
>
> **$y = 4 - 3e^{-3x}$**. Prova: $9e^{-3x} + 12 - 9e^{-3x} = 12$.

**2.** Fator integrante de $y' + 2xy = x$.

> [!resposta] Ver a resposta
>
> $p(x) = 2x$, o que multiplica o $y$.
>
> $\int 2x\, dx = x^2$.
>
> $\mu$ = **$e^{x^2}$**. Confira: $\mu' = 2x e^{x^2} = \mu p$.

**3.** Resolva $y' - y = e^x$.

> [!resposta] Ver a resposta
>
> $p = -1$, então $\mu = e^{-x}$.
>
> $(e^{-x}y)' = e^{-x} \cdot e^x = 1$.
>
> Integre: $e^{-x}y = x + C$.
>
> Multiplique por $e^x$: **$y = (x + C)e^x$**.
>
> Prova: $y' = e^x + (x + C)e^x = e^x + y$.
