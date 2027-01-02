> [!definicao]
>
> O **Runge-Kutta de quarta ordem**, ou RK4, calcula quatro inclinações por passo e usa a média com pesos:

$$
y_{n+1} = y_n + \frac{h}{6}\left(k_1 + 2k_2 + 2k_3 + k_4\right)
$$

> [!analogia] Sondar o terreno
>
> Quem anda na neblina com [Euler](/conceitos/metodo-de-euler) confia só na bússola do ponto de partida. Um guia experiente estica o pé, sente o chão **no meio** do passo, corrige, sente de novo, dá uma espiada **na chegada**, e só então põe o peso. Quatro sondagens para um passo. Cada passo custa mais, e quase não há erro.

```figura
titulo: As quatro sondagens de um passo
plano: -0.15 1.35 -0.3 3.2
altura: 320
marcas: 0.5 1
curva neutro: exp(x) 0 1.15
ponto ambar: 0 1
passo: k₁: a inclinação na partida.
segmento verde: 0 1 0.5 1.5
ponto verde: 0.5 1.5 | k₁ = 1 @ 0.75 1.35
passo: k₂: no meio, chegando por k₁.
segmento neutro: 0 1 0.5 1.5
segmento lilas: 0 1 0.5 1.75
ponto lilas: 0.5 1.75 | k₂ = 1,5 @ 0.26 2
passo: k₃: no meio de novo, chegando por k₂.
segmento neutro: 0 1 0.5 1.75
segmento lilas: 0 1 1 2.75
ponto lilas: 1 2.75 | k₃ = 1,75 @ 0.7 2.9
passo: k₄: na chegada, por k₃. Vale 2,75.
segmento neutro: 0 1 1 2.75
segmento verde: 0.9 2.475 1.1 3.025
passo: A média com pesos chega a 2,708. O certo é 2,718.
segmento ambar: 0 1 1 2.7083
ponto ambar: 1 2.7083 | 2,708 @ 1.15 2.4
```

## As quatro inclinações

| Inclinação | Onde olha |
| --- | --- |
| $k_1 = f(x,\, y)$ | na partida |
| $k_2 = f(x + \frac{h}{2},\, y + \frac{h}{2}k_1)$ | no meio |
| $k_3 = f(x + \frac{h}{2},\, y + \frac{h}{2}k_2)$ | no meio, corrigido |
| $k_4 = f(x + h,\, y + hk_3)$ | na chegada |

## Um passo inteiro

**$y' = y$, $y(0) = 1$, um único passo de $h = 1$.**

### 1. Partida

$k_1 = 1$

### 2. Meio

$k_2 = 1 + 0,5 \cdot 1 = 1,5$

### 3. Meio, de novo

$k_3 = 1 + 0,5 \cdot 1,5 = 1,75$

### 4. Chegada

$k_4 = 1 + 1,75 = 2,75$

### 5. Média

$1 + \frac{1 + 3 + 3,5 + 2,75}{6} \approx 2,7083$

```conta
A média, aberta
k_1 + 2k_2 + 2k_3 + k_4 = 1 + 2 \cdot 1,5 + 2 \cdot 1,75 + 2,75 | as do meio contam em dobro
= 1 + 3 + 3,5 + 2,75 = 10,25 | some
\frac{h}{6} \cdot 10,25 = \frac{10,25}{6} \approx 1,7083 | são seis pesos: $1 + 2 + 2 + 1$
y_1 = 1 + 1,7083 = 2,7083 | o antigo mais a subida
```

Com um passo só, erro de 0,01. Euler, com um passo, dá 2. Para empatar, Euler precisaria de mais de **cem** passos.

Nesse exemplo, $f$ não tinha $x$. Veja um em que tem, o mesmo que fizemos com Euler.

```conta
$y' = x + y$, $y(0) = 1$, um passo de $h = 0,1$
k_1 = 0 + 1 = 1 | na partida, $(0, 1)$
k_2 = 0,05 + (1 + 0,05 \cdot 1) = 1,1 | no meio: $x$ anda meio passo e $y$ também
k_3 = 0,05 + (1 + 0,05 \cdot 1,1) = 1,105 | no meio de novo, chegando por $k_2$
k_4 = 0,1 + (1 + 0,1 \cdot 1,105) = 1,2105 | na chegada, passo inteiro
\frac{0,1}{6}(1 + 2,2 + 2,21 + 1,2105) = \frac{0,1 \cdot 6,6205}{6} \approx 0,110342 | a média com pesos, vezes o passo
y(0,1) \approx 1,110342 | o exato é $2e^{0,1} - 1,1 \approx 1,110342$; Euler deu 1,1
```

## De onde vêm os pesos 1, 2, 2, 1

São os da [regra de Simpson](/conceitos/integracao-numerica): $\frac{1}{6}(\text{começo} + 4 \cdot \text{meio} + \text{fim})$. O 4 do meio foi dividido entre $k_2$ e $k_3$. Se $f$ só depende de $x$, então $k_2 = k_3$, os dois valem $f$ no meio, e $2k_2 + 2k_3 = 4 \cdot \text{meio}$: o RK4 **é** Simpson.

Agora $y' = y$, com um passo $h$ qualquer:

