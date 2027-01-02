> [!definicao]
>
> Os **limites fundamentais** são três indeterminações famosas. Fatorar não resolve nenhuma delas. Aprenda os três resultados, e eles resolvem uma família enorme de outros limites.

$$
\lim_{x \to 0} \frac{\operatorname{sen} x}{x} = 1 \qquad \lim_{x \to \infty} \left(1 + \frac{1}{x}\right)^x = e \qquad \lim_{x \to 0} \frac{e^x - 1}{x} = 1
$$

> [!analogia] Chaves-mestras
>
> Um chaveiro tem centenas de chaves e, no bolso, três **chaves-mestras**. Quando a porta é difícil, ele não fabrica uma chave nova: gira um pouco a mestra até encaixar. Com estes limites é igual. O trabalho é fazer a sua expressão **ficar com a cara** de um dos três.

```figura
titulo: Perto de zero, sen x e x são quase iguais
plano: -pi pi -2.2 2.2
altura: 260
marcas: pi/2 1
passo: O seno e a reta y = x. No meio, um cobre o outro.
curva verde: sen(x)
curva lilas: x -2.2 2.2
texto lilas: 1.5 2 | x
texto verde: 2.3 1.1 | sen x
passo: A divisão dos dois: um buraco em zero, na altura 1.
curva ambar: sen(x)/x -pi -0.01
curva ambar: sen(x)/x 0.01 pi
aberto ambar: 0 1 | 1 @ 0.3 1.3
```

## 1. O do seno

Calcule $\operatorname{sen} x$, em radianos, e divida por $x$:

| $x$ | $0,5$ | $0,1$ | $0,01$ |
| --- | --- | --- | --- |
| divisão | $0,9589$ | $0,9983$ | $0,99998$ |

**Por que é 1?** No círculo de raio 1, o seno é a **altura** do ponto, e $x$ é o **arco** até ele. Em um arquinho minúsculo, subir reto e subir pela curva dá quase no mesmo.

> [!atencao] Só em radianos
>
> Em graus, $x°$ são $\frac{\pi x}{180}$ radianos, e o limite daria $\frac{\pi}{180} \approx 0,0175$, um número feio que apareceria em toda derivada. É por isso que o Cálculo só trabalha com [radianos](/conceitos/radianos).

### Como encaixar

O que está **dentro** do seno precisa estar **embaixo**. Se não está, ajuste.

**$\lim_{x \to 0} \frac{\operatorname{sen} 5x}{x}$.**

```conta
Fazer aparecer o 5
\frac{\sen 5x}{x} = \frac{5\sen 5x}{5x} | falta um 5 embaixo: multiplique em cima e embaixo por 5
= 5 \cdot \frac{\sen 5x}{5x} | o de dentro do seno agora é igual ao de baixo
\to 5 \cdot 1 = 5 | quando $x \to 0$, $5x \to 0$ também: é o limite fundamental
```

**$\lim_{x \to 0} \frac{\operatorname{sen} 3x}{\operatorname{sen} 7x}$.**

```conta
Ajustar os dois senos
\frac{\sen 3x}{\sen 7x} = \frac{\sen 3x}{3x} \cdot \frac{7x}{\sen 7x} \cdot \frac{3x}{7x} | ponha e tire $3x$ e $7x$: multiplique e veja que tudo cancela
\frac{\sen 3x}{3x} \to 1 \qquad \frac{7x}{\sen 7x} \to 1 | o segundo é o limite fundamental de cabeça para baixo: $\frac{1}{1}$
\frac{3x}{7x} = \frac{3}{7} | o $x$ cancela
\to 1 \cdot 1 \cdot \frac{3}{7} = \frac{3}{7} | produto dos limites
```

**Dois parentes** que saem dele:

$$
\lim_{x \to 0} \frac{\tg x}{x} = 1 \qquad\qquad \lim_{x \to 0} \frac{1 - \cos x}{x} = 0
$$

