> [!definicao]
>
> Uma **substituição** troca a incógnita $y$ por outra, em que a equação cai em um tipo conhecido. As três mais úteis:

| Aparece | Troque | Vira |
| --- | --- | --- |
| só $\frac{y}{x}$ | $v = \frac{y}{x}$ | separável |
| $y' + py = qy^n$ | $u = y^{1-n}$ | linear |
| só $ax + by$ | $u = ax + by$ | separável |

> [!analogia] Dar a volta no quarteirão
>
> A porta da frente está emperrada. Você pode forçar por uma hora ou dar a volta e entrar pelos fundos em um minuto. A casa é a mesma. A substituição é a porta dos fundos: resolve-se o problema em outra variável, e, no fim, volta-se para a original.

```figura
titulo: Homogênea: a inclinação só depende do raio
plano: -3 3 -2.4 2.4
altura: igual
direcoes neutro: y/x+0.4 0.55
passo: Em cada reta pela origem, todos os tracinhos são paralelos.
segmento ambar: 0 0 3 1.5
segmento lilas: 0 0 1.6 2.4
passo: As soluções são cópias ampliadas umas das outras.
curva verde: 0.4*x*ln(x) 0.02 3
curva verde: 0.4*x*ln(x/2) 0.02 3
curva verde: 0.4*x*ln(x/0.5) 0.02 3
```

## Homogêneas: v = y/x

Se dá para escrever tudo com $\frac{y}{x}$, faça $y = vx$. Pela [regra do produto](/conceitos/regra-do-produto), $y' = v + xv'$.

**$y' = \frac{x + y}{x}$, com $x > 0$.**

### 1. Escreva com y/x

$y' = 1 + \frac{y}{x}$

### 2. Troque

$v + xv' = 1 + v$

### 3. Separe

$v' = \frac{1}{x}$: $v = \ln x + C$

### 4. Volte

$y = x\ln x + Cx$

```conta
A conta inteira
y = vx \Rightarrow y' = v' \cdot x + v \cdot 1 | regra do produto: $v$ também depende de $x$
\frac{x + y}{x} = \frac{x}{x} + \frac{y}{x} = 1 + v | o lado direito, com $v$ no lugar de $\frac{y}{x}$
v + xv' = 1 + v | iguale os dois lados
xv' = 1 \Rightarrow v' = \frac{1}{x} | o $v$ cancela; divida por $x$
v = \ln x + C | integre
y = vx = x\ln x + Cx | volte: multiplique por $x$
```

```conta
A prova real
y' = \ln x + x \cdot \frac{1}{x} + C = \ln x + 1 + C | derive $x\ln x + Cx$
\frac{x + y}{x} = 1 + \frac{x\ln x + Cx}{x} = 1 + \ln x + C | o lado direito
\ln x + 1 + C = 1 + \ln x + C | iguais, para qualquer $C$
```

> [!sim] Como reconhecer
>
> Some os expoentes de cada termo. Em $\frac{x^2 + y^2}{xy}$, todos têm grau 2. Graus iguais em cima e embaixo: divida por $x^2$, e só sobra $\frac{y}{x}$.

> [!nao] Trocar y' por v'
>
> $y' = v + xv'$. São dois termos. Esquecer o $v$ é o erro mais comum.

## Bernoulli: domar o yⁿ

$y' + y = y^2$. O $y^2$ estraga a linearidade. Use $u = y^{1-2} = \frac{1}{y}$:

### 1. Divida por y²

$\frac{y'}{y^2} + \frac{1}{y} = 1$

### 2. Derive u

$u' = -\frac{y'}{y^2}$

### 3. Troque

$-u' + u = 1$

### 4. Resolva a linear

$u = 1 + Ce^x$

### 5. Volte

$y = \frac{1}{1 + Ce^x}$

```conta
Da equação torta à linear
\frac{y'}{y^2} + \frac{y}{y^2} = \frac{y^2}{y^2} | divida tudo por $y^2$
\frac{y'}{y^2} + \frac{1}{y} = 1 | simplificou: apareceu o $\frac{1}{y}$, que é o $u$
u = y^{-1} \Rightarrow u' = -y^{-2}\, y' = -\frac{y'}{y^2} | cadeia: $y$ depende de $x$
-u' + u = 1 | troque os dois pedaços
u' - u = -1 | multiplique por $-1$: forma padrão
```

```conta
Resolver e voltar
\mu = e^{\int -1\, dx} = e^{-x} | fator integrante, com $p = -1$
(e^{-x}u)' = -e^{-x} | multiplique
e^{-x}u = e^{-x} + C | integre: a derivada de $e^{-x}$ é $-e^{-x}$
u = 1 + Ce^x | multiplique por $e^x$
y = \frac{1}{u} = \frac{1}{1 + Ce^x} | a troca era $u = \frac{1}{y}$: inverta
```

E por que o expoente $1 - n$?

