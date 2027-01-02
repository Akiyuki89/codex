> [!definicao]
>
> As **propriedades das derivadas** permitem derivar por partes, sem voltar ao limite. As três mais simples dizem como a derivada trata uma **constante**, um **múltiplo** e uma **soma**.

$$
\begin{aligned} (k)' &= 0 \\ (k \cdot f)' &= k \cdot f' \\ (f \pm g)' &= f' \pm g' \end{aligned}
$$

> [!analogia] Duas torneiras no mesmo balde
>
> Uma torneira põe 3 litros por minuto. A outra, 2. O balde enche a **5** litros por minuto: as taxas se somam. Se você abre a primeira em dobro, ela passa a 6: a taxa **dobra** junto. E um tijolo no fundo do balde ocupa espaço, mas não muda a **rapidez** com que a água sobe: constante tem derivada zero.

```figura
titulo: As inclinações se somam
plano: -0.4 4 -0.5 9
altura: 280
passo: Esta reta sobe 1 a cada passo.
curva verde: x+0.5 0 4 | inclinação 1 @ 2.9 2.4
passo: Esta sobe meio.
curva lilas: 0.5*x+3 0 4 | inclinação 0,5 @ 1.2 4.6
passo: Some as alturas. A nova reta sobe 1,5.
curva verde: x+0.5 0 4
curva lilas: 0.5*x+3 0 4
curva ambar: 1.5*x+3.5 0 3.6 | inclinação 1,5 @ 1.1 7
```

## 1. Constante

$$
\frac{d}{dx}(7) = 0
$$

```conta
Por que a constante dá zero
f(x) = 7 \qquad f(x + h) = 7 | a função responde 7 para qualquer entrada
\frac{f(x + h) - f(x)}{h} = \frac{7 - 7}{h} = \frac{0}{h} = 0 | não houve mudança nenhuma
h \to 0 \Rightarrow (7)' = 0 | já era zero antes de encolher
```

O gráfico é uma reta deitada. Não sobe nem desce. Vale para qualquer número: $\pi$, $\sqrt{2}$, $e^5$, $\ln 3$.

> [!nao] Constante disfarçada
>
> $\pi^2$ não tem $x$. A derivada é **0**, e não $2\pi$.

## 2. Múltiplo

$$
\frac{d}{dx}(5x^2) = 5 \cdot 2x = 10x
$$

```conta
Por que a constante sai
\frac{5f(x + h) - 5f(x)}{h} | a definição, com a função $5f$
= 5 \cdot \frac{f(x + h) - f(x)}{h} | o 5 está nas duas parcelas: ponha em evidência
\to 5 \cdot f'(x) | a fração é a definição de $f'$
(5x^2)' = 5 \cdot 2x = 10x | com $f = x^2$: em $x = 3$, a inclinação é 30, e não 6
```

Esticar o gráfico 5 vezes para cima estica as inclinações 5 vezes. Vale também quando divide: $\frac{x^3}{4}$ é $\frac{1}{4} \cdot x^3$, e a derivada é $\frac{3x^2}{4}$.

## 3. Soma e diferença

Derive **termo a termo** e mantenha os sinais:

```conta
Derivar $x^3 - 4x^2 + 7x - 9$
(x^3)' - 4(x^2)' + 7(x)' - (9)' | cada termo sozinho; os múltiplos 4 e 7 saem
= 3x^2 - 4 \cdot 2x + 7 \cdot 1 - 0 | derive cada um: a constante dá zero
= 3x^2 - 8x + 7 | multiplique
x = 2: \; 12 - 16 + 7 = 3 | usando: em $x = 2$ a curva sobe 3 para cada 1
```

O $-9$ sumiu: levantar ou baixar a curva inteira não muda nenhuma inclinação.

```figura
titulo: Suba a curva: a inclinação não muda
plano: -3 3 -4 8
altura: 270
controle: c -3 3 0 0.5
leitura: y = x² + {c}   inclinação em 1: 2
curva neutro: x^2
curva verde: x^2+c
curva lilas: 1+c+2*(x-1) 0 2.2
ponto ambar: 1 1+c
```

## A lista completa

