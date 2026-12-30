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

Queremos que $\mu y' + \mu p y$ seja $(\mu y)' = \mu y' + \mu' y$. Compare: é preciso $\mu' = \mu p$. É uma [equação separável](/conceitos/equacoes-separaveis), e a solução é $\mu = e^{\int p}$. O fator foi **fabricado** para isso.

## Coeficientes constantes: de cabeça

$y' + ay = b$ tem solução

$$
y = \frac{b}{a} + Ce^{-ax}
$$

**$y' + 2y = 6$, $y(0) = 0$:** $y = 3 - 3e^{-2x}$. É a figura do começo.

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

- **Equação:** $S' = 10 - \frac{S}{20}$, ou $S' + \frac{1}{20}S = 10$.
- **Solução:** $S = 200 - 200e^{-t/20}$.
- **No fim:** 200 g, ou seja, 2 g/L. O tanque fica igual ao que entra.

> [!sim] Entra menos sai
>
> Vale para sal, dinheiro, poluição, gente. “Muda = entra − sai” monta metade das equações do mundo.

## Indo mais fundo: a regra dos cinco tau

Um capacitor carregando por um resistor segue $V' + \frac{1}{RC}V = \frac{V_0}{RC}$. Solução: $V = V_0(1 - e^{-t/RC})$. O produto $RC$ é um **tempo**, chamado de $\tau$. Depois de um $\tau$, carregou 63%. Depois de cinco, 99,3%. Engenheiros decoram: “cinco tau, pronto”.

O detalhe curioso é que o 63% **não depende de nada**: nem da voltagem, nem do tamanho. É $1 - \frac{1}{e}$. O tanque de sal tem $\tau = 20$ min: em 20 minutos, 63% do sal final. O café, o termômetro na boca, o remédio no sangue, a velocidade do paraquedista: todos obedecem à mesma curva, cada um com o seu $\tau$. Aprender uma equação linear de primeira ordem é aprender centenas de fenômenos de uma vez.

## Treine

**1.** $y' + 3y = 12$, $y(0) = 1$.

> [!resposta] Ver a resposta
>
> $y = 4 - 3e^{-3x}$.

**2.** Fator integrante de $y' + 2xy = x$.

> [!resposta] Ver a resposta
>
> $e^{x^2}$.

**3.** Resolva $y' - y = e^x$.

> [!resposta] Ver a resposta
>
> $\mu = e^{-x}$: $(e^{-x}y)' = 1$. $y = (x + C)e^x$.
