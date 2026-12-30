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
> Em graus, o limite daria $\frac{\pi}{180}$, um número feio que apareceria em toda derivada. É por isso que o Cálculo só trabalha com [radianos](/conceitos/radianos).

### Como encaixar

O que está **dentro** do seno precisa estar **embaixo**. Se não está, ajuste.

**$\lim_{x \to 0} \frac{\operatorname{sen} 5x}{x}$.** Falta um 5 embaixo. Multiplique em cima e embaixo por 5:

$$
5 \cdot \underbrace{\frac{\operatorname{sen} 5x}{5x}}_{\to\, 1} \;\to\; 5
$$

**$\lim_{x \to 0} \frac{\operatorname{sen} 3x}{\operatorname{sen} 7x}$.** Faça aparecer os dois:

$$
\frac{\operatorname{sen} 3x}{3x} \cdot \frac{7x}{\operatorname{sen} 7x} \cdot \frac{3x}{7x} \;\to\; 1 \cdot 1 \cdot \frac{3}{7} = \frac{3}{7}
$$

**Dois parentes** que saem dele:

$$
\lim_{x \to 0} \frac{\tg x}{x} = 1 \qquad\qquad \lim_{x \to 0} \frac{1 - \cos x}{x} = 0
$$

E o que mais cai em prova: $\lim_{x \to 0} \frac{1 - \cos x}{x^2} = \frac{1}{2}$. Multiplique pelo conjugado $1 + \cos x$ e aparece $\operatorname{sen}^2 x$.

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

**$\lim_{x \to \infty} \left(1 + \frac{3}{x}\right)^x$.** O pequeno é $\frac{3}{x}$. O inverso dele, $\frac{x}{3}$. Escreva o expoente $x$ como $\frac{x}{3} \cdot 3$:

$$
\left[\left(1 + \frac{3}{x}\right)^{\frac{x}{3}}\right]^3 \;\to\; e^3
$$

Em geral, $\left(1 + \frac{a}{x}\right)^{bx} \to e^{ab}$.

## 3. O da exponencial

$$
\lim_{x \to 0} \frac{e^x - 1}{x} = 1 \qquad\qquad \lim_{x \to 0} \frac{a^x - 1}{x} = \ln a
$$

Ele diz que $e^x$, ao sair do zero, cresce com **inclinação exatamente 1**. É essa a propriedade que faz do $e$ a base preferida do Cálculo.

**$\lim_{x \to 0} \frac{e^{4x} - 1}{x} = 4$**, com o mesmo ajuste do seno.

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

$$
\frac{\operatorname{sen} x}{2} \le \frac{x}{2} \le \frac{\operatorname{sen} x}{2\cos x}
$$

Divida tudo por $\frac{\operatorname{sen} x}{2}$ e inverta as frações, o que inverte as desigualdades:

$$
\cos x \le \frac{\operatorname{sen} x}{x} \le 1
$$

Quando $x \to 0$, o cosseno vai para 1. O outro lado já é 1. Pelo [confronto](/conceitos/teorema-do-confronto), o do meio vai para **1**.

## Treine

**1.** $\lim_{x \to 0} \frac{\operatorname{sen} 8x}{2x}$

> [!resposta] Ver a resposta
>
> $\frac{8}{2} \cdot \frac{\operatorname{sen} 8x}{8x} \to 4$.

**2.** $\lim_{x \to \infty} \left(1 - \frac{2}{x}\right)^x$

> [!resposta] Ver a resposta
>
> O número que divide é $-2$: $e^{-2} \approx 0,135$.

**3.** $\lim_{x \to 0} \frac{\tg 4x}{\operatorname{sen} 2x}$

> [!resposta] Ver a resposta
>
> Cada um se comporta como o que está dentro: $\frac{4x}{2x} = 2$.
