> [!definicao]
>
> Uma **função racional** é uma fração de polinômios: $f(x) = \dfrac{p(x)}{q(x)}$. Onde o denominador vale zero, ela não existe, e perto desses lugares costuma **disparar**.

> [!analogia] Dividir a pizza
>
> Com uma pizza e $x$ pessoas, cada uma come $\frac{1}{x}$. Com mil pessoas, sobra uma migalha: **quase** nada, mas nunca zero. Com meia pessoa, um décimo de pessoa, um centésimo… a parte de cada “pessoa” fica gigantesca. E com **zero** pessoas a pergunta não faz sentido.

```figura
titulo: A curva 1/x e as linhas que ela persegue
plano: -5 5 -5 5
altura: 280
passo: Do lado direito, quanto maior o x, menor o resultado.
curva verde: 1/x 0.19 5
ponto ambar: 1 1
ponto ambar: 2 0.5
ponto ambar: 4 0.25
passo: Perto do zero, ela dispara: 1 ÷ 0,2 = 5.
curva verde: 1/x 0.19 5
ponto ambar: 0.5 2
ponto ambar: 0.2 5
passo: Do lado esquerdo é igual, de cabeça para baixo.
curva verde: 1/x 0.19 5
curva verde: 1/x -5 -0.19
passo: Os dois eixos são assíntotas: a curva chega perto e não encosta.
curva verde: 1/x 0.19 5
curva verde: 1/x -5 -0.19
tracejado lilas: 0 -5 0 5
tracejado lilas: -5 0 5 0
```

## Assíntota vertical: a parede

Uma **assíntota** é uma reta de que a curva se aproxima cada vez mais. A vertical aparece onde o denominador zera e o numerador **não**.

$$
f(x) = \frac{x + 1}{x - 2}
$$

Em $x = 2$, embaixo dá 0 e em cima dá 3. Há uma parede em $x = 2$. Para saber se a curva sobe ou desce ali, teste um número bem perto de cada lado:

| $x$ | $1,9$ | $1,99$ | $2,01$ | $2,1$ |
| --- | --- | --- | --- | --- |
| $f(x)$ | $-29$ | $-299$ | $301$ | $31$ |

À esquerda, ela despenca. À direita, dispara.

## Buraco: quando o fator se corta

$$
g(x) = \frac{x^2 - 4}{x - 2} = \frac{(x - 2)(x + 2)}{x - 2} = x + 2 \qquad (x \neq 2)
$$

Aqui o 2 zera **os dois**. O gráfico é a reta $x + 2$ com um **furo** em $(2, 4)$.

```figura
titulo: Um ponto a menos na reta
plano: -4 5 -2 7
altura: 260
curva verde: x+2 | y = x + 2 @ -1.9 2.6
aberto ambar: 2 4 | aqui não existe @ 3.2 3.2
```

> [!nao] Cortar não devolve o ponto
>
> A fração simplificada aceita o 2, e a original não. O domínio é sempre o da **original**.

## Assíntota horizontal: o que acontece longe

Compare o grau de cima com o de baixo:

| Graus | Longe, a função vai para | Exemplo |
| --- | --- | --- |
| de cima **menor** | $0$ | $\frac{x}{x^2 + 1} \to 0$ |
| **iguais** | a divisão dos líderes | $\frac{6x^2 + 1}{2x^2 - x} \to 3$ |
| de cima **maior** | cresce sem parar | $\frac{x^3}{x + 1}$ |

O motivo: divida tudo pela maior potência de baixo. Em $\frac{6x^2 + 1}{2x^2 - x}$:

$$
\frac{6 + \frac{1}{x^2}}{2 - \frac{1}{x}} \;\to\; \frac{6 + 0}{2 - 0} = 3
$$

> [!atencao] Dá para cruzar a horizontal
>
> A parede vertical nunca é atravessada: a função nem existe ali. A horizontal só fala do que acontece **longe**. No meio do caminho, a curva pode cruzá-la.

## Montar o gráfico inteiro

**$f(x) = \dfrac{x + 1}{x - 2}$**

1. **Domínio:** $x \neq 2$.
2. **Vertical:** $x = 2$.
3. **Horizontal:** graus iguais, líderes 1 e 1. $y = 1$.
4. **Raiz:** o de cima zera em $x = -1$.
5. **No eixo $y$:** $f(0) = -\frac{1}{2}$.

```figura
titulo: Primeiro as linhas, depois a curva
plano: -6 9 -5 7
altura: 280
passo: Trace as assíntotas: x = 2 e y = 1.
tracejado lilas: 2 -5 2 7 | x = 2 @ 3.2 -4.4
tracejado lilas: -6 1 9 1 | y = 1 @ -4.8 1.8
passo: Marque a raiz e o ponto do eixo y.
tracejado lilas: 2 -5 2 7 | x = 2 @ 3.2 -4.4
tracejado lilas: -6 1 9 1 | y = 1 @ -4.8 1.8
ponto ambar: -1 0
ponto ambar: 0 -0.5
passo: Encoste a curva nas linhas, sem tocar.
tracejado lilas: 2 -5 2 7 | x = 2 @ 3.2 -4.4
tracejado lilas: -6 1 9 1 | y = 1 @ -4.8 1.8
curva verde: (x+1)/(x-2) -6 1.5
curva verde: (x+1)/(x-2) 2.5 9
ponto ambar: -1 0
ponto ambar: 0 -0.5
```

## Onde aparece

**Custo médio.** Uma máquina de R\$ 1.000 faz camisetas a R\$ 15 cada. O custo por camiseta, fazendo $x$, é:

$$
c(x) = \frac{1000 + 15x}{x} = 15 + \frac{1000}{x}
$$

A primeira custa R\$ 1.015. A milésima leva a média a R\$ 16. A assíntota é $y = 15$: por mais que se produza, a média nunca chega ao custo do material.

## Indo mais fundo: assíntota inclinada

Se o grau de cima é **um** a mais que o de baixo, a curva persegue uma reta **inclinada**. Faça a [divisão de polinômios](/conceitos/divisao-de-polinomios):

$$
\frac{x^2 + 1}{x - 1} = \underbrace{x + 1}_{\text{a reta}} + \underbrace{\frac{2}{x - 1}}_{\text{some longe}}
$$

Quando $x$ é enorme, o resto vira migalha, e a função se confunde com $y = x + 1$.

## Treine

**1.** Ache as assíntotas de $f(x) = \dfrac{4x - 1}{2x + 6}$.

> [!resposta] Ver a resposta
>
> Vertical: $2x + 6 = 0$, então $x = -3$. Horizontal: graus iguais, $y = \frac{4}{2} = 2$.

**2.** $h(x) = \dfrac{x^2 - 9}{x^2 - 3x}$ tem buraco? E parede?

> [!resposta] Ver a resposta
>
> $\frac{(x - 3)(x + 3)}{x(x - 3)}$. O fator $(x - 3)$ se corta: **buraco** em $x = 3$. Sobra $x$ embaixo: **parede** em $x = 0$.

**3.** Um tanque tem 10 litros de água com 2 litros de suco concentrado já misturados (12 no total). Você acrescenta $x$ litros de concentrado. Que fração é concentrado, e para onde ela vai se $x$ crescer muito?

> [!resposta] Ver a resposta
>
> $f(x) = \frac{2 + x}{12 + x}$. Graus e líderes iguais: vai para **1**, ou 100%, sem nunca chegar, porque os 10 litros de água continuam lá.
