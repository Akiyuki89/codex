> [!definicao]
>
> Para derivar uma **multiplicação** de duas funções, derive uma de cada vez, mantendo a outra, e **some**:

$$
(\verde{f} \cdot \lilas{g})' = \verde{f'} \cdot \lilas{g} + \verde{f} \cdot \lilas{g'}
$$

> [!analogia] O faturamento da loja
>
> Faturamento é **preço** vezes **quantidade**. Se os dois sobem ao mesmo tempo, o ganho extra vem de dois lugares. O aumento de preço, sobre tudo o que você **já vendia**. E as vendas novas, ao preço que você **já cobrava**. Some os dois. Ninguém calcularia “aumento do preço vezes aumento das vendas”.

```figura
titulo: O retângulo cresce em duas direções
plano: -1 7.4 -0.9 4.8
altura: igual
eixos: nenhum
passo: Área f · g.
retangulo neutro: 0.5 0 4.4 3
texto verde: 2.7 -0.5 | f
texto lilas: 0 1.5 | g
passo: f cresce: uma tira em pé, com altura g.
retangulo neutro: 0.5 0 4.4 3
retangulo verde: 4.9 0 0.9 3 | f'·g
texto verde: 2.7 -0.5 | f
texto lilas: 0 1.5 | g
passo: g cresce: uma tira deitada, com largura f.
retangulo neutro: 0.5 0 4.4 3
retangulo verde: 4.9 0 0.9 3 | f'·g
retangulo lilas: 0.5 3 4.4 0.8 | f·g'
texto verde: 2.7 -0.5 | f
texto lilas: 0 1.5 | g
passo: O cantinho é minúsculo vezes minúsculo. No limite, some.
retangulo neutro: 0.5 0 4.4 3
retangulo verde: 4.9 0 0.9 3 | f'·g
retangulo lilas: 0.5 3 4.4 0.8 | f·g'
retangulo erro: 4.9 3 0.9 0.8
texto erro: 6.5 3.4 | some
```

## Usar

**Derive $x^2 e^x$.** (A derivada de $e^x$ é ela mesma.)

```conta
Um fator de cada vez
f = x^2 \qquad g = e^x | dê nomes aos dois fatores
f' = 2x \qquad g' = e^x | derive cada um, separado
f' \cdot g + f \cdot g' = 2x \cdot e^x + x^2 \cdot e^x | cruze e some
= xe^x(2 + x) | $xe^x$ está nas duas parcelas: evidência
x = 1: \; 1 \cdot e \cdot 3 \approx 8,15 | usando: a inclinação em $x = 1$
```

> [!sim] A cantiga
>
> “Deriva a primeira, **copia** a segunda, **mais**, copia a primeira, deriva a segunda.”

## Conferir com um caso conhecido

$x^3 \cdot x^2 = x^5$, com derivada $5x^4$. Pela regra:

$$
3x^2 \cdot x^2 + x^3 \cdot 2x = 3x^4 + 2x^4 = 5x^4
$$

Bateu. Já “o produto das derivadas” daria $3x^2 \cdot 2x = 6x^3$. Errado, e até o grau denuncia.

## Mais exemplos

```conta
Derivar $x \ln x$
f = x \qquad g = \ln x | os dois fatores
f' = 1 \qquad g' = \frac{1}{x} | a derivada do logaritmo é $\frac{1}{x}$
1 \cdot \ln x + x \cdot \frac{1}{x} | cruze e some
= \ln x + 1 | $x$ vezes $\frac{1}{x}$ é 1
```

```conta
Derivar $\operatorname{sen} x \cos x$
f = \sen x \qquad g = \cos x | os dois fatores
f' = \cos x \qquad g' = -\sen x | o cosseno traz o sinal de menos
\cos x \cdot \cos x + \sen x \cdot (-\sen x) | cruze e some
= \cos^2 x - \sen^2 x | confira em $x = 0$: $1 - 0 = 1$
```

## Quando não usar

| Expressão | Melhor caminho |
| --- | --- |
| $5x^3$ | o 5 é constante: $15x^2$ |
| $x^2(x + 1)$ | abra: $x^3 + x^2$ |
| $(x^2 + 1)(x^3 - x)$ | abrir ou usar a regra, tanto faz |
| $x^2 \operatorname{sen} x$ | regra do produto |

> [!nao] Derivar os dois na mesma parcela
>
> Cada parcela tem **uma** derivada só. Se apareceu $f'g'$, algo saiu errado.

## Três ou mais

Cada função é derivada uma vez, com as outras paradas:

$$
(fgh)' = f'gh + fg'h + fgh'
$$

```conta
Derivar $x \cdot e^x \cdot \operatorname{sen} x$
1 \cdot e^x\sen x | deriva só o $x$
x \cdot e^x\sen x | deriva só o $e^x$, que não muda
x \cdot e^x\cos x | deriva só o seno
e^x(\sen x + x\sen x + x\cos x) | some as três; $e^x$ em evidência
```

## Indo mais fundo: a prova e a taxa em porcentagem

A prova usa o truque de pôr e tirar o mesmo termo.

```conta
Por que são duas parcelas
\frac{f(x+h)g(x+h) - f(x)g(x)}{h} | a definição, com a função $fg$
\ldots\; \lilas{- f(x+h)g(x) + f(x+h)g(x)}\; \ldots | tire e ponha $f(x+h)g(x)$ no meio do de cima: nada mudou
= f(x+h)\frac{g(x+h) - g(x)}{h} + g(x)\frac{f(x+h) - f(x)}{h} | evidência em cada par: cada um tem um fator comum
\to f(x) \cdot g'(x) + g(x) \cdot f'(x) | $f(x+h) \to f(x)$, porque função derivável é contínua
```

Agora divida a regra inteira por $fg$:

$$
\frac{(fg)'}{fg} = \frac{f'}{f} + \frac{g'}{g}
$$

Cada pedaço é um **crescimento em porcentagem**. Traduzindo: em um produto, os crescimentos percentuais se **somam**. Se o preço sobe a 3% ao ano, e as vendas, a 5%, o faturamento sobe a cerca de **8%** ao ano. Conferindo: $1,03 \cdot 1,05 = 1,0815$. O $0,15\%$ que sobrou é o cantinho do retângulo. É o atalho que economistas usam de cabeça.

## Treine

**1.** Derive $x^3 \cos x$.

> [!resposta] Ver a resposta
>
> $f = x^3$, $f' = 3x^2$. $g = \cos x$, $g' = -\operatorname{sen} x$.
>
> $$
> 3x^2 \cdot \cos x + x^3 \cdot (-\operatorname{sen} x) = 3x^2\cos x - x^3\operatorname{sen} x
> $$

**2.** Derive $(2x + 1)e^x$.

> [!resposta] Ver a resposta
>
> $f = 2x + 1$, $f' = 2$. $g = e^x$, $g' = e^x$.
>
> $$
> 2e^x + (2x + 1)e^x = (2 + 2x + 1)e^x = (2x + 3)e^x
> $$

**3.** Com $f(1) = 2$, $f'(1) = 5$, $g(1) = 3$ e $g'(1) = -4$, quanto é $(fg)'(1)$?

> [!resposta] Ver a resposta
>
> $(fg)'(1) = f'(1)g(1) + f(1)g'(1)$.
>
> $5 \cdot 3 + 2 \cdot (-4) = 15 - 8$ = **7**.
