> [!definicao]
>
> Se $\frac{f(x)}{g(x)}$ dá $\frac{0}{0}$ ou $\frac{\infty}{\infty}$, o limite é o mesmo da divisão das **derivadas**, quando este existe ou é infinito:

$$
\lim_{x \to a} \frac{\verde{f(x)}}{\lilas{g(x)}} = \lim_{x \to a} \frac{\verde{f'(x)}}{\lilas{g'(x)}}
$$

> [!analogia] Dois corredores na linha de chegada
>
> Os dois chegam ao zero **juntos**. Pelas posições, 0 e 0, não dá para comparar. Então olhe as **velocidades**. Se um chega a 6 m/s e o outro a 2, um pouquinho antes da linha a distância que faltava ao primeiro era o **triplo** da do segundo. Quando as posições empatam em zero, quem decide são as velocidades.

```figura
titulo: Perto do zero, cada curva vira a sua tangente
plano: -1.6 1.6 -3 3
altura: 270
curva verde: sen(3*x) -1 1
curva lilas: x+0.3*x^2 -1.6 1.6
passo: As duas passam pelo mesmo zero: 0/0.
ponto ambar: 0 0
passo: Uma chega com inclinação 3, a outra com 1. A divisão vai para 3/1.
ponto ambar: 0 0
tracejado verde: -0.9 -2.7 0.9 2.7
tracejado lilas: -1.5 -1.5 1.5 1.5
```

## Usar

**$\lim_{x \to 0} \frac{\operatorname{sen} 3x}{x + 0,3x^2}$.**

```conta
Conferir, derivar cada um, substituir
\frac{\sen 0}{0 + 0} = \frac{0}{0} | substitua: é indeterminado, pode usar
(\sen 3x)' = 3\cos 3x | derive o de cima, com cadeia
(x + 0,3x^2)' = 1 + 0,6x | derive o de baixo, sozinho
\lim_{x \to 0} \frac{3\cos 3x}{1 + 0,6x} | monte a divisão nova
= \frac{3 \cdot 1}{1 + 0} = 3 | substitua: $\cos 0 = 1$
\frac{\sen 0,03}{0,01 + 0,00003} = 2,9906 | confira em $x = 0,01$
```

> [!nao] Não é a regra do quociente
>
> Aqui se deriva em cima e embaixo, **cada um por si**. Nada de $f'g - fg'$.

## Repetir

**$\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$.**

```conta
Duas voltas
\frac{e^0 - 1 - 0}{0} = \frac{0}{0} | primeira conferência: pode
\frac{(e^x - 1 - x)'}{(x^2)'} = \frac{e^x - 1}{2x} | derive cada um
\frac{e^0 - 1}{0} = \frac{0}{0} | segunda conferência: ainda é indeterminado, pode de novo
\frac{(e^x - 1)'}{(2x)'} = \frac{e^x}{2} | derive cada um outra vez
\to \frac{e^0}{2} = \frac{1}{2} | agora substitui: pare aqui
```

> [!atencao] Confira a cada volta
>
> $\lim_{x \to 0} \frac{x^2 + 1}{x + 1} = 1$, por substituição. Quem aplica a regra sem olhar obtém $\frac{2x}{1} = 0$. Errado. Sem indeterminação, a regra **mente**.

## No infinito: quem cresce mais

```conta
O logaritmo contra $x$
\frac{\ln x}{x} \to \frac{\infty}{\infty} | pode usar
\frac{(\ln x)'}{(x)'} = \frac{\frac{1}{x}}{1} = \frac{1}{x} | derive cada um
\to 0 | 1 dividido por gigante: o $x$ vence
\frac{\ln 1.000}{1.000} = 0,0069 | confira em $x = 1.000$
```

```conta
$x^2$ contra a exponencial
\frac{x^2}{e^x} \to \frac{\infty}{\infty} | pode usar
\frac{2x}{e^x} \to \frac{\infty}{\infty} | o expoente de $x$ caiu para 1; a exponencial não mudou
\frac{2}{e^x} | de novo: agora em cima só há um número
\to 0 | a exponencial vence
```

Com $x^{100}$ seriam cem voltas, e o fim é igual: a exponencial vence. É a prova da [corrida dos gigantes](/conceitos/crescimento-qual-funcao-vence).

## As outras indeterminações

Transforme em fração primeiro.

**$0 \cdot \infty$.** $\lim_{x \to 0^+} x\ln x$. Passe o $x$ para baixo, invertido:

```conta
Calcular $\lim_{x \to 0^+} x\ln x$
0 \cdot (-\infty) | ainda não é fração: a regra não se aplica
x\ln x = \frac{\ln x}{\frac{1}{x}} | multiplicar por $x$ é dividir por $\frac{1}{x}$. Agora é $\frac{-\infty}{\infty}$
\frac{(\ln x)'}{(x^{-1})'} = \frac{\frac{1}{x}}{-\frac{1}{x^2}} | derive cada um
= \frac{1}{x} \cdot (-x^2) = -x | dividir é multiplicar pelo inverso
\to 0 | confira: $0,001 \cdot \ln 0,001 = -0,0069$
```

