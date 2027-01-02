> [!definicao]
>
> As **propriedades das integrais** são regras para reorganizar a conta sem mudar o resultado. As duas primeiras valem para toda integral. As outras são sobre os **limites**.

> [!analogia] Pintar um muro
>
> Dobrar a altura do muro **dobra** a tinta: a constante sai para fora. Pintar o muro em dois dias gasta o mesmo que em um: o intervalo se **divide**. Se o lado esquerdo é igual ao direito, meça só um e **dobre**. As propriedades são o bom senso de quem já pintou muro.

```figura
titulo: Emendar intervalos
plano: -0.4 6 -0.5 4
altura: 260
curva neutro: 2+sen(x) 0.5 5.6
passo: De 1 até 3.
area verde: 2+sen(x) 1 3
texto verde: 2 1.2 | parte 1
passo: De 3 até 5.
area lilas: 2+sen(x) 3 5
texto lilas: 4 0.6 | parte 2
passo: Juntas, são a integral de 1 até 5.
area verde: 2+sen(x) 1 3
area lilas: 2+sen(x) 3 5
texto verde: 2 1.2 | parte 1
texto lilas: 4 0.6 | parte 2
```

## A lista

| Nome | Propriedade |
| --- | --- |
| múltiplo | $\int_a^b kf = k\int_a^b f$ |
| soma | $\int_a^b (f + g) = \int_a^b f + \int_a^b g$ |
| diferença | $\int_a^b (f - g) = \int_a^b f - \int_a^b g$ |
| constante | $\int_a^b k\, dx = k(b - a)$ |
| intervalo nulo | $\int_a^a f = 0$ |
| inverter | $\int_b^a f = -\int_a^b f$ |
| emendar | $\int_a^c f = \int_a^b f + \int_b^c f$ |
| comparar | se $f \le g$, então $\int_a^b f \le \int_a^b g$ |

As três primeiras valem também para a integral **indefinida**.

## De onde vêm

Uma integral é uma soma de tiras: altura vezes largura, muitas vezes. Cada propriedade é uma regra de soma que você já conhece.

```conta
A constante sai
\int_a^b kf \approx kf(x_1)\Delta x + kf(x_2)\Delta x + \ldots | escreva a soma das tiras
= k\,\big(f(x_1)\Delta x + f(x_2)\Delta x + \ldots\big) | o $k$ está em todas: ponha em evidência
\to k\int_a^b f | com tiras infinitamente finas, o parêntese vira a integral
```

```conta
A soma se separa
(f + g)(x_1)\,\Delta x = f(x_1)\Delta x + g(x_1)\Delta x | uma tira: distribua a largura
\sum f(x_k)\Delta x + \sum g(x_k)\Delta x | junte de um lado as de $f$ e do outro as de $g$
\to \int_a^b f + \int_a^b g | no limite, cada soma vira a sua integral
```

```conta
Inverter troca o sinal
\Delta x = \frac{b - a}{n} | indo de $a$ para $b$
\frac{a - b}{n} = -\frac{b - a}{n} | indo de $b$ para $a$: a largura fica negativa
\int_b^a f = -\int_a^b f | as alturas são as mesmas; só o sinal da largura mudou
```

Com números, para $f(x) = x$ entre 0 e 2, que vale 2:

```conta
As três, conferidas
\int_0^2 5x\, dx = 5 \cdot 2 = 10 | triângulo de base 2 e altura 10: $\frac{2 \cdot 10}{2} = 10$
\int_0^2 (x + 3)\, dx = 2 + 3 \cdot 2 = 8 | o triângulo em cima de um retângulo de altura 3
\int_2^0 x\, dx = -2 | mesma região, andando para trás
```

## Linearidade: quebrar em pedaços

$$
\int_0^2 (3x^2 - 4x + 1)\, dx = 3\int_0^2 x^2\, dx - 4\int_0^2 x\, dx + \int_0^2 1\, dx
$$