Estas são **todas** as regras de montar. Com elas e uma [tabela](/conceitos/tabela-de-derivadas), você deriva qualquer fórmula:

| Regra | Fórmula |
| --- | --- |
| constante | $(k)' = 0$ |
| múltiplo | $(kf)' = kf'$ |
| soma | $(f + g)' = f' + g'$ |
| diferença | $(f - g)' = f' - g'$ |
| [potência](/conceitos/regra-da-potencia) | $(x^n)' = nx^{n-1}$ |
| [produto](/conceitos/regra-do-produto) | $(fg)' = f'g + fg'$ |
| [quociente](/conceitos/regra-do-quociente) | $\left(\frac{f}{g}\right)' = \frac{f'g - fg'}{g^2}$ |
| [cadeia](/conceitos/regra-da-cadeia) | $f(g(x))' = f'(g(x)) \cdot g'(x)$ |
| [inversa](/conceitos/derivada-da-funcao-inversa) | $(f^{-1})'(y) = \frac{1}{f'(x)}$ |

Na última, $y = f(x)$.

## O que ela não respeita

> [!nao] Derivada do produto não é o produto das derivadas
>
> $x \cdot x = x^2$, com derivada $2x$. Derivando cada um e multiplicando, daria $1 \cdot 1 = 1$. Errado.

> [!nao] Nem a da divisão, nem a da potência de uma função
>
> $\left(\frac{x^3}{x}\right)' = (x^2)' = 2x$, e não $\frac{3x^2}{1}$. Para esses casos há regras próprias, nos próximos tópicos.

## Usar sem conhecer as funções

Se $f'(2) = 3$ e $g'(2) = -1$, qual é a derivada de $4f - 5g + 10$ em 2?

```conta
Só com as propriedades
(4f - 5g + 10)' = 4f' - 5g' + 0 | soma, múltiplo e constante
= 4 \cdot 3 - 5 \cdot (-1) | troque os valores em $x = 2$
= 12 + 5 = 17 | menos com menos dá mais
```

Nem foi preciso saber quem são $f$ e $g$.

## Indo mais fundo: por que a soma funciona

Separe o limite em dois:

```conta
A derivada da soma
\frac{[f(x + h) + g(x + h)] - [f(x) + g(x)]}{h} | a definição, com a função $f + g$
= \frac{[f(x + h) - f(x)] + [g(x + h) - g(x)]}{h} | reagrupe: cada função com ela mesma
= \frac{f(x + h) - f(x)}{h} + \frac{g(x + h) - g(x)}{h} | separe a fração em duas
\to f'(x) + g'(x) | cada pedaço é a definição de uma derivada
```

É a [propriedade da soma dos limites](/conceitos/propriedades-dos-limites), herdada pela derivada.

Uma operação que respeita somas e múltiplos se chama **linear**. É um elogio: quer dizer que um problema grande pode ser quebrado em pequenos, resolvido e somado de volta. A integral também é linear. O logaritmo, o seno e o quadrado **não** são, e daí vêm tantos erros de álgebra.

## Treine

**1.** Derive $f(x) = 6x^2 - 11x + 4$.

> [!resposta] Ver a resposta
>
> Termo a termo: $(6x^2)' = 6 \cdot 2x = 12x$; $(11x)' = 11$; $(4)' = 0$.
>
> $12x - 11 + 0$ = **$12x - 11$**.

**2.** Derive $f(x) = \frac{x^4}{2} + e^3$.

> [!resposta] Ver a resposta
>
> $\frac{x^4}{2} = \frac{1}{2}x^4$, com derivada $\frac{1}{2} \cdot 4x^3 = 2x^3$.
>
> $e^3$ é um número, cerca de $20,09$: derivada 0.
>
> Resposta: **$2x^3$**.

**3.** Se $f$ e $g$ têm a mesma derivada em todo lugar, elas são iguais?

> [!resposta] Ver a resposta
>
> Não necessariamente. $(x^2)' = 2x$ e $(x^2 + 3)' = 2x + 0 = 2x$.
>
> Mesma derivada, funções diferentes. Elas podem diferir por uma **constante**.
