> [!definicao]
>
> O **polinômio de Taylor** de grau $n$ em torno de $a$ é o que tem o **mesmo valor e as mesmas $n$ primeiras derivadas** que $f$ nesse ponto:

$$
P_n(x) = \sum_{k=0}^{n} \frac{f^{(k)}(a)}{k!}(x - a)^k
$$

> [!analogia] O imitador
>
> Um imitador quer passar por outra pessoa. Primeiro copia a **altura**. Depois, o jeito de **andar**. Depois, os gestos, a voz, os tiques. Cada detalhe a mais engana gente mais próxima. De longe, ainda se percebe que não é a mesma pessoa. O polinômio imita a função do mesmo jeito: uma derivada por vez.

```figura
titulo: Aumente o grau e veja o polinômio abraçar o cosseno
plano: -7 7 -2.6 2.6
altura: 270
marcas: pi 1
controle: n 0 12 2 2
leitura: grau {n}
curva neutro: cos(x)
curva verde: soma((-1)^k*x^(2*k)/fat(2*k),0,n/2)
ponto ambar: 0 1
```

## Construir passo a passo

| Grau | Copia | Polinômio |
| --- | --- | --- |
| 0 | a altura | $f(a)$ |
| 1 | a inclinação | $+ f'(a)(x - a)$ |
| 2 | a curvatura | $+ \frac{f''(a)}{2}(x - a)^2$ |
| 3 | a torção | $+ \frac{f'''(a)}{6}(x - a)^3$ |

O de grau 1 é a [reta tangente](/conceitos/aproximacao-linear). Taylor é o mesmo truque, sem parar no primeiro passo.

## Por que o fatorial?

Derive $x^3$ três vezes: $3x^2$, $6x$, **6**. Sobrou $3 \cdot 2 \cdot 1 = 3! = 6$. O fatorial **desfaz** os números que as derivadas fazem cair.

```conta
De onde vem cada coeficiente (centro em 0)
P(x) = c_0 + c_1x + c_2x^2 + c_3x^3 | um polinômio com letras a descobrir
P(0) = c_0 = f(0) | ponha $x = 0$: tudo some, menos o $c_0$. Copiou a **altura**
P'(x) = c_1 + 2c_2x + 3c_3x^2 \Rightarrow c_1 = f'(0) | derive e ponha 0 de novo: copiou a **inclinação**
P''(x) = 2c_2 + 6c_3x \Rightarrow c_2 = \frac{f''(0)}{2} | derive mais uma vez; divida pelo 2
P^{(3)}(x) = 6c_3 \Rightarrow c_3 = \frac{f^{(3)}(0)}{6} | e mais uma; divida pelo 6, que é $3!$
c_k = \frac{f^{(k)}(0)}{k!} | o padrão continua. Com centro em $a$, troque $x$ por $x - a$
```

## Usar

**$f(x) = e^x$, em torno de 0, grau 3.**

```conta
Montar
f = f' = f'' = f^{(3)} = e^x | a exponencial é a própria derivada
e^0 = 1 | no centro, as quatro valem 1
c_0 = 1,\; c_1 = 1,\; c_2 = \frac{1}{2},\; c_3 = \frac{1}{6} | divida por $0!$, $1!$, $2!$ e $3!$
P_3(x) = 1 + x + \frac{x^2}{2} + \frac{x^3}{6} | ponha cada um com a sua potência
```

```conta
Testar em $x = 0,5$
1 + 0,5 = 1,5 | grau 1
1,5 + \frac{0,25}{2} = 1,625 | grau 2
1,625 + \frac{0,125}{6} = 1,6458 | grau 3
e^{0,5} = 1,6487 | o exato: o erro já é de 0,003
```

## Longe do zero

**$\sqrt{x}$ em torno de 4, grau 2.**

```conta
As derivadas, no centro
f(x) = x^{\frac{1}{2}} \Rightarrow f(4) = 2 | a altura
f'(x) = \frac{1}{2}x^{-\frac{1}{2}} = \frac{1}{2\sqrt{x}} \Rightarrow f'(4) = \frac{1}{4} | $2 \cdot 2 = 4$
f''(x) = -\frac{1}{4}x^{-\frac{3}{2}} \Rightarrow f''(4) = -\frac{1}{4} \cdot \frac{1}{8} = -\frac{1}{32} | $4^{\frac{3}{2}} = (\sqrt{4})^3 = 8$
```

```conta
Montar e usar em $x = 5$
P_2(x) = 2 + \frac{1}{4}(x - 4) - \frac{1}{32} \cdot \frac{(x - 4)^2}{2} | a segunda derivada se divide por $2!$
P_2(x) = 2 + \frac{x - 4}{4} - \frac{(x - 4)^2}{64} | $32 \cdot 2 = 64$
P_2(5) = 2 + 0,25 - 0,015625 = 2,2344 | $x - 4 = 1$
\sqrt{5} = 2,2361 | o exato. Só com a reta seria $2,25$
```

> [!sim] Escolha do centro
>
> Pegue um ponto **perto** de onde quer calcular e em que as derivadas sejam fáceis. Para $\sqrt{5}$, o 4.

## Os que valem saber de cor

| Função | Perto de 0 |
| --- | --- |
| $e^x$ | $1 + x + \frac{x^2}{2}$ |
| $\operatorname{sen} x$ | $x - \frac{x^3}{6}$ |
| $\cos x$ | $1 - \frac{x^2}{2}$ |
| $\ln(1 + x)$ | $x - \frac{x^2}{2}$ |
| $\sqrt{1 + x}$ | $1 + \frac{x}{2} - \frac{x^2}{8}$ |

```conta
Conferir a de $\sqrt{1 + x}$
f(0) = 1 \qquad f'(0) = \frac{1}{2\sqrt{1}} = \frac{1}{2} | altura e inclinação em zero
f''(0) = -\frac{1}{4} | a mesma segunda derivada de antes, agora com 1 no lugar de 4
1 + \frac{x}{2} - \frac{1}{4} \cdot \frac{x^2}{2} = 1 + \frac{x}{2} - \frac{x^2}{8} | divida por $2!$
\sqrt{1,1} \approx 1 + 0,05 - 0,00125 = 1,04875 | o exato é $1,04881$
```

Funções pares só têm potências pares; ímpares, só ímpares.

> [!nao] Escrever x no lugar de (x − a)
>
> Em torno de 4, as potências são de $(x - 4)$. Com $x$ puro, o polinômio copia o ponto errado.

> [!nao] Substituir x antes da hora
>
> As derivadas se calculam **no centro** $a$. O $x$ fica livre.

> [!atencao] Polinômio de polinômio
>
> O Taylor de grau 3 de um polinômio de grau 3 é ele **mesmo**, reescrito em torno de $a$. Com $x^2$ em torno de 1: $f(1) = 1$, $f'(1) = 2$, $f''(1) = 2$.
>
> $$
> 1 + 2(x - 1) + (x - 1)^2 = 1 + 2x - 2 + x^2 - 2x + 1 = x^2
> $$

## Indo mais fundo: a hessiana, o pêndulo e a panela

Em quase toda a física, a primeira palavra diante de um problema difícil é “aproxime até a **segunda ordem**”. O motivo: perto de um ponto de equilíbrio, a primeira derivada é zero. O termo que sobra é o quadrado:

$$
f(x) \approx f(a) + \frac{f''(a)}{2}(x - a)^2
$$

Ou seja: **todo vale liso, visto de perto, é uma parábola**. A energia de uma mola é uma parábola. Então tudo o que está em equilíbrio, uma ponte, uma molécula, um prato que balança, se comporta, para pequenos empurrões, como uma mola. É por isso que o mesmo [movimento de vaivém](/conceitos/massa-mola-e-amortecimento) aparece no universo inteiro. Não é coincidência: é o segundo termo de Taylor.

## Treine

**1.** Taylor de grau 2 de $\ln x$ em torno de 1.

> [!resposta] Ver a resposta
>
> $f(1) = \ln 1 = 0$. $f'(x) = \frac{1}{x}$, então $f'(1) = 1$. $f''(x) = -\frac{1}{x^2}$, então $f''(1) = -1$.
>
> $$
> 0 + 1 \cdot (x - 1) + \frac{-1}{2!}(x - 1)^2 = (x - 1) - \frac{(x - 1)^2}{2}
> $$

**2.** Estime $\cos(0,2)$ com grau 2.

> [!resposta] Ver a resposta
>
> $\cos x \approx 1 - \frac{x^2}{2}$, e $0,2^2 = 0,04$.
>
> $$
> 1 - \frac{0,04}{2} = 1 - 0,02 = 0,98
> $$
>
> O exato é $0,98007$.

**3.** $f(0) = 1$, $f'(0) = -2$, $f''(0) = 6$. Escreva $P_2$.

> [!resposta] Ver a resposta
>
> Cada derivada, dividida pelo seu fatorial: $\frac{1}{0!} = 1$, $\frac{-2}{1!} = -2$ e $\frac{6}{2!} = 3$.
>
> $$
> P_2(x) = 1 - 2x + 3x^2
> $$
>
> Confira: $P_2''(x) = 6$.
