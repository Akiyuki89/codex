> [!definicao]
>
> Uma **série de potências** centrada em $a$ é um polinômio que **não termina**:

$$
\sum_{n=0}^{\infty} c_n(x - a)^n = c_0 + c_1(x - a) + c_2(x - a)^2 + \ldots
$$

Ela converge para os $x$ a uma distância de $a$ menor que o **raio de convergência** $R$.

> [!analogia] O sinal do Wi-Fi
>
> O roteador está no **centro**. Perto dele, a internet funciona. Além de certa distância, não. O alcance é igual para os dois lados: é o **raio**. E bem na **borda**, às vezes pega e às vezes não. É preciso ir lá testar. Uma série de potências funciona assim.

```figura
titulo: Dentro do raio, colada. Fora, dispara.
plano: -2.2 2.2 -1.5 5
altura: 290
controle: n 1 14 3 1
leitura: 1 + x + x² + … até o grau {n}
retangulo verde: -1 -1.5 2 6.5
curva neutro: 1/(1-x) -2.2 0.85
curva ambar: soma(x^k,0,n) -1.6 1.5
texto verde: 0 -1.1 | converge aqui
```

## O primeiro exemplo

$1 + x + x^2 + x^3 + \ldots$ é uma [geométrica](/conceitos/serie-geometrica) de razão $x$. Então:

$$
\frac{1}{1 - x} = \sum_{n=0}^{\infty} x^n \qquad \text{para } \lvert x \rvert < 1
$$

Uma fração virou um polinômio infinito. Centro 0, raio 1.

```conta
Testar dentro e fora do raio
x = 0,5: \; 1 + 0,5 + 0,25 + 0,125 + \ldots | somas: 1; 1,5; 1,75; 1,875…
\frac{1}{1 - 0,5} = 2 | a fração dá 2, e as somas vão para 2: funciona
x = 2: \; 1 + 2 + 4 + 8 + \ldots | somas: 1; 3; 7; 15…, sem parar
\frac{1}{1 - 2} = -1 | a fração existe, mas não tem nada a ver com a soma: fora do raio
```

## Achar o raio

**$\sum_{n=1}^{\infty} \frac{(x - 3)^n}{n \cdot 2^n}$.**

```conta
Teste da razão, com o $x$ dentro
\left\lvert \frac{(x - 3)^{n+1}}{(n + 1)2^{n+1}} \cdot \frac{n\,2^n}{(x - 3)^n} \right\rvert | o próximo termo, vezes o atual invertido
= \frac{\lvert x - 3 \rvert}{2} \cdot \frac{n}{n + 1} | sobra um $(x - 3)$ em cima e um 2 embaixo; o resto cancela
\to \frac{\lvert x - 3 \rvert}{2} | $\frac{n}{n + 1}$ vai a 1
\frac{\lvert x - 3 \rvert}{2} < 1 \Rightarrow \lvert x - 3 \rvert < 2 | para convergir, o limite precisa ser menor que 1: raio **2**
-2 < x - 3 < 2 \Rightarrow 1 < x < 5 | abra o módulo e some 3 em tudo; falta ver as pontas
```

## As pontas, uma por uma

O teste da razão dá 1 nelas: não decide. Substitua.

```conta
Ponta da direita, $x = 5$
\frac{(5 - 3)^n}{n \cdot 2^n} = \frac{2^n}{n \cdot 2^n} = \frac{1}{n} | o $2^n$ cancela
\sum \frac{1}{n} \text{ diverge} | é a harmônica: o 5 fica **fora**
```

```conta
Ponta da esquerda, $x = 1$
\frac{(1 - 3)^n}{n \cdot 2^n} = \frac{(-2)^n}{n \cdot 2^n} = \frac{(-1)^n}{n} | $(-2)^n = (-1)^n \cdot 2^n$
\sum \frac{(-1)^n}{n} \text{ converge} | por Leibniz: $\frac{1}{n}$ desce até 0. O 1 fica **dentro**
```

Intervalo de convergência: $[1, 5)$.

```figura
titulo: O intervalo, com as pontas testadas
plano: -0.6 6.6 -1 1.4
altura: 130
eixos: x
marcas: 1 1
segmento verde: 1 0 5 0
ponto verde: 1 0
aberto verde: 5 0
ponto ambar: 3 0 | centro @ 3 0.45
seta lilas: 3.1 0.95 4.95 0.95 | R = 2 @ 4 1.2
```

> [!nao] Parar no raio e esquecer as pontas
>
> O raio é 2 para $[1, 5]$, $(1, 5)$, $[1, 5)$ e $(1, 5]$. São quatro respostas possíveis, e só o teste das pontas diz qual é.

## Os três casos

| Raio | Converge em | Exemplo |
| --- | --- | --- |
| $R = 0$ | só no centro | $\sum n!\, x^n$ |
| $R$ finito | um intervalo | $\sum x^n$ |
| $R = \infty$ | toda a reta | $\sum \frac{x^n}{n!}$ |

Não há outros. O conjunto em que converge **nunca** tem buracos.