```conta
Resolver cada pedaço
\int_0^2 x^2\, dx = \left[\frac{x^3}{3}\right]_0^2 = \frac{8}{3} | $2^3 = 8$; no zero, nada
\int_0^2 x\, dx = \left[\frac{x^2}{2}\right]_0^2 = 2 | $\frac{4}{2} = 2$
\int_0^2 1\, dx = 1 \cdot (2 - 0) = 2 | retângulo de altura 1 e base 2
3 \cdot \frac{8}{3} - 4 \cdot 2 + 2 | ponha cada valor no seu lugar
= 8 - 8 + 2 = 2 | o resultado da integral inteira
```

## Inverter os limites

$\int_5^2$ anda para **trás**: cada largurinha $dx$ é negativa. Por isso o sinal troca. Isso faz a regra de emendar valer em qualquer ordem, até com $b$ fora do intervalo.

**Dado $\int_0^5 f = 10$ e $\int_0^3 f = 4$, quanto é $\int_3^5 f$?**

```conta
Emendar e isolar
\int_0^5 f = \int_0^3 f + \int_3^5 f | de 0 a 5 é de 0 a 3 mais de 3 a 5
10 = 4 + \int_3^5 f | troque pelos números dados
\int_3^5 f = 10 - 4 = 6 | passe o 4 para o outro lado
```

## Simetria: o maior poupador de contas

```figura
titulo: Par dobra, ímpar cancela
plano: -3 3 -3 4
altura: 260
passo: Par: os dois lados são iguais. Calcule um e dobre.
curva verde: 3-0.3*x^2
area verde: 3-0.3*x^2 -2.5 0
area lilas: 3-0.3*x^2 0 2.5
passo: Ímpar: um lado desconta o outro. Dá zero.
curva verde: 0.4*x^3-x
area verde: 0.4*x^3-x -2.5 0
area lilas: 0.4*x^3-x 0 2.5
```

Em intervalos de $-a$ até $a$:

$$
\text{par:} \int_{-a}^{a} f = 2\int_0^a f \qquad\qquad \text{ímpar:} \int_{-a}^{a} f = 0
$$

```conta
De onde vem: olhe duas tiras, uma em $x$ e outra em $-x$
f(-x)\,\Delta x + f(x)\,\Delta x | as duas têm a mesma largura
\text{par: } f(-x) = f(x) \Rightarrow 2f(x)\,\Delta x | alturas iguais: dá o dobro da tira da direita
\text{ímpar: } f(-x) = -f(x) \Rightarrow 0 | alturas opostas: uma cancela a outra
```

```conta
Com números, de $-2$ até 2
\int_{-2}^{2} x^2\, dx = \frac{8}{3} - \left(-\frac{8}{3}\right) = \frac{16}{3} | $x^2$ é par: o dobro de $\frac{8}{3}$
\int_{-2}^{2} x^3\, dx = \frac{16}{4} - \frac{16}{4} = 0 | $x^3$ é ímpar; a antiderivada $\frac{x^4}{4}$ vale o mesmo nas pontas
```

Agora uma que assusta, $\int_{-4}^{4} \left(x^5 \cos x + 3\right) dx$:

```conta
Separar antes de calcular
g(x) = x^5\cos x | olhe o primeiro pedaço sozinho
g(-x) = (-x)^5\cos(-x) = -x^5\cos x | $(-x)^5 = -x^5$, e o cosseno não muda
\int_{-4}^{4} x^5\cos x\, dx = 0 | deu o oposto: é ímpar, e o intervalo é simétrico
\int_{-4}^{4} 3\, dx = 3 \cdot \big(4 - (-4)\big) = 24 | retângulo de altura 3 e base 8
0 + 24 = 24 | sem a simetria, seriam cinco integrações por partes
```

## Comparar

Se uma função fica sempre embaixo da outra, a área dela é menor. Um caso útil:

$$
\left\lvert \int_a^b f(x)\, dx \right\rvert \le \int_a^b \lvert f(x) \rvert\, dx
$$

O saldo nunca é maior que a circulação.

```conta
De onde vem
-\lvert f \rvert \le f \le \lvert f \rvert | todo número fica entre menos e mais o seu módulo
-\int_a^b \lvert f \rvert \le \int_a^b f \le \int_a^b \lvert f \rvert | integre as três: comparar funções compara áreas
\left\lvert \int_a^b f \right\rvert \le \int_a^b \lvert f \rvert | quem está entre $-K$ e $K$ tem módulo até $K$
```