```conta
De onde vem o da tangente
\frac{\tg x}{x} = \frac{\sen x}{x \cdot \cos x} | tangente é seno sobre cosseno
= \frac{\sen x}{x} \cdot \frac{1}{\cos x} | separe em dois fatores
\to 1 \cdot \frac{1}{1} = 1 | $\cos 0 = 1$
```

E o que mais cai em prova:

```conta
$\lim_{x \to 0} \frac{1 - \cos x}{x^2} = \frac{1}{2}$
\frac{1 - \cos x}{x^2} \cdot \frac{1 + \cos x}{1 + \cos x} = \frac{1 - \cos^2 x}{x^2(1 + \cos x)} | multiplique pelo conjugado
= \frac{\sen^2 x}{x^2(1 + \cos x)} | $1 - \cos^2 x = \operatorname{sen}^2 x$
= \left(\frac{\sen x}{x}\right)^2 \cdot \frac{1}{1 + \cos x} | separe
\to 1^2 \cdot \frac{1}{1 + 1} = \frac{1}{2} | limite fundamental e $\cos 0 = 1$
\frac{1 - \cos x}{x} = x \cdot \frac{1 - \cos x}{x^2} \to 0 \cdot \frac{1}{2} = 0 | e daqui sai o segundo parente
```

> [!nao] $\operatorname{sen} 5x$ não é $5 \operatorname{sen} x$
>
> O 5 não sai do seno. Ele aparece porque você **multiplicou e dividiu** por 5, com o seno intacto.

> [!nao] Confira para onde x vai
>
> $\lim_{x \to \infty} \frac{\operatorname{sen} x}{x}$ é **0**, pelo confronto. O limite fundamental vale só quando o de dentro vai a **zero**.

## 2. O do número e

$$
\lim_{x \to \infty} \left(1 + \frac{1}{x}\right)^x = e \approx 2,71828
$$

É a [indeterminação](/conceitos/indeterminacoes) $1^\infty$ mais famosa. Aparece quando algo cresce um pouquinho, muitas vezes: juros compostos a cada instante, bactérias, radioatividade.

### Como encaixar

A forma é $(1 + \text{pequeno})^{\text{o inverso do pequeno}}$.

**$\lim_{x \to \infty} \left(1 + \frac{3}{x}\right)^x$.**

```conta
Montar o inverso no expoente
\text{pequeno} = \frac{3}{x} \qquad \text{inverso} = \frac{x}{3} | o expoente precisa ser o inverso do pequeno
x = \frac{x}{3} \cdot 3 | escreva o expoente assim: não mudou nada
\left[\left(1 + \frac{3}{x}\right)^{\frac{x}{3}}\right]^3 | potência de potência: multiplica os expoentes
\to e^3 \approx 20,09 | o colchete vai para $e$, e sobra o cubo
```

Em geral, $\left(1 + \frac{a}{x}\right)^{bx} \to e^{ab}$.

## 3. O da exponencial

$$
\lim_{x \to 0} \frac{e^x - 1}{x} = 1 \qquad\qquad \lim_{x \to 0} \frac{a^x - 1}{x} = \ln a
$$

Ele diz que $e^x$, ao sair do zero, cresce com **inclinação exatamente 1**. É essa a propriedade que faz do $e$ a base preferida do Cálculo.

```conta
De onde vem o da exponencial
u = e^x - 1 \Rightarrow x = \ln(1 + u) | dê um nome ao de cima; quando $x \to 0$, $u \to 0$
\frac{e^x - 1}{x} = \frac{u}{\ln(1 + u)} = \frac{1}{\frac{1}{u}\ln(1 + u)} | troque e divida em cima e embaixo por $u$
= \frac{1}{\ln(1 + u)^{\frac{1}{u}}} | o que multiplica o logaritmo sobe para o expoente
\to \frac{1}{\ln e} = 1 | $(1 + \text{pequeno})^{\text{inverso}}$ vai para $e$, e $\ln e = 1$
```

