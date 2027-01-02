> [!definicao]
>
> A derivada é uma função. Então dá para derivá-la **de novo**. A **segunda derivada**, $f''$, diz com que rapidez a **inclinação** está mudando.

$$
f \;\xrightarrow{\;\text{deriva}\;}\; f' \;\xrightarrow{\;\text{deriva}\;}\; f'' \;\xrightarrow{\;\text{deriva}\;}\; f'''
$$

> [!analogia] O carro, o pedal e o pé
>
> A **posição** é a função. A **velocidade** é a primeira derivada. A **aceleração**, o quanto você afunda o pedal, é a segunda. Se você muda o pé de repente, sente um **tranco**: é a terceira. As pessoas não sentem a velocidade. Sentem a segunda e a terceira.

```figura
titulo: Quatro jeitos de mudar
plano: 0 4 0 4
altura: 240
marcas: 0 0
passo: Sobe e ganha força: f' positiva, f'' positiva.
curva verde: 0.2+0.22*x^2
passo: Sobe e perde força: f' positiva, f'' negativa.
curva lilas: 3.8-0.22*(4-x)^2
passo: Desce e ganha força: f' negativa, f'' negativa.
curva erro: 3.8-0.22*x^2
passo: Desce e perde força: f' negativa, f'' positiva.
curva ambar: 0.2+0.22*(4-x)^2
```

## Calcular

**$f(x) = x^4 - 3x^2 + 5x$.** Derive o resultado, sempre:

```conta
Uma derivada de cada vez
f' = 4x^3 - 6x + 5 | derive $f$ termo a termo
f'' = 4 \cdot 3x^2 - 6 \cdot 1 + 0 = 12x^2 - 6 | derive $f'$: o 5 some
f^{(3)} = 12 \cdot 2x - 0 = 24x | derive $f''$: o 6 some
f^{(4)} = 24 \qquad f^{(5)} = 0 | uma reta tem inclinação fixa, e constante dá zero
f'(1) = 3 \qquad f''(1) = 6 | usando em $x = 1$: sobe 3 por 1, e a subida está ganhando força
```

Em resumo:

| Ordem | Derivada |
| --- | --- |
| 1ª | $4x^3 - 6x + 5$ |
| 2ª | $12x^2 - 6$ |
| 3ª | $24x$ |
| 4ª | $24$ |
| 5ª | $0$ |

Cada derivação tira um grau. Um polinômio sempre acaba em **zero**. Já $e^x$ e o seno nunca acabam.

## As escritas

| Ordem | Lagrange | Leibniz |
| --- | --- | --- |
| 1ª | $f'(x)$ | $\frac{dy}{dx}$ |
| 2ª | $f''(x)$ | $\frac{d^2y}{dx^2}$ |
| 3ª | $f'''(x)$ | $\frac{d^3y}{dx^3}$ |
| 4ª em diante | $f^{(4)}(x)$ | $\frac{d^4y}{dx^4}$ |

> [!nao] $f^{(4)}$ não é $f^4$
>
> Com parênteses, é a quarta **derivada**. Sem eles, a quarta **potência**. E $\frac{d^2y}{dx^2}$ não é $\left(\frac{dy}{dx}\right)^2$: um é derivar duas vezes, o outro é elevar a inclinação ao quadrado.

## O que a segunda conta

- $f'' > 0$: a inclinação está **aumentando**. A curva tem forma de tigela, $\cup$.
- $f'' < 0$: a inclinação está **diminuindo**. Tem forma de boné, $\cap$.

Esse é o assunto da [concavidade](/conceitos/concavidade-e-ponto-de-inflexao).

> [!atencao] Sinal negativo não quer dizer queda
>
> Com $f' > 0$ e $f'' < 0$, a função **sobe**, só que cada vez menos. É a frase “os preços continuam subindo, mas a inflação caiu”.

## Achar o padrão

**Qual é a derivada de ordem $n$ de $\frac{1}{x}$?** Faça algumas e observe:

| Ordem | Derivada |
| --- | --- |
| 1ª | $-1 \cdot x^{-2}$ |
| 2ª | $2 \cdot x^{-3}$ |
| 3ª | $-6 \cdot x^{-4}$ |
| 4ª | $24 \cdot x^{-5}$ |

```conta
De uma linha para a outra
\frac{1}{x} = x^{-1} \;\to\; -1 \cdot x^{-2} | o expoente $-1$ desce
-1 \cdot (-2)x^{-3} = 2x^{-3} | desce o $-2$: o sinal troca
2 \cdot (-3)x^{-4} = -6x^{-4} | desce o $-3$: $1 \cdot 2 \cdot 3 = 6$
-6 \cdot (-4)x^{-5} = 24x^{-5} | desce o $-4$: $1 \cdot 2 \cdot 3 \cdot 4 = 24$
```

O sinal alterna. Os números são **fatoriais**: 1, 2, 6, 24. O expoente é um a mais que a ordem:

$$
f^{(n)}(x) = \frac{(-1)^n \, n!}{x^{n + 1}}
$$

E, em $x^n$, a derivada de ordem $n$ é $n!$, um número. Com $n = 4$: $x^4 \to 4x^3 \to 12x^2 \to 24x \to 24$, e $4! = 24$. Guarde esse fato: ele constrói o [polinômio de Taylor](/conceitos/polinomio-de-taylor).

## Indo mais fundo: a terceira derivada na política

Em 1972, o presidente dos Estados Unidos, Richard Nixon, declarou que a taxa de **aumento da inflação** estava **diminuindo**. Conte as derivadas:

1. O preço é a função.
2. A **inflação** é a primeira derivada.
3. O **aumento** da inflação, a segunda.
4. “Está **diminuindo**”: a terceira é negativa.

O matemático Hugo Rossi comentou que foi a primeira vez que um presidente usou a terceira derivada em campanha. E repare no que a frase **não** diz: os preços subiam, e a inflação também. Só a piora é que piorava menos.

Quando alguém falar de “redução no ritmo da alta”, conte as derivadas antes de comemorar.

## Treine

**1.** Ache $f''$ de $f(x) = x^3 - 6x^2$.

> [!resposta] Ver a resposta
>
> $f' = 3x^2 - 6 \cdot 2x = 3x^2 - 12x$.
>
> $f'' = 3 \cdot 2x - 12$ = **$6x - 12$**.

**2.** Ache $f''$ de $e^{2x}$.

> [!resposta] Ver a resposta
>
> Cadeia: $(e^{2x})' = 2e^{2x}$. De novo: $2 \cdot 2e^{2x}$ = **$4e^{2x}$**.
>
> Cada derivada multiplica por 2. A décima seria $2^{10}e^{2x} = 1.024e^{2x}$.

**3.** Mostre que $y = \operatorname{sen} 3x$ cumpre $y'' = -9y$.

> [!resposta] Ver a resposta
>
> $y' = \cos 3x \cdot 3 = 3\cos 3x$.
>
> $y'' = 3 \cdot (-\operatorname{sen} 3x) \cdot 3 = -9\operatorname{sen} 3x$.
>
> Como $y = \operatorname{sen} 3x$, isso é **$-9y$**.