```conta
Por que $u = y^{1-n}$ deixa qualquer Bernoulli linear
\frac{y'}{y^n} + p\,y^{1-n} = q | divida $y' + py = qy^n$ por $y^n$
u = y^{1-n} \Rightarrow u' = (1 - n)\,y^{-n}\,y' | cadeia: o expoente desce e perde 1
\frac{u'}{1 - n} + p\,u = q | $\frac{y'}{y^n}$ é $\frac{u'}{1-n}$: não sobrou potência nenhuma
```

A [equação logística](/conceitos/equacao-logistica) é de Bernoulli: $P' - kP = -\frac{k}{M}P^2$. É outro jeito de chegar à curva em S, sem frações parciais.

> [!atencao] A solução perdida
>
> Ao dividir por $y^2$, sumiu $y = 0$, que também resolve a equação. Anote-a.

## Só aparece uma combinação

```conta
Resolver $y' = (x + y)^2$
u = x + y \Rightarrow u' = 1 + y' | chame a combinação de $u$ e derive
y' = u' - 1 | isole o $y'$
u' - 1 = u^2 \Rightarrow u' = 1 + u^2 | ponha na equação: o $x$ sumiu
\frac{du}{1 + u^2} = dx | separe
\arctg u = x + C | a integral de $\frac{1}{1 + u^2}$ é o arco tangente
u = \tg(x + C) | a tangente desfaz o arco tangente
y = \tg(x + C) - x | volte: $y = u - x$
```

## Que método usar?

### 1. Separa?

Fatore. Se separa, acabou

### 2. É linear?

Fator integrante

### 3. É exata?

$M_y = N_x$

### 4. Só y/x, ou tem yⁿ?

Substituição

### 5. Nada disso?

[Campo de direções](/conceitos/campo-de-direcoes) e [método numérico](/conceitos/runge-kutta)

> [!nao] Duas coisas chamadas homogênea
>
> Aqui, “homogênea” quer dizer “só depende de $\frac{y}{x}$”. Nas [lineares](/conceitos/equacoes-lineares-homogeneas-de-segunda-ordem), quer dizer “igual a zero do lado direito”. São ideias sem relação, com o mesmo nome.

## Indo mais fundo: o cachorro que atravessa o rio

Um cachorro nada de uma margem para o dono, que está parado bem em frente, na outra. Ele aponta o focinho **sempre para o dono**, mas a correnteza o arrasta. Que curva ele faz? A inclinação depende só de $\frac{y}{x}$: é uma equação homogênea. A resposta, com $k = \frac{\text{velocidade do rio}}{\text{velocidade do cão}}$ e o rio com largura 4:

$$
y = 2\left[\left(\frac{x}{4}\right)^{1-k} - \left(\frac{x}{4}\right)^{1+k}\right]
$$

```figura
titulo: Aumente a correnteza
plano: -0.6 4.6 -0.6 3
altura: igual
controle: k 0.1 1.2 0.5 0.1
leitura: rio a {100*k}% da velocidade do cão
segmento neutro: 0 -0.6 0 3
segmento neutro: 4 -0.6 4 3
curva verde: 2*((x/4)^(1-k)-(x/4)^(1+k)) 0.004 4
ponto ambar: 0 0 | dono @ 0.5 -0.35
ponto lilas: 4 0 | cão @ 3.6 -0.35
```

Se o cão é mais rápido que o rio, chega, fazendo uma barriga. Se é igual, encosta na margem **abaixo** do dono, a 2 de distância, e nunca o alcança. Se é mais lento, vai embora rio abaixo. Se mirasse um ponto **acima** do dono, para compensar a corrente, chegaria em linha reta e mais cedo. Mirar o alvo é intuitivo e é pior. Aviões e barcos corrigem o rumo para o ponto certo, e não para onde o destino parece estar.

## Treine

**1.** Escreva $y' = \frac{x^2 + y^2}{xy}$ em função de $v = \frac{y}{x}$.

> [!resposta] Ver a resposta
>
> Separe a fração: $\frac{x^2}{xy} + \frac{y^2}{xy} = \frac{x}{y} + \frac{y}{x} = \frac{1}{v} + v$.
>
> À esquerda, $y' = v + xv'$.
>
> $v + xv' = \frac{1}{v} + v$, e o $v$ cancela: **$xv' = \frac{1}{v}$**.
>
> Separa: $v\, dv = \frac{dx}{x}$.

**2.** Que $u$ usar em $y' + 2y = xy^3$?

> [!resposta] Ver a resposta
>
> É Bernoulli com $n = 3$: $u = y^{1 - 3}$ = **$y^{-2}$**.
>
> Vira $-\frac{u'}{2} + 2u = x$, que é linear.

**3.** Resolva $y' = x + y$ com $u = x + y$.

> [!resposta] Ver a resposta
>
> $u' = 1 + y' = 1 + u$.
>
> Separe: $\frac{du}{1 + u} = dx$, e $\ln\lvert 1 + u \rvert = x + C$.
>
> $1 + u = Ce^x$, então $u = Ce^x - 1$.
>
> Volte com $y = u - x$: **$y = Ce^x - x - 1$**.
>
> Prova: $y' = Ce^x - 1$ e $x + y = Ce^x - 1$.
