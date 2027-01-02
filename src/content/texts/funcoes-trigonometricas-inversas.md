> [!definicao]
>
> As funções **arco seno**, **arco cosseno** e **arco tangente** fazem a pergunta ao contrário: dado o valor do seno, do cosseno ou da tangente, **qual é o ângulo**?

> [!analogia] Reconhecer pela altura
>
> Alguém diz: “estou na roda-gigante, na metade da altura máxima”. Está subindo ou descendo? Não dá para saber: são **dois** lugares por volta. Para poder responder com um só, combina-se uma regra: “considere que está sempre no lado direito”. As funções inversas trazem essa combinação de fábrica.

```figura
titulo: Um pedaço do seno e o seu espelho
plano: -2.2 2.2 -1.9 1.9
altura: igual
marcas: 1 1
passo: O seno inteiro repete alturas: não dá para voltar.
curva neutro: sen(x)
tracejado erro: -2.2 0.95 2.2 0.95
ponto erro: asen(0.95) 0.95
ponto erro: pi-asen(0.95) 0.95
passo: Fique só com o pedaço de −π/2 a π/2: cada altura aparece uma vez.
curva neutro: sen(x)
curva verde: sen(x) -pi/2 pi/2 | sen x @ 1.95 1.25
passo: Espelhe na diagonal: é o arco seno.
curva verde: sen(x) -pi/2 pi/2 | sen x @ 1.95 1.25
parametrica lilas: sen(t) t -pi/2 pi/2 | arcsen x @ 0.4 1.6
tracejado neutro: -1.7 -1.7 1.7 1.7
```

## As três perguntas

$$
\operatorname{sen} 30° = \frac{1}{2} \quad\Leftrightarrow\quad \arcsen \frac{1}{2} = 30°
$$

| Função | Entra | Sai |
| --- | --- | --- |
| $\arcsen x$ | $[-1, 1]$ | de $-\frac{\pi}{2}$ a $\frac{\pi}{2}$ |
| $\arccos x$ | $[-1, 1]$ | de $0$ a $\pi$ |
| $\arctg x$ | qualquer real | entre $-\frac{\pi}{2}$ e $\frac{\pi}{2}$ |

Em graus: o arco seno e o arco tangente ficam entre $-90°$ e $90°$ (a tangente, sem encostar nas pontas), e o arco cosseno, de $0°$ a $180°$.

O nome “arco” vem do círculo: em um raio 1, o ângulo em radianos **é** o tamanho do arco. “Arco seno de $\frac{1}{2}$” é “o arco cujo seno é $\frac{1}{2}$”.

> [!nao] O menos um da calculadora
>
> A tecla $\operatorname{sen}^{-1}$ é o arco seno, e **não** $\frac{1}{\operatorname{sen} x}$, que é a cossecante. É a mesma confusão de escrita da [função inversa](/conceitos/funcao-inversa).

## Por que cortar um pedaço

O seno repete valores para sempre, então não tem inversa. Corta-se um pedaço em que ele passa por todas as alturas **uma única vez**. A escolha é uma convenção: o pedaço mais perto do zero.

Daí vêm duas igualdades parecidas, e só uma é sempre verdadeira:

- $\operatorname{sen}(\arcsen x) = x$: **sempre**, para $x$ entre $-1$ e $1$.
- $\arcsen(\operatorname{sen} x) = x$: **só** se $x$ já estiver entre $-\frac{\pi}{2}$ e $\frac{\pi}{2}$.

Teste com $150°$: $\operatorname{sen} 150° = \frac{1}{2}$, e $\arcsen \frac{1}{2} = 30°$. Não voltou o $150°$.

## Achar o ângulo de um triângulo

Uma rampa sobe 0,5 m em 6 m de chão. Qual é a inclinação?

```conta
O ângulo da rampa
\tg\theta = \frac{0,5}{6} \approx 0,0833 | oposto sobre adjacente
\theta = \arctg 0,0833 | que ângulo tem essa tangente?
\theta \approx 0,0831 \text{ rad} \approx 4,8° | tecla da inversa; em graus, multiplique por 57,3
\tg 4,8° \approx 0,084 | prova: voltou, a menos do arredondamento
```

Em triângulos, não há susto: os ângulos agudos moram na faixa das três funções. E o arco cosseno resolve até os obtusos, porque vai a $180°$. É por isso que a lei dos cossenos nunca tem duas respostas.

## Achar todas as respostas

**Resolva $\operatorname{sen} x = 0,4$ entre $0$ e $2\pi$.**

A calculadora dá $\arcsen 0,4 \approx 0,41$. O outro ponto do círculo com a mesma altura é o espelho:

