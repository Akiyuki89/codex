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

### 1. Substitua

$\frac{0}{0}$: pode usar.

### 2. Derive em cima

$3\cos 3x$

### 3. Derive embaixo

$1 + 0,6x$

### 4. Substitua de novo

$\frac{3}{1} = 3$

> [!nao] Não é a regra do quociente
>
> Aqui se deriva em cima e embaixo, **cada um por si**. Nada de $f'g - fg'$.

## Repetir

**$\lim_{x \to 0} \frac{e^x - 1 - x}{x^2}$.** Dá $\frac{0}{0}$. Uma vez: $\frac{e^x - 1}{2x}$, ainda $\frac{0}{0}$. Outra vez: $\frac{e^x}{2} \to \frac{1}{2}$.

> [!atencao] Confira a cada volta
>
> $\lim_{x \to 0} \frac{x^2 + 1}{x + 1} = 1$, por substituição. Quem aplica a regra sem olhar obtém $\frac{2x}{1} = 0$. Errado. Sem indeterminação, a regra **mente**.

## No infinito: quem cresce mais

$$
\lim_{x \to \infty} \frac{\ln x}{x} = \lim_{x \to \infty} \frac{\frac{1}{x}}{1} = 0 \qquad\qquad \lim_{x \to \infty} \frac{x^2}{e^x} = \lim_{x \to \infty} \frac{2x}{e^x} = \lim_{x \to \infty} \frac{2}{e^x} = 0
$$

Com $x^{100}$ seriam cem voltas, e o fim é igual: a exponencial vence. É a prova da [corrida dos gigantes](/conceitos/crescimento-qual-funcao-vence).

## As outras indeterminações

Transforme em fração primeiro.

**$0 \cdot \infty$.** $\lim_{x \to 0^+} x\ln x$. Passe o $x$ para baixo, invertido:

$$
\frac{\ln x}{\frac{1}{x}} \;\to\; \frac{\frac{1}{x}}{-\frac{1}{x^2}} = -x \;\to\; 0
$$

**$\infty - \infty$.** Junte as frações e veja se deu $\frac{0}{0}$.

**$0^0$, $1^\infty$, $\infty^0$.** Tire o logaritmo. $\lim_{x \to 0^+} x^x$: o logaritmo é $x\ln x$, que acabou de dar 0. Então o limite é $e^0 = 1$.

> [!sim] Escolha bem quem desce
>
> Em $x\ln x$, descer o logaritmo daria $\frac{x}{1/\ln x}$, e a derivada pioraria. Desça o que fica **mais simples** ao derivar.

## Quando ela não ajuda

- **Anda em círculos:** $\frac{\sqrt{x^2 + 1}}{x}$ no infinito. Derivando, inverte e volta. Divida por $x$ e acabou: 1.
- **O novo limite não existe:** $\frac{x + \operatorname{sen} x}{x} \to 1$. Mas a divisão das derivadas é $1 + \cos x$, que oscila. A regra **não conclui nada**. Não quer dizer que o limite original não exista.
- **Há um caminho mais curto:** fatorar $\frac{x^2 - 9}{x - 3}$ leva uma linha.

## Indo mais fundo: por que funciona

Em $\frac{0}{0}$, com $f(a) = g(a) = 0$, divida em cima e embaixo por $x - a$:

$$
\frac{f(x)}{g(x)} = \frac{\;\frac{f(x) - f(a)}{x - a}\;}{\;\frac{g(x) - g(a)}{x - a}\;} \;\to\; \frac{f'(a)}{g'(a)}
$$

Os quocientes de cima e de baixo **são** as derivadas. A prova completa, para os casos em que $g'(a) = 0$, usa uma versão do [valor médio](/conceitos/teorema-do-valor-medio).

E o nome é de quem **pagou** por ela. O marquês de L'Hôpital, nobre francês, contratou o matemático Johann Bernoulli para lhe ensinar Cálculo e lhe ceder descobertas. Em 1696, publicou o primeiro livro-texto da matéria, com a regra dentro. Depois da morte do marquês, Bernoulli reclamou a autoria. As cartas, publicadas no século XX, deram razão a ele.

## Treine

**1.** $\lim_{x \to 1} \frac{\ln x}{x - 1}$

> [!resposta] Ver a resposta
>
> $\frac{0}{0}$. Derivando: $\frac{1/x}{1} \to 1$.

**2.** $\lim_{x \to \infty} \frac{5x^2 + 1}{e^{2x}}$

> [!resposta] Ver a resposta
>
> $\frac{10x}{2e^{2x}} \to \frac{10}{4e^{2x}} \to 0$.

**3.** $\lim_{x \to 0} \frac{\cos x}{x + 2}$: dá para usar L'Hôpital?

> [!resposta] Ver a resposta
>
> Não. É $\frac{1}{2}$ direto, sem indeterminação.
