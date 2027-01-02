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

```conta
Duas contas da tabela
f(1,99) = \frac{1,99 + 1}{1,99 - 2} = \frac{2,99}{-0,01} = -299 | em cima quase 3; embaixo, um negativo minúsculo
f(2,01) = \frac{3,01}{0,01} = 301 | agora o de baixo é positivo: mudou o sinal
```

À esquerda, ela despenca. À direita, dispara.

## Buraco: quando o fator se corta

```conta
Cortar o fator
g(x) = \frac{x^2 - 4}{x - 2} | em $x = 2$: $\frac{0}{0}$, não existe
= \frac{(x - 2)(x + 2)}{x - 2} | diferença de quadrados
= x + 2 \qquad (x \neq 2) | corte; a proibição continua
g(2,001) = 4,001 \quad g(1,999) = 3,999 | perto do 2, a altura é quase 4: nada dispara
```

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

```conta
Dividir pelo mais forte
\frac{6x^2 + 1}{2x^2 - x} = \frac{\frac{6x^2}{x^2} + \frac{1}{x^2}}{\frac{2x^2}{x^2} - \frac{x}{x^2}} | divida os quatro termos por $x^2$
= \frac{6 + \frac{1}{x^2}}{2 - \frac{1}{x}} | simplifique cada um
\to \frac{6 + 0}{2 - 0} = 3 | $x$ enorme: 1 dividido por ele vira quase nada
x = 1000: \; \frac{6000001}{1999000} \approx 3,0015 | com um número grande
```

> [!atencao] Dá para cruzar a horizontal
>
> A parede vertical nunca é atravessada: a função nem existe ali. A horizontal só fala do que acontece **longe**. No meio do caminho, a curva pode cruzá-la.

## Montar o gráfico inteiro

**$f(x) = \dfrac{x + 1}{x - 2}$**

1. **Domínio:** $x \neq 2$.
2. **Vertical:** $x = 2$.
3. **Horizontal:** graus iguais, líderes 1 e 1. $y = 1$.
4. **Raiz:** o de cima zera em $x = -1$.
5. **No eixo $y$:** $f(0) = \frac{0 + 1}{0 - 2} = -\frac{1}{2}$.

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

```conta
De onde vem
x^2 + 1 = (x^2 - 1) + 2 | separe um pedaço que $x - 1$ divide
= (x - 1)(x + 1) + 2 | diferença de quadrados
\frac{x^2 + 1}{x - 1} = x + 1 + \frac{2}{x - 1} | divida os dois pedaços por $x - 1$
x = 101: \; 102 + \frac{2}{100} = 102,02 | longe, a distância até a reta é de 0,02
```

Quando $x$ é enorme, o resto vira migalha, e a função se confunde com $y = x + 1$.

## Treine

**1.** Ache as assíntotas de $f(x) = \dfrac{4x - 1}{2x + 6}$.

> [!resposta] Ver a resposta
>
> Vertical: $2x + 6 = 0$ dá $x = -3$. Em cima, $4 \cdot (-3) - 1 = -13$, que não é zero: **parede em $x = -3$**.
>
> Horizontal: graus iguais, divida os líderes. **$y = \frac{4}{2} = 2$**.

**2.** $h(x) = \dfrac{x^2 - 9}{x^2 - 3x}$ tem buraco? E parede?

> [!resposta] Ver a resposta
>
> Fatore: $\frac{(x - 3)(x + 3)}{x(x - 3)}$.
>
> O fator $(x - 3)$ se corta: **buraco** em $x = 3$, na altura $\frac{3 + 3}{3} = 2$.
>
> Sobra $\frac{x + 3}{x}$, com $x$ embaixo: **parede** em $x = 0$.

**3.** Um tanque tem 10 litros de água com 2 litros de suco concentrado já misturados (12 no total). Você acrescenta $x$ litros de concentrado. Que fração é concentrado, e para onde ela vai se $x$ crescer muito?

> [!resposta] Ver a resposta
>
> Concentrado: $2 + x$. Total: $12 + x$. Então $f(x) = \frac{2 + x}{12 + x}$.
>
> Graus iguais, líderes 1 e 1: vai para **1**, ou 100%.
>
> Com $x = 988$: $\frac{990}{1000} = 99\%$. Nunca chega a 100%, porque os 10 litros de água continuam lá.