Com $f(x) = x - 1$ de 0 a 4: a parte de baixo vale $0,5$, e a de cima, $4,5$. O saldo é $4,5 - 0,5 = 4$. A circulação é $4,5 + 0,5 = 5$. De fato, $4 \le 5$.

## O que NÃO é propriedade

> [!nao] O produto não se separa
>
> $\int_a^b f \cdot g \neq \int_a^b f \cdot \int_a^b g$. Com $f = g = x$, de 0 a 1. De um lado, $\int_0^1 x^2\, dx = \frac{1}{3}$. Do outro, $\int_0^1 x\, dx \cdot \int_0^1 x\, dx = \frac{1}{2} \cdot \frac{1}{2} = \frac{1}{4}$.

> [!nao] Só constantes saem
>
> $\int x \cdot x^2\, dx$ **não é** $x\int x^2\, dx$. O $x$ varia dentro da soma. Só sai quem não depende da variável de integração.

> [!nao] Nem a divisão, nem a raiz, nem o quadrado
>
> $\int \frac{1}{x + 1}\, dx$ não é $\int \frac{1}{x} + \int 1$. Não há atalho: use uma [técnica](/conceitos/qual-tecnica-de-integracao-usar).

## Indo mais fundo: a troca que resolve sem calcular

Refletir o intervalo no meio não muda a área:

$$
\int_a^b f(x)\, dx = \int_a^b f(a + b - x)\, dx
$$

```conta
Por que não muda
u = a + b - x \qquad du = -dx | dê um nome ao que está dentro
x = a \Rightarrow u = b \qquad x = b \Rightarrow u = a | os limites trocam de lugar
\int_a^b f(a + b - x)\, dx = -\int_b^a f(u)\, du | troque tudo; $dx = -du$
= \int_a^b f(u)\, du | inverter os limites gasta o sinal de menos
```

Parece inútil. Veja o que ela faz com $I = \int_0^{\frac{\pi}{2}} \frac{\operatorname{sen} x}{\operatorname{sen} x + \cos x}\, dx$.

```conta
Somar a integral com ela mesma, refletida
\sen\left(\frac{\pi}{2} - x\right) = \cos x | trocar $x$ por $\frac{\pi}{2} - x$ faz seno virar cosseno, e cosseno virar seno
I = \int_0^{\frac{\pi}{2}} \frac{\cos x}{\cos x + \sen x}\, dx | a versão refletida: o valor é o mesmo $I$
2I = \int_0^{\frac{\pi}{2}} \frac{\sen x + \cos x}{\sen x + \cos x}\, dx | some as duas versões; o denominador é igual
2I = \int_0^{\frac{\pi}{2}} 1\, dx = \frac{\pi}{2} | em cima e embaixo ficaram iguais: a fração é 1
I = \frac{\pi}{4} | divida por 2; dá perto de 0,785
```

Nenhuma antiderivada foi usada. Às vezes a simetria vê o que a força bruta não alcança.

## Treine

**1.** $\int_1^4 f = 6$ e $\int_1^4 g = -2$. Quanto é $\int_1^4 (2f - 3g)$?

> [!resposta] Ver a resposta
>
> Separe e tire as constantes: $2\int_1^4 f - 3\int_1^4 g$.
>
> $$
> 2 \cdot 6 - 3 \cdot (-2) = 12 + 6 = 18
> $$
>
> Cuidado com o menos vezes menos.

**2.** Quanto é $\int_{-7}^{7} x^3\, dx$?

> [!resposta] Ver a resposta
>
> $(-x)^3 = -x^3$: a função é ímpar, e o intervalo vai de $-7$ a $7$. O resultado é **0**.
>
> Conferindo com a antiderivada: $\frac{7^4}{4} - \frac{(-7)^4}{4} = 0$, porque a quarta potência apaga o sinal.

**3.** $\int_2^8 f = 5$. Quanto é $\int_8^2 f$?

> [!resposta] Ver a resposta
>
> Os limites trocaram de lugar, então o sinal troca: $\int_8^2 f = -\int_2^8 f$ = **$-5$**.
