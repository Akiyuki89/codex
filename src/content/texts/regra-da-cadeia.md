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

## O método da caixa

Tape o de dentro com a mão. O que sobra é a função de **fora**.

**Derive $(3x + 1)^5$.**

### 1. Tape

Vejo $(\ldots)^5$

### 2. Derive por fora

$5(\ldots)^4$, com o de dentro **igual**: $5(3x + 1)^4$

### 3. Derive por dentro

$(3x + 1)' = 3$

### 4. Multiplique

$15(3x + 1)^4$

## Mais exemplos

| Função | Fora | Dentro | Derivada |
| --- | --- | --- | --- |
| $\operatorname{sen}(x^2)$ | $\cos(\ldots)$ | $2x$ | $2x\cos(x^2)$ |
| $e^{5x}$ | $e^{\ldots}$ | $5$ | $5e^{5x}$ |
| $\sqrt{x^2 + 9}$ | $\frac{1}{2\sqrt{\ldots}}$ | $2x$ | $\frac{x}{\sqrt{x^2 + 9}}$ |
| $\ln(x^3)$ | $\frac{1}{\ldots}$ | $3x^2$ | $\frac{3}{x}$ |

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

$$
2x \cdot e^{-x} + x^2 \cdot (-e^{-x}) = x e^{-x}(2 - x)
$$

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
> $3(x^2 - 4)^2 \cdot 2x = 6x(x^2 - 4)^2$.

**2.** Derive $\cos(4x)$.

> [!resposta] Ver a resposta
>
> $-4\operatorname{sen}(4x)$.

**3.** Um balão tem raio 10 cm, crescendo a 2 cm por segundo. O volume é $V = \frac{4}{3}\pi r^3$. Com que rapidez ele cresce?

> [!resposta] Ver a resposta
>
> $\frac{dV}{dt} = 4\pi r^2 \cdot \frac{dr}{dt} = 400\pi \cdot 2 = 800\pi \approx 2513$ cm³ por segundo.