```conta
Um passo de RK4 em $y' = y$, a partir de 1
k_1 = 1 | a inclinação é o próprio $y$
k_2 = 1 + \frac{h}{2} | $y + \frac{h}{2}k_1$
k_3 = 1 + \frac{h}{2}\left(1 + \frac{h}{2}\right) = 1 + \frac{h}{2} + \frac{h^2}{4} | $y + \frac{h}{2}k_2$
k_4 = 1 + h + \frac{h^2}{2} + \frac{h^3}{4} | $y + hk_3$
k_1 + 2k_2 + 2k_3 + k_4 = 6 + 3h + h^2 + \frac{h^3}{4} | junte por potência de $h$
y_1 = 1 + h + \frac{h^2}{2} + \frac{h^3}{6} + \frac{h^4}{24} | vezes $\frac{h}{6}$, mais 1
```

É exatamente o [polinômio de Taylor](/conceitos/polinomio-de-taylor) de grau 4 de $e^h$, **sem** calcular nenhuma derivada.

## A família

| Método | Inclinações | Ordem |
| --- | --- | --- |
| Euler | 1 | 1 |
| ponto médio | 2 | 2 |
| Heun | 2 | 2 |
| RK4 | 4 | 4 |

**Heun**, ou Euler melhorado, é a média da partida com a chegada: $y + \frac{h}{2}(k_1 + k_2)$. Bom para fazer à mão.

**Ordem** é o quanto se ganha ao cortar o passo pela metade:

| Ordem | Erro cai |
| --- | --- |
| 1 | 2 vezes |
| 2 | 4 vezes |
| 4 | **16** vezes |

O erro de um método de ordem $p$ é perto de $K h^p$. Com meio passo, $K\left(\frac{h}{2}\right)^p = \frac{K h^p}{2^p}$: ele se divide por $2^p$. Com $p = 4$, $2^4 = 16$.

```figura
titulo: O erro de cada método, conforme os passos
plano: -0.6 10.5 -0.12 0.8
altura: 290
marcas: 2 0.2
passo: Euler: melhora devagar.
curva erro: e-(1+1/x)^x 1 10
texto erro: 6 0.32 | Euler
passo: Ponto médio: bem melhor.
curva erro: e-(1+1/x)^x 1 10
curva ambar: e-(1+1/x+1/(2*x^2))^x 1 10
texto ambar: 3 0.12 | ponto médio
passo: RK4: encostado no zero desde o começo.
curva erro: e-(1+1/x)^x 1 10
curva ambar: e-(1+1/x+1/(2*x^2))^x 1 10
curva verde: e-(1+1/x+1/(2*x^2)+1/(6*x^3)+1/(24*x^4))^x 1 10
texto verde: 6 -0.07 | RK4
```

## Passo que se ajusta

Em uma curva calma, passos longos. Em um trecho nervoso, curtos. Programas de verdade dão o passo com **dois** métodos, de ordens 4 e 5, e comparam. Diferença grande: refaz com passo menor. Pequena: alarga. É o chamado método **adaptativo**, padrão das ferramentas científicas.

> [!nao] Usar o $h$ inteiro no meio
>
> $k_2$ e $k_3$ usam **meio** passo. $k_4$ usa o passo inteiro.

> [!nao] Atualizar y no meio da conta
>
> As quatro inclinações partem do **mesmo** $y_n$. O $y$ só muda no fim.

> [!sim] Em sistemas
>
> Troque $y$ por uma lista de números. $k_1$ a $k_4$ também viram listas. A fórmula não muda uma letra.

## Indo mais fundo: a mulher que conferiu o computador

Em fevereiro de 1962, **John Glenn** seria o primeiro americano a dar a volta na Terra. A trajetória fora calculada por um computador, máquina nova em que os astronautas não confiavam. Glenn pediu que “a moça” conferisse os números à mão. A moça era **Katherine Johnson**, matemática da NASA. Ela refez a conta com uma calculadora de mesa, com muitas casas decimais, durante um dia e meio. Bateu. Ele voou.

O caminho de volta de uma cápsula não tem fórmula fechada: a gravidade muda, o ar freia, tudo depende de tudo. É passo a passo, com métodos numéricos como estes. O que Johnson fez à mão, um celular faz hoje um bilhão de vezes por segundo. É assim que se simulam o clima, os remédios, os aviões e os filmes. A matemática de uma vida inteira de exercícios, no fim, é usada para dizer ao computador **que passo dar** e para saber quando desconfiar dele.

## Treine

**1.** Faça um passo de Heun em $y' = y$, $y(0) = 1$, $h = 1$.

> [!resposta] Ver a resposta
>
> Na partida: $k_1 = 1$. Na chegada, por $k_1$: $k_2 = 1 + 1 \cdot 1 = 2$.
>
> $y_1 = 1 + \frac{h}{2}(k_1 + k_2) = 1 + \frac{1}{2}(1 + 2)$.
>
> **2,5**. Melhor que os 2 de Euler; o certo é 2,718.

**2.** Com RK4, o erro era 0,0016. Cortando o passo pela metade, quanto fica?

> [!resposta] Ver a resposta
>
> Ordem 4: meio passo divide o erro por $2^4 = 16$.
>
> $\frac{0,0016}{16}$ = **cerca de 0,0001**.

**3.** Quantas vezes o RK4 calcula $f$ em 50 passos?

> [!resposta] Ver a resposta
>
> São quatro inclinações por passo: $k_1$, $k_2$, $k_3$ e $k_4$.
>
> $50 \cdot 4$ = **200**.
