> [!definicao]
>
> Uma função é **contínua** em um ponto quando não há susto ali: o valor para onde ela **ia** é o valor que ela **tem**.

$$
\ambar{\lim_{x \to a} f(x)} = \verde{f(a)}
$$

> [!analogia] A estrada sem buraco
>
> Você dirige à noite e só vê uns metros adiante. Em uma estrada **contínua**, o que os faróis mostram é o que o carro encontra: nenhum degrau, nenhum buraco, nenhum pedaço de ponte faltando. Dá para seguir com o lápis no papel de uma ponta à outra.

```figura
titulo: As três condições, uma por uma
plano: -0.5 4.5 -0.5 5
altura: 270
passo: 1. O valor existe? Aqui não: há um buraco.
curva erro: 0.5*x+2 0 4
aberto erro: 2 3
passo: 2. O limite existe? Aqui não: há um degrau.
curva erro: 0.5*x+1 0 2
curva erro: 0.5*x+3 2 4
aberto erro: 2 2
ponto erro: 2 4
passo: 3. São iguais? Aqui não: o ponto está fora do lugar.
curva erro: 0.5*x+2 0 4
aberto erro: 2 3
ponto erro: 2 1
passo: As três valem: é contínua em 2.
curva verde: 0.5*x+2 0 4
ponto verde: 2 3
```

## O checklist

### 1. O valor existe?

$f(a)$ é um número.

### 2. O limite existe?

Os dois lados concordam.

### 3. São iguais?

$\lim_{x \to a} f(x) = f(a)$

Falhou uma, a função é **descontínua** em $a$.

## Exemplo

$$
f(x) = \begin{cases} \frac{x^2 - 9}{x - 3} & \text{se } x \neq 3 \\ 5 & \text{se } x = 3 \end{cases}
$$

```conta
O checklist em $x = 3$
f(3) = 5 | condição 1: a segunda linha da regra dá o valor. Existe
\frac{x^2 - 9}{x - 3} = \frac{\cancel{(x - 3)}(x + 3)}{\cancel{x - 3}} = x + 3 | para o limite: diferença de quadrados e corte
\lim_{x \to 3} f(x) = 3 + 3 = 6 | condição 2: existe
5 \neq 6 | condição 3 falhou: **não** é contínua em 3
```

Se a regra dissesse “6 se $x = 3$”, seria. Trocar esse número conserta a função.

## Quem é contínua sem precisar conferir

| Função | Contínua em |
| --- | --- |
| polinômios | todos os reais |
| $e^x$, $\operatorname{sen} x$, $\cos x$, $\lvert x \rvert$ | todos os reais |
| $\ln x$ | $x > 0$ |
| $\sqrt{x}$ | $x \ge 0$ |
| frações de polinômios, $\tg x$ | onde o de baixo não zera |

E as operações **preservam** a continuidade. Somar, multiplicar e compor funções contínuas dá funções contínuas. Dividir também, menos onde o denominador é zero. Então $e^{\operatorname{sen} x} + x^2$ é contínua em todo lugar, e ninguém precisa testar.

> [!sim] Por que isso é tão útil
>
> Onde a função é contínua, **limite é substituição**. Toda vez que você trocou $x$ por um número para calcular um limite, usou a continuidade.

## Emendar funções por partes

**Que $k$ torna $f$ contínua?**

$$
f(x) = \begin{cases} x^2 + k & \text{se } x \le 2 \\ 3x + 1 & \text{se } x > 2 \end{cases}
$$

Cada pedaço é um polinômio. O único lugar suspeito é a emenda, $x = 2$.

```conta
Fazer os dois lados se encontrarem
\lim_{x \to 2^-} f(x) = 2^2 + k = 4 + k | à esquerda; é também o valor $f(2)$
\lim_{x \to 2^+} f(x) = 3 \cdot 2 + 1 = 7 | à direita
4 + k = 7 | exija o acordo
k = 3 | confira: $2^2 + 3 = 7$, e $3 \cdot 2 + 1 = 7$
```

## Em um intervalo

Uma função é contínua em um intervalo quando é contínua em **cada** ponto dele. Nas pontas, vale o limite lateral do lado que existe. Dizer “contínua em $[a, b]$” parece detalhe, mas é a **exigência** dos teoremas que vêm a seguir.

> [!nao] $\frac{1}{x}$ é contínua
>
> Parece errado, por causa da parede em 0. Mas 0 **não está no domínio**. Em todos os pontos em que ela existe, é contínua. O que não se pode dizer é que ela é contínua em $[-1, 1]$.

## Indo mais fundo: contínua e muito estranha

A ideia do lápis é boa, mas engana. Considere $f(x) = x \operatorname{sen}\frac{1}{x}$, com $f(0) = 0$. Perto do zero, ela oscila **infinitas** vezes. Ninguém consegue desenhar isso. Mesmo assim, o limite em 0 existe, pelo [confronto](/conceitos/teorema-do-confronto):

```conta
Contínua em 0
\left\lvert \sen\frac{1}{x} \right\rvert \le 1 | o seno nunca passa de 1
0 \le \left\lvert x\sen\frac{1}{x} \right\rvert \le \lvert x \rvert | multiplique por $\lvert x \rvert$
\lim_{x \to 0} x\sen\frac{1}{x} = 0 | as duas de fora vão a zero
= f(0) | limite igual ao valor: é contínua
```

A definição pelo limite é mais confiável que o desenho. Ela funciona até onde a mão não chega.

## Treine

**1.** $f(x) = \frac{x + 2}{x^2 - 4}$ é contínua em quais pontos?

> [!resposta] Ver a resposta
>
> O de baixo zera quando $x^2 = 4$: em $x = 2$ e $x = -2$.
>
> É contínua em todos os outros pontos. O fator $x + 2$ se corta, mas em $x = -2$ a função continua sem existir.

**2.** $g(x) = x + 1$ se $x < 0$, e $g(x) = \cos x$ se $x \ge 0$. É contínua em 0?

> [!resposta] Ver a resposta
>
> Esquerda: $0 + 1 = 1$. Direita: $\cos 0 = 1$. Valor: $g(0) = \cos 0 = 1$.
>
> Os três iguais: **é contínua**.

**3.** Que valor dar a $\frac{\operatorname{sen} x}{x}$ em $x = 0$ para ficar contínua?

> [!resposta] Ver a resposta
>
> O valor tem de ser igual ao limite, e $\lim_{x \to 0} \frac{\operatorname{sen} x}{x} = 1$.
>
> Defina **1** em $x = 0$.
