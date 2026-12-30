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

### 1. Dê nomes

$f = x^2$ e $g = e^x$

### 2. Derive cada uma

$f' = 2x$ e $g' = e^x$

### 3. Cruze e some

$2x \cdot e^x + x^2 \cdot e^x$

### 4. Fatore

$x e^x (2 + x)$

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

**$x \ln x$**, com $(\ln x)' = \frac{1}{x}$:

$$
1 \cdot \ln x + x \cdot \frac{1}{x} = \ln x + 1
$$

**$\operatorname{sen} x \cos x$**, com $(\operatorname{sen} x)' = \cos x$ e $(\cos x)' = -\operatorname{sen} x$:

$$
\cos x \cdot \cos x + \operatorname{sen} x \cdot (-\operatorname{sen} x) = \cos^2 x - \operatorname{sen}^2 x
$$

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

## Indo mais fundo: a prova e a taxa em porcentagem

A prova põe e tira o mesmo termo, $f(x + h)g(x)$, no meio do quociente:

$$
f(x+h) \cdot \frac{g(x+h) - g(x)}{h} \quad+\quad g(x) \cdot \frac{f(x+h) - f(x)}{h}
$$

A primeira fração vai para $g'$, e a segunda, para $f'$. E $f(x + h) \to f(x)$, porque função derivável é contínua.

Agora divida a regra inteira por $fg$:

$$
\frac{(fg)'}{fg} = \frac{f'}{f} + \frac{g'}{g}
$$

Cada pedaço é um **crescimento em porcentagem**. Traduzindo: em um produto, os crescimentos percentuais se **somam**. Se o preço sobe a 3% ao ano, e as vendas, a 5%, o faturamento sobe a cerca de **8%** ao ano. É o atalho que economistas usam de cabeça.

## Treine

**1.** Derive $x^3 \cos x$.

> [!resposta] Ver a resposta
>
> $3x^2 \cos x - x^3 \operatorname{sen} x$.

**2.** Derive $(2x + 1)e^x$.

> [!resposta] Ver a resposta
>
> $2e^x + (2x + 1)e^x = (2x + 3)e^x$.

**3.** Com $f(1) = 2$, $f'(1) = 5$, $g(1) = 3$ e $g'(1) = -4$, quanto é $(fg)'(1)$?

> [!resposta] Ver a resposta
>
> $5 \cdot 3 + 2 \cdot (-4) = 7$.