```conta
E com outra base
a^x = e^{x\ln a} | todo número positivo é $e$ elevado ao seu logaritmo
\frac{a^x - 1}{x} = \ln a \cdot \frac{e^{x\ln a} - 1}{x\ln a} | multiplique e divida por $\ln a$
\to \ln a \cdot 1 = \ln a | o pedaço da direita é o limite de cima
```

O mesmo ajuste do seno resolve $\lim_{x \to 0} \frac{e^{4x} - 1}{x}$: escreva $4 \cdot \frac{e^{4x} - 1}{4x}$, que vai para $4 \cdot 1 = 4$.

## Indo mais fundo: a prova do seno, com um desenho

Compare três regiões no círculo de raio 1, para um ângulo $x$ agudo:

```figura
titulo: Triângulo, fatia, triângulo maior
plano: -0.15 1.6 -0.15 1.15
altura: igual
eixos: nenhum
arco neutro: 0 0 1 0 75
segmento neutro: 0 0 1.1 0
passo: Triângulo de dentro: área sen x / 2.
poligono verde: 0 0 1 0 cos(0.8) sen(0.8)
passo: A fatia do círculo é um pouco maior: área x / 2.
poligono lilas: 0 0 1 0 cos(0.1) sen(0.1) cos(0.2) sen(0.2) cos(0.3) sen(0.3) cos(0.4) sen(0.4) cos(0.5) sen(0.5) cos(0.6) sen(0.6) cos(0.7) sen(0.7) cos(0.8) sen(0.8)
passo: O triângulo de fora é o maior: área tg x / 2.
poligono ambar: 0 0 1 0 1 tan(0.8)
```

```conta
Das áreas até o limite
\frac{\sen x}{2} \le \frac{x}{2} \le \frac{\tg x}{2} | triângulo de dentro, fatia, triângulo de fora
\sen x \le x \le \frac{\sen x}{\cos x} | multiplique tudo por 2
1 \le \frac{x}{\sen x} \le \frac{1}{\cos x} | divida por $\operatorname{sen} x$, que é positivo
\cos x \le \frac{\sen x}{x} \le 1 | inverta as frações: as desigualdades também viram
1 \le \lim_{x \to 0} \frac{\sen x}{x} \le 1 | $\cos x \to 1$: os dois muros se fecham em 1
```

Com $x = 0,1$: $\cos 0,1 = 0,9950$, e $0,9950 \le 0,9983 \le 1$.

Quando $x \to 0$, o cosseno vai para 1. O outro lado já é 1. Pelo [confronto](/conceitos/teorema-do-confronto), o do meio vai para **1**.

## Treine

**1.** $\lim_{x \to 0} \frac{\operatorname{sen} 8x}{2x}$

> [!resposta] Ver a resposta
>
> Falta o 8 embaixo. Multiplique e divida por 8:
>
> $$
> \frac{\operatorname{sen} 8x}{2x} = \frac{8}{2} \cdot \frac{\operatorname{sen} 8x}{8x} \to 4 \cdot 1 = 4
> $$

**2.** $\lim_{x \to \infty} \left(1 - \frac{2}{x}\right)^x$

> [!resposta] Ver a resposta
>
> O pequeno é $-\frac{2}{x}$, e o inverso dele é $-\frac{x}{2}$. Escreva $x = -\frac{x}{2} \cdot (-2)$:
>
> $$
> \left[\left(1 - \frac{2}{x}\right)^{-\frac{x}{2}}\right]^{-2} \to e^{-2} \approx 0,135
> $$

**3.** $\lim_{x \to 0} \frac{\tg 4x}{\operatorname{sen} 2x}$

> [!resposta] Ver a resposta
>
> Ponha o de dentro embaixo de cada um:
>
> $$
> \frac{\tg 4x}{4x} \cdot \frac{2x}{\operatorname{sen} 2x} \cdot \frac{4x}{2x} \to 1 \cdot 1 \cdot 2 = 2
> $$
