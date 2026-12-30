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

Derive $x^3$ três vezes: $3x^2$, $6x$, **6**. Sobrou $3! = 6$. Para que a terceira derivada do polinômio seja $f'''(a)$, e não seis vezes isso, divida por $6$. O fatorial **desfaz** os números que as derivadas fazem cair.

## Usar

**$f(x) = e^x$, em torno de 0, grau 3.**

### 1. Derive

$e^x$, sempre $e^x$

### 2. No centro

$f = f' = f'' = f''' = 1$

### 3. Divida pelos fatoriais

$1,\; 1,\; \frac{1}{2},\; \frac{1}{6}$

### 4. Monte

$1 + x + \frac{x^2}{2} + \frac{x^3}{6}$

Teste em $x = 0,5$: o polinômio dá $1,6458$, e o exato é $1,6487$.

## Longe do zero

**$\sqrt{x}$ em torno de 4, grau 2.** $f(4) = 2$, $f'(4) = \frac{1}{4}$, $f''(4) = -\frac{1}{32}$:

$$
P_2(x) = 2 + \frac{x - 4}{4} - \frac{(x - 4)^2}{64}
$$

$\sqrt{5} \approx 2 + 0,25 - 0,015625 = 2,2344$. O exato é $2,2361$. Só com a reta seria $2,25$.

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

Funções pares só têm potências pares; ímpares, só ímpares.

> [!nao] Escrever x no lugar de (x − a)
>
> Em torno de 4, as potências são de $(x - 4)$. Com $x$ puro, o polinômio copia o ponto errado.

> [!nao] Substituir x antes da hora
>
> As derivadas se calculam **no centro** $a$. O $x$ fica livre.

> [!atencao] Polinômio de polinômio
>
> O Taylor de grau 3 de um polinômio de grau 3 é ele **mesmo**, reescrito em torno de $a$.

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
> $(x - 1) - \frac{(x - 1)^2}{2}$.

**2.** Estime $\cos(0,2)$ com grau 2.

> [!resposta] Ver a resposta
>
> $1 - 0,02 = 0,98$. O exato é $0,98007$.

**3.** $f(0) = 1$, $f'(0) = -2$, $f''(0) = 6$. Escreva $P_2$.

> [!resposta] Ver a resposta
>
> $1 - 2x + 3x^2$.
