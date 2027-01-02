> [!definicao]
>
> O **método de Newton** acha uma raiz de $f(x) = 0$ por **chutes que melhoram**. A cada passo, siga a reta tangente até o eixo:

$$
x_{\text{novo}} = x - \frac{f(x)}{f'(x)}
$$

> [!analogia] O escorregador
>
> Você está em cima da curva e quer chegar ao chão, o eixo. Escorregue em **linha reta**, pela tangente. Você cai em um ponto do eixo, que não é a raiz, mas está mais perto. Suba até a curva bem ali e escorregue de novo. Em três ou quatro escorregadas, chegou.

```figura
titulo: Três escorregadas até a raiz de x² − 2
plano: 0.8 3.4 -2 9
altura: 290
curva neutro: x^2-2
passo: Chute inicial: 3. Suba até a curva.
ponto ambar: 3 0 | 3 @ 3 -0.9
tracejado neutro: 3 0 3 7
ponto verde: 3 7
passo: Siga a tangente: ela corta o eixo em 1,83.
ponto ambar: 3 0 | 3 @ 3 -0.9
ponto verde: 3 7
segmento verde: 3 7 11/6 0
ponto ambar: 11/6 0 | 1,83 @ 1.95 -0.9
passo: De novo: 1,46. Já está perto de 1,414.
segmento neutro: 3 7 11/6 0
segmento verde: 11/6 1.361 1.4621 0
ponto verde: 11/6 1.361
ponto ambar: 1.4621 0 | 1,46 @ 1.5 -0.9
```

## De onde vem a fórmula

É a [aproximação linear](/conceitos/aproximacao-linear) igualada a zero.

```conta
Onde a tangente corta o eixo
y = f(x_0) + f'(x_0)(x - x_0) | a tangente no ponto $x_0$
0 = f(x_0) + f'(x_0)(x - x_0) | no eixo, a altura é zero
f'(x_0)(x - x_0) = -f(x_0) | passe a altura para o outro lado
x - x_0 = -\frac{f(x_0)}{f'(x_0)} | divida pela inclinação, que não pode ser zero
x = x_0 - \frac{f(x_0)}{f'(x_0)} | o próximo chute
```

## Usar: a raiz de 2

$f(x) = x^2 - 2$ e $f'(x) = 2x$. Então:

```conta
Arrumar a fórmula
x - \frac{x^2 - 2}{2x} = \frac{2x^2 - x^2 + 2}{2x} | mesmo denominador; o menos pega os dois
= \frac{x^2 + 2}{2x} | junte
= \frac{1}{2}\left(x + \frac{2}{x}\right) | separe: a média entre $x$ e $\frac{2}{x}$
```

```conta
Duas voltas, começando em 1,5
\frac{2}{1,5} = 1,33333 | o par do chute
\frac{1,5 + 1,33333}{2} = 1,41667 | primeira volta: a média
\frac{2}{1,41667} = 1,41176 | o par do novo chute
\frac{1,41667 + 1,41176}{2} = 1,41422 | segunda volta
1,41422^2 = 2,00002 | ao quadrado, quase 2
```

| Passo | $x$ | Casas certas |
| --- | --- | --- |
| 0 | $1,5$ | 0 |
| 1 | $1,41667$ | 2 |
| 2 | $1,4142157$ | 5 |
| 3 | $1,41421356237$ | 11 |

As casas certas **dobram** a cada volta. A [bissecção](/conceitos/teorema-do-valor-intermediario) precisaria de quase 40 cortes para o mesmo.

> [!sim] É o método da Babilônia
>
> “Tire a média entre o chute e 2 dividido pelo chute.” Se o chute é grande demais, o outro é pequeno demais, e a média acerta. Essa receita é conhecida há milênios.

## Uma equação sem fórmula

**$\cos x = x$.** $f(x) = \cos x - x$ e $f'(x) = -\operatorname{sen} x - 1$. Começando em 1:

```conta
Três voltas a partir de 1
f(1) = 0,5403 - 1 = -0,4597 | a altura no chute, com $\cos 1 = 0,5403$
f'(1) = -0,8415 - 1 = -1,8415 | a inclinação, com $\operatorname{sen} 1 = 0,8415$
1 - \frac{-0,4597}{-1,8415} = 1 - 0,2496 = 0,7504 | primeira volta
0,7504 - \frac{-0,0190}{-1,6819} = 0,7391 | segunda: $\cos 0,7504 = 0,7314$ e $\operatorname{sen} 0,7504 = 0,6819$
0,739085 | terceira, e a quarta não muda mais: é a resposta, com 6 casas
```

## Quando parar

Pare quando dois chutes seguidos **coincidirem** nas casas que você quer. Depois, substitua na equação e confira se dá quase zero.

## Quando dá errado

```figura
titulo: Dois jeitos de se perder
plano: -3 3 -3 5
altura: 270
passo: Tangente deitada: nunca chega ao eixo.
curva neutro: 0.5*x^2-1
ponto erro: 0 -1
curva erro: -1
passo: Um ciclo: 0 manda para 1, e 1 manda de volta para 0.
curva neutro: x^3-2*x+2 -2.2 2
segmento erro: 0 2 1 0
segmento lilas: 1 1 0 0
ponto erro: 0 2
ponto lilas: 1 1
```

- **Derivada zero ou quase:** o próximo chute vai parar muito longe.
- **Ciclo:** em $x^3 - 2x + 2$, começar em 0 fica pulando entre 0 e 1 para sempre.
- **Raiz errada:** com várias raízes, o chute decide a qual você chega.
- **Não há raiz:** o método não avisa. Ele se debate.

> [!sim] Combine os dois
>
> Use o [valor intermediário](/conceitos/teorema-do-valor-intermediario) para garantir que a raiz existe e achar um intervalo pequeno. Depois, Newton, para a precisão.

> [!nao] Trocar f por f' na fração
>
> É $\frac{f}{f'}$: altura dividida por inclinação dá **quanto andar para o lado**. Pense no triângulo do escorregador.

## Indo mais fundo: por que as casas dobram

Perto da raiz $r$, o erro do próximo passo é, aproximadamente:

$$
\text{erro}_{\text{novo}} \approx \frac{f''(r)}{2f'(r)} \cdot \text{erro}^2
$$

Para $x^2 - 2$, a fração da frente vale $\frac{2}{2 \cdot 2\sqrt{2}} \approx 0,35$. O chute $1,41667$ erra $0,00245$, e a conta prevê $0,35 \cdot 0,00245^2 \approx 0,0000021$. O chute seguinte, $1,4142157$, erra exatamente isso.

O erro vai ao **quadrado**. $0,01$ vira $0,0001$, que vira $0,00000001$. Em cada volta, o número de zeros depois da vírgula dobra. Isso se chama **convergência quadrática**.

Se o chute inicial é decisivo, uma pergunta natural é: quais chutes levam a qual raiz? Para $x^3 = 1$ com [números complexos](/conceitos/numeros-complexos), há três raízes. Pinte cada ponto do plano com a cor da raiz a que ele chega. As fronteiras entre as cores formam um desenho **infinitamente** detalhado, um fractal. Perto delas, um milionésimo de diferença no chute muda o destino. Uma conta simples, repetida, esconde um caos.

## Treine

**1.** Faça um passo para $\sqrt{10}$, começando em 3.

> [!resposta] Ver a resposta
>
> $f = x^2 - 10$ e $f' = 2x$. Em 3: $f(3) = -1$ e $f'(3) = 6$.
>
> $3 - \frac{-1}{6} = 3 + 0,1667$ = **3,1667**. O exato é $3,1623$.

**2.** Monte a fórmula para a raiz cúbica de 5.

> [!resposta] Ver a resposta
>
> $f = x^3 - 5$ e $f' = 3x^2$:
>
> $$
> x - \frac{x^3 - 5}{3x^2} = \frac{3x^3 - x^3 + 5}{3x^2} = \frac{2x + \frac{5}{x^2}}{3}
> $$
>
> Começando em 2: $\frac{4 + 1,25}{3} = 1,75$. O exato é $1,71$.

**3.** Por que não começar em $x = 0$ para $x^2 - 2$?

> [!resposta] Ver a resposta
>
> $f'(0) = 2 \cdot 0 = 0$: a conta pediria $\frac{-2}{0}$, que não existe.
>
> No desenho, a tangente em 0 é deitada e nunca chega ao eixo.