```conta
Os dois extremos, pela razão
\frac{(n + 1)!\,\lvert x \rvert^{n+1}}{n!\,\lvert x \rvert^n} = (n + 1)\lvert x \rvert \to \infty | $\sum n!\,x^n$: passa de 1 para qualquer $x \neq 0$. Raio **0**
\frac{\lvert x \rvert^{n+1}}{(n + 1)!} \cdot \frac{n!}{\lvert x \rvert^n} = \frac{\lvert x \rvert}{n + 1} \to 0 | $\sum \frac{x^n}{n!}$: fica abaixo de 1 para qualquer $x$. Raio **infinito**
```

> [!sim] Atalho
>
> Se $\lim \left\lvert \frac{c_n}{c_{n+1}} \right\rvert$ existe, ele é o próprio $R$. Note que a divisão é **ao contrário** do teste da razão.

```conta
De onde vem o atalho
\left\lvert \frac{c_{n+1}(x - a)^{n+1}}{c_n(x - a)^n} \right\rvert = \left\lvert \frac{c_{n+1}}{c_n} \right\rvert \cdot \lvert x - a \rvert | teste da razão em uma série qualquer
\lvert x - a \rvert < \lim \left\lvert \frac{c_n}{c_{n+1}} \right\rvert | para ser menor que 1, passe a fração para o outro lado: ela vira
\frac{1}{n\,2^n} \cdot (n + 1)\,2^{n+1} = 2 \cdot \frac{n + 1}{n} \to 2 | no exemplo de cima: $R = 2$, como achamos
```

## Fabricar séries novas

A partir de $\frac{1}{1 - x}$, troque o $x$:

| Função | Troca | Série |
| --- | --- | --- |
| $\frac{1}{1 + x}$ | $x \to -x$ | $1 - x + x^2 - x^3 + \ldots$ |
| $\frac{1}{1 - x^2}$ | $x \to x^2$ | $1 + x^2 + x^4 + \ldots$ |
| $\frac{1}{1 + x^2}$ | $x \to -x^2$ | $1 - x^2 + x^4 - \ldots$ |
| $\frac{1}{2 - x}$ | $\frac{1}{2} \cdot \frac{1}{1 - x/2}$ | $\frac{1}{2} + \frac{x}{4} + \frac{x^2}{8} + \ldots$ |

```conta
A última linha, inteira
\frac{1}{2 - x} = \frac{1}{2\left(1 - \frac{x}{2}\right)} | ponha 2 em evidência, para aparecer o “1 menos”
= \frac{1}{2}\left(1 + \frac{x}{2} + \frac{x^2}{4} + \ldots\right) | geométrica com $\frac{x}{2}$ no lugar de $x$
= \frac{1}{2} + \frac{x}{4} + \frac{x^2}{8} + \ldots | distribua o $\frac{1}{2}$
\left\lvert \frac{x}{2} \right\rvert < 1 \Rightarrow \lvert x \rvert < 2 | a condição também muda: raio **2**
```

Teste com $x = 1$: a fração dá $\frac{1}{2 - 1} = 1$, e a série, $\frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \ldots = 1$.

## Indo mais fundo: quem está limitando o raio?

$\frac{1}{1 - x}$ tem raio 1 porque explode em $x = 1$. Natural. Mas $\frac{1}{1 + x^2}$ é lisa em **toda** a reta, sem nenhuma parede, e o raio também é 1. O que a impede de ir além?

A resposta não está na reta. Está no **plano complexo**. $1 + x^2 = 0$ quando $x = i$ ou $x = -i$. Há paredes ali, a uma distância **1** do centro, fora da reta que enxergamos. O raio de convergência é o raio de um **círculo** de verdade, no plano. Ele cresce até encostar na primeira explosão, visível ou não.

Por isso se chama *raio*, e não “metade do intervalo”. É um dos momentos em que os [números complexos](/conceitos/numeros-complexos) explicam algo sobre a reta real que ela sozinha não consegue explicar.

## Treine

**1.** Raio de $\sum \frac{x^n}{3^n}$.

> [!resposta] Ver a resposta
>
> $\frac{x^n}{3^n} = \left(\frac{x}{3}\right)^n$: é geométrica de razão $\frac{x}{3}$.
>
> $$
> \left\lvert \frac{x}{3} \right\rvert < 1 \quad\Rightarrow\quad \lvert x \rvert < 3
> $$
>
> **$R = 3$**.

**2.** Intervalo de $\sum \frac{x^n}{n^2}$.

> [!resposta] Ver a resposta
>
> Razão: $\lvert x \rvert \cdot \frac{n^2}{(n + 1)^2} \to \lvert x \rvert$. Converge para $\lvert x \rvert < 1$: $R = 1$.
>
> Em $x = 1$: $\sum \frac{1}{n^2}$ converge. Em $x = -1$: $\sum \frac{(-1)^n}{n^2}$ converge, com módulo e tudo.
>
> As duas pontas entram: **$[-1, 1]$**.

**3.** Escreva $\frac{1}{1 + 4x^2}$ como série.

> [!resposta] Ver a resposta
>
> Escreva como $\frac{1}{1 - (-4x^2)}$ e use a geométrica de razão $-4x^2$:
>
> $$
> 1 + (-4x^2) + (-4x^2)^2 + \ldots = 1 - 4x^2 + 16x^4 - \ldots
> $$
>
> Vale quando $4x^2 < 1$, ou seja, $\lvert x \rvert < \frac{1}{2}$.