```conta
As duas respostas
x_1 = \arcsen 0,4 \approx 0,41 | o que a calculadora entrega: 1.º quadrante
x_2 = \pi - x_1 | mesma altura, do outro lado do círculo
x_2 \approx 3,14 - 0,41 = 2,73 | 2.º quadrante
\operatorname{sen} 0,41 \approx 0,40 \quad \operatorname{sen} 2,73 \approx 0,40 | prova
```

| Equação | As outras soluções |
| --- | --- |
| $\operatorname{sen} x = k$ | $\pi - x$, e mais voltas de $2\pi$ |
| $\cos x = k$ | $-x$, e mais voltas de $2\pi$ |
| $\tg x = k$ | mais meias-voltas de $\pi$ |

## A direção de um ponto

Qual é o ângulo da seta que vai da origem até $(-3, 3)$? A tentação é $\arctg \frac{3}{-3} = \arctg(-1) = -45°$. Mas a seta aponta para **cima e para a esquerda**: o certo é $135°$.

> [!atencao] A divisão apaga o quadrante
>
> $\frac{3}{-3}$ e $\frac{-3}{3}$ são o mesmo número, de setas opostas. A arco tangente só responde ângulos do lado direito. Se o $x$ do ponto é negativo, **some $180°$**.

$$
\theta = \begin{cases} \arctg \frac{y}{x}, & x > 0 \\ \arctg \frac{y}{x} + \pi, & x < 0 \end{cases}
$$

Na seta até $(-3, 3)$, o $x$ é negativo: $\arctg(-1) + 180° = -45° + 180° = 135°$.

Com $x = 0$, o ponto está em cima do eixo: $90°$ ou $-90°$.

```figura
titulo: A arco tangente achata entre dois tetos
plano: -8 8 -2.2 2.2
altura: 210
marcas: 2 1
curva verde: atan(x)
tracejado lilas: -8 pi/2 8 pi/2 | π/2 @ -6.8 1.25
tracejado lilas: -8 -pi/2 8 -pi/2 | −π/2 @ 6.8 -1.25
```

## Indo mais fundo: compor sem calculadora

**Quanto vale $\cos\left(\arcsen \frac{3}{5}\right)$?** Desenhe. O $\arcsen \frac{3}{5}$ é um ângulo com oposto 3 e hipotenusa 5. Por Pitágoras, o adjacente é $\sqrt{5^2 - 3^2} = \sqrt{16} = 4$:

$$
\cos\left(\arcsen \frac{3}{5}\right) = \frac{4}{5}
$$

O mesmo desenho, com letras, troca trigonometria por raízes:

```conta
Cosseno do arco seno
\text{oposto } x, \text{ hipotenusa } 1 | o ângulo $\arcsen x$ tem seno $\frac{x}{1}$
\text{adjacente} = \sqrt{1 - x^2} | Pitágoras
\cos(\arcsen x) = \sqrt{1 - x^2} | adjacente sobre hipotenusa 1
x = 0,6: \; \sqrt{1 - 0,36} = \sqrt{0,64} = 0,8 | com números, é o $\frac{4}{5}$ de cima
```

```conta
Seno do arco tangente
\text{oposto } x, \text{ adjacente } 1 | o ângulo $\arctg x$ tem tangente $\frac{x}{1}$
\text{hipotenusa} = \sqrt{1 + x^2} | Pitágoras
\operatorname{sen}(\arctg x) = \frac{x}{\sqrt{1 + x^2}} | oposto sobre hipotenusa
x = 2: \; \frac{2}{\sqrt{5}} \approx 0,89 | com números
```

E uma relação bonita: $\arcsen x + \arccos x = \frac{\pi}{2}$. Os dois ângulos agudos de um triângulo retângulo são complementares, e o seno de um é o cosseno do outro.

## Treine

**1.** Calcule $\arccos\left(-\dfrac{1}{2}\right)$ e $\arctg 1$.

> [!resposta] Ver a resposta
>
> O cosseno de $60°$ é $\frac{1}{2}$. Com o menos, é o suplementar: $180° - 60°$ = **$120°$**, que está entre $0°$ e $180°$.
>
> $\tg 45° = 1$, então $\arctg 1$ = **$45°$**.

**2.** Qual é o ângulo da seta até $(-1, -\sqrt{3})$, entre $0°$ e $360°$?

> [!resposta] Ver a resposta
>
> $\frac{y}{x} = \frac{-\sqrt{3}}{-1} = \sqrt{3}$, e $\arctg \sqrt{3} = 60°$.
>
> O $x$ é negativo: some $180°$.
>
> $60° + 180°$ = **$240°$**, 3º quadrante, como o ponto.

**3.** Quanto vale $\arcsen(\operatorname{sen} 200°)$?

> [!resposta] Ver a resposta
>
> $\operatorname{sen} 200° = -\operatorname{sen} 20° = \operatorname{sen}(-20°)$. Como $-20°$ está na faixa, a resposta é $-20°$.
