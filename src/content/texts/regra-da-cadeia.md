> [!definicao]
>
> Quando uma função está **dentro** de outra, derive a de **fora**, sem mexer no de dentro, e **multiplique** pela derivada do de dentro:

$$
\big[\verde{f}(\lilas{g(x)})\big]' = \verde{f'}(\lilas{g(x)}) \cdot \lilas{g'(x)}
$$

> [!analogia] As engrenagens
>
> A primeira engrenagem gira 3 vezes a cada volta sua. A segunda gira 2 vezes a cada volta da primeira. Você dá uma volta: a segunda dá $3 \cdot 2 = 6$. As taxas de uma corrente se **multiplicam**. A regra da cadeia é só isso: rapidez da de fora vezes rapidez da de dentro.

```figura
titulo: As taxas se multiplicam
plano: -0.5 10.5 -1.6 4
altura: 210
eixos: nenhum
circulo neutro: 1.2 1.5 0.9
circulo lilas: 5 1.5 0.9
circulo verde: 8.8 1.5 0.9
texto neutro: 1.2 1.5 | x
texto lilas: 5 1.5 | g
texto verde: 8.8 1.5 | f
passo: x anda 1. O de dentro, g, anda 3.
seta lilas: 2.2 1.5 4 1.5 | × 3 @ 3.1 2.2
passo: Para cada 1 de g, a de fora anda 2.
seta lilas: 2.2 1.5 4 1.5 | × 3 @ 3.1 2.2
seta verde: 6 1.5 7.8 1.5 | × 2 @ 6.9 2.2
passo: De ponta a ponta: 3 · 2 = 6.
seta lilas: 2.2 1.5 4 1.5 | × 3 @ 3.1 2.2
seta verde: 6 1.5 7.8 1.5 | × 2 @ 6.9 2.2
seta ambar: 1.2 -0.4 8.8 -0.4 | × 6 @ 5 -1
```

## De onde vem

```conta
Por que se multiplica
\frac{f(g(x + h)) - f(g(x))}{h} | a definição, com a composta
\cdot\; \frac{g(x + h) - g(x)}{g(x + h) - g(x)} | multiplique por 1: aqui entra a mudança do de dentro
= \frac{f(g(x + h)) - f(g(x))}{g(x + h) - g(x)} \cdot \frac{g(x + h) - g(x)}{h} | troque os de baixo de lugar
\to f'(g(x)) \cdot g'(x) | taxa da de fora em relação à de dentro, vezes taxa da de dentro
```

> [!atencao] Um detalhe da prova
>
> Se $g(x + h) = g(x)$, a fração do meio seria $\frac{0}{0}$. A prova completa contorna esse caso, e a fórmula continua a mesma.

## O método da caixa

Tape o de dentro com a mão. O que sobra é a função de **fora**.

**Derive $(3x + 1)^5$.**

```conta
De fora para dentro
(\ldots)^5 | tape o de dentro: por fora há uma potência
5(\ldots)^4 = 5(3x + 1)^4 | derive por fora, com o de dentro **igual**
(3x + 1)' = 3 | derive o de dentro
5(3x + 1)^4 \cdot 3 = 15(3x + 1)^4 | multiplique os dois
x = 0: \; 15 \cdot 1^4 = 15 | usando: a inclinação em $x = 0$
```

Dá para conferir com um caso menor, que se abre. $(3x + 1)^2 = 9x^2 + 6x + 1$ tem derivada $18x + 6$. Pela cadeia: $2(3x + 1) \cdot 3 = 18x + 6$. Igual.

## Mais exemplos

| Função | Fora | Dentro | Derivada |
| --- | --- | --- | --- |
| $\operatorname{sen}(x^2)$ | $\cos(\ldots)$ | $2x$ | $2x\cos(x^2)$ |
| $e^{5x}$ | $e^{\ldots}$ | $5$ | $5e^{5x}$ |
| $\sqrt{x^2 + 9}$ | $\frac{1}{2\sqrt{\ldots}}$ | $2x$ | $\frac{x}{\sqrt{x^2 + 9}}$ |
| $\ln(x^3)$ | $\frac{1}{\ldots}$ | $3x^2$ | $\frac{3}{x}$ |

A terceira linha da tabela, aberta:

```conta
Derivar $\sqrt{x^2 + 9}$
(\ldots)^{\frac{1}{2}} \;\to\; \frac{1}{2\sqrt{\ldots}} | por fora: derivada da raiz
(x^2 + 9)' = 2x | por dentro
\frac{1}{2\sqrt{x^2 + 9}} \cdot 2x = \frac{x}{\sqrt{x^2 + 9}} | multiplique; o 2 se corta
x = 4: \; \frac{4}{\sqrt{25}} = 0,8 | usando em $x = 4$
```

## Qual é a de fora?

Pergunte: “se eu fosse calcular com um número, qual seria a **última** conta?”. Essa é a de fora.

- $\operatorname{sen}^2 x = (\operatorname{sen} x)^2$: a última é o **quadrado**. Derivada: $2\operatorname{sen} x \cos x$.
- $\operatorname{sen}(x^2)$: a última é o **seno**. Derivada: $2x\cos(x^2)$.

Duas funções parecidas, duas derivadas diferentes.

## Três camadas

Descasque como cebola, uma por vez, e multiplique tudo:

$$
\big[e^{\operatorname{sen}(3x)}\big]' = \underbrace{e^{\operatorname{sen}(3x)}}_{\text{fora}} \cdot \underbrace{\cos(3x)}_{\text{meio}} \cdot \underbrace{3}_{\text{dentro}}
$$

## Com as outras regras

**Derive $x^2 e^{-x}$.** Por fora há um produto. Dentro do segundo fator, uma cadeia:

```conta
Produto por fora, cadeia por dentro
f = x^2 \qquad g = e^{-x} | os dois fatores
f' = 2x | potência
g' = e^{-x} \cdot (-1) = -e^{-x} | cadeia: o de dentro é $-x$, com derivada $-1$
2x \cdot e^{-x} + x^2 \cdot (-e^{-x}) | regra do produto
= xe^{-x}(2 - x) | $xe^{-x}$ em evidência: zera em $x = 0$ e $x = 2$
```

## Os erros

> [!nao] Esquecer a derivada de dentro
>
> $(e^{5x})' = 5e^{5x}$, e não $e^{5x}$. Se o de dentro **não é só $x$**, há mais um fator.

> [!nao] Derivar o de dentro antes da hora
>
> $(\operatorname{sen}(x^2))'$ não é $\cos(2x)$. A função de fora continua com o de dentro **original**: $\cos(x^2) \cdot 2x$.

## A escrita de Leibniz

Com $y = f(u)$ e $u = g(x)$, a regra parece uma simplificação de frações:

$$
\frac{dy}{dx} = \frac{dy}{du} \cdot \frac{du}{dx}
$$

É a melhor forma de **lembrar**. Leia como taxas: reais por litro, vezes litros por quilômetro, dá reais por quilômetro.

$$
\frac{\text{reais}}{\cancel{\text{litro}}} \cdot \frac{\cancel{\text{litros}}}{\text{km}} = \frac{\text{reais}}{\text{km}}
$$

## Indo mais fundo: a regra que treina a inteligência artificial

Uma rede neural é uma composição enorme: camada dentro de camada, às vezes centenas. Para aprender, ela precisa saber quanto cada um dos seus milhões de números influencia o **erro final**. É uma derivada de uma função composta gigante.

A regra da cadeia responde: multiplique as derivadas, da última camada até a primeira. Guardando os produtos já feitos no caminho de volta, a conta inteira custa pouco mais que usar a rede uma vez. Esse truque se chama **retropropagação**, e sem ele não existiriam os modelos atuais.

E ela traz junto um problema. Se cada camada multiplica por algo como $0,5$, depois de 30 camadas sobra $0,5^{30}$, menos de um bilionésimo. As primeiras camadas quase não aprendem. É o **gradiente que desaparece**, e boa parte do progresso da área foi inventar formas de contorná-lo.

## Treine

**1.** Derive $(x^2 - 4)^3$.

> [!resposta] Ver a resposta
>
> Fora: $(\ldots)^3 \to 3(\ldots)^2$. Dentro: $(x^2 - 4)' = 2x$.
>
> $$
> 3(x^2 - 4)^2 \cdot 2x = 6x(x^2 - 4)^2
> $$

**2.** Derive $\cos(4x)$.

> [!resposta] Ver a resposta
>
> Fora: $\cos(\ldots) \to -\operatorname{sen}(\ldots)$. Dentro: $(4x)' = 4$.
>
> $-\operatorname{sen}(4x) \cdot 4$ = **$-4\operatorname{sen}(4x)$**.

**3.** Um balão tem raio 10 cm, crescendo a 2 cm por segundo. O volume é $V = \frac{4}{3}\pi r^3$. Com que rapidez ele cresce?

> [!resposta] Ver a resposta
>
> O raio depende do tempo: é uma cadeia.
>
> $$
> \frac{dV}{dt} = \frac{4}{3}\pi \cdot 3r^2 \cdot \frac{dr}{dt} = 4\pi r^2 \cdot \frac{dr}{dt}
> $$
>
> Com $r = 10$ e $\frac{dr}{dt} = 2$: $4\pi \cdot 100 \cdot 2 = 800\pi \approx$ **2.513 cm³ por segundo**.