**$\infty - \infty$.** Junte as frações e veja se deu $\frac{0}{0}$.

```conta
Calcular $\lim_{x \to 0^+} \left(\frac{1}{x} - \frac{1}{e^x - 1}\right)$
\frac{1}{x} - \frac{1}{e^x - 1} = \frac{e^x - 1 - x}{x(e^x - 1)} | mesmo denominador: agora é $\frac{0}{0}$
\frac{e^x - 1}{(e^x - 1) + xe^x} | derive cada um; embaixo, regra do produto. Ainda $\frac{0}{0}$
\frac{e^x}{e^x + e^x + xe^x} = \frac{1}{2 + x} | derive outra vez e corte $e^x$
\to \frac{1}{2} | substitua
```

**$0^0$, $1^\infty$, $\infty^0$.** Tire o logaritmo. $\lim_{x \to 0^+} x^x$: o logaritmo é $x\ln x$, que acabou de dar 0. Então o limite é $e^0 = 1$.

> [!sim] Escolha bem quem desce
>
> Em $x\ln x$, descer o logaritmo daria $\frac{x}{1/\ln x}$, e a derivada pioraria. Desça o que fica **mais simples** ao derivar.

## Quando ela não ajuda

- **Anda em círculos:** $\frac{\sqrt{x^2 + 1}}{x}$ no infinito. Derivando, vira $\frac{x}{\sqrt{x^2 + 1}}$, que é ela de cabeça para baixo. De novo, volta. Divida por $x$: $\sqrt{1 + \frac{1}{x^2}} \to 1$.
- **O novo limite não existe:** $\frac{x + \operatorname{sen} x}{x} \to 1$. Mas a divisão das derivadas é $1 + \cos x$, que oscila. A regra **não conclui nada**. Não quer dizer que o limite original não exista.
- **Há um caminho mais curto:** fatorar $\frac{x^2 - 9}{x - 3}$ leva uma linha.

## Indo mais fundo: por que funciona

Em $\frac{0}{0}$, com $f(a) = g(a) = 0$, divida em cima e embaixo por $x - a$:

```conta
De onde vem a regra
\frac{f(x)}{g(x)} = \frac{f(x) - f(a)}{g(x) - g(a)} | $f(a)$ e $g(a)$ são zero: tirá-los não muda nada
= \frac{\;\frac{f(x) - f(a)}{x - a}\;}{\;\frac{g(x) - g(a)}{x - a}\;} | divida em cima e embaixo por $x - a$
\to \frac{f'(a)}{g'(a)} | cada pedaço é a definição de uma derivada
```

Os quocientes de cima e de baixo **são** as derivadas. A prova completa, para os casos em que $g'(a) = 0$, usa uma versão do [valor médio](/conceitos/teorema-do-valor-medio).

E o nome é de quem **pagou** por ela. O marquês de L'Hôpital, nobre francês, contratou o matemático Johann Bernoulli para lhe ensinar Cálculo e lhe ceder descobertas. Em 1696, publicou o primeiro livro-texto da matéria, com a regra dentro. Depois da morte do marquês, Bernoulli reclamou a autoria. As cartas, publicadas no século XX, deram razão a ele.

## Treine

**1.** $\lim_{x \to 1} \frac{\ln x}{x - 1}$

> [!resposta] Ver a resposta
>
> $\frac{\ln 1}{1 - 1} = \frac{0}{0}$: pode. Derive cada um: $(\ln x)' = \frac{1}{x}$ e $(x - 1)' = 1$.
>
> $$
> \frac{\frac{1}{x}}{1} = \frac{1}{x} \to \frac{1}{1} = 1
> $$

**2.** $\lim_{x \to \infty} \frac{5x^2 + 1}{e^{2x}}$

> [!resposta] Ver a resposta
>
> $\frac{\infty}{\infty}$: pode. Uma vez: $\frac{10x}{2e^{2x}}$, ainda $\frac{\infty}{\infty}$.
>
> Outra vez: $\frac{10}{4e^{2x}}$. Número sobre gigante: **0**.

**3.** $\lim_{x \to 0} \frac{\cos x}{x + 2}$: dá para usar L'Hôpital?

> [!resposta] Ver a resposta
>
> Não. Substitua: $\frac{\cos 0}{0 + 2} = \frac{1}{2}$. Não há indeterminação, e **$\frac{1}{2}$** é a resposta.
>
> Quem usasse a regra acharia $\frac{-\operatorname{sen} 0}{1} = 0$, errado.
