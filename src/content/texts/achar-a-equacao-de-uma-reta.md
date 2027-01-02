> [!definicao]
>
> Conhecendo **um ponto** $(x_0, y_0)$ e a **inclinação** $m$, a reta é

$$
y - y_0 = m\,(x - x_0)
$$

Essa é a equação **ponto-inclinação**, ou fundamental.

> [!analogia] Continuar a cerca
>
> Você acha uma estaca no mato e sabe para que lado a cerca ia. Só isso já permite refazer a cerca inteira: ponha a régua na estaca, gire até o rumo certo e risque. Um ponto **prende**; uma direção **orienta**. Toda reta sai desse par.

```figura
titulo: Prenda em um ponto, escolha o rumo
plano: -2 7 -2 6
altura: igual
controle: m -3 3 0.5 0.25
leitura: y − 2 = {m}(x − 3)   →   y = {m}x + ({2-3*m})
curva verde: 2+m*(x-3)
ponto ambar: 3 2 | (3, 2) @ 3.9 1.5
```

## Com dois pontos

**Por $(2, 1)$ e $(5, 10)$.**

### 1. Inclinação

$m = \frac{10 - 1}{5 - 2} = 3$

### 2. Escolha um ponto

$(2, 1)$

### 3. Monte

$y - 1 = 3(x - 2)$

### 4. Arrume

$y = 3x - 5$

**Teste no ponto que não foi usado:** $3 \cdot 5 - 5 = 10$. Certo. Esse teste pega quase todo erro, e custa cinco segundos.

## De onde vem a fórmula

É a definição de inclinação, entre o ponto fixo e um ponto **qualquer** da reta.

```conta
Da inclinação para a fórmula
m = \frac{y - y_0}{x - x_0} | subida dividida por avanço, do ponto fixo até $(x, y)$
m\,(x - x_0) = y - y_0 | multiplique os dois lados pelo denominador
y - y_0 = m\,(x - x_0) | troque os lados de lugar
```

Com os números de cima:

```conta
De $y - 1 = 3(x - 2)$ até $y = 3x - 5$
y - 1 = 3(x - 2) | ponto $(2, 1)$ e inclinação 3
y - 1 = 3x - 6 | o 3 multiplica os dois de dentro
y = 3x - 6 + 1 | passe o $-1$ para a direita
y = 3x - 5 | junte os números
```

> [!nao] Os sinais dentro dos parênteses
>
> Com o ponto $(-4, -1)$, fica $y + 1 = m(x + 4)$. Menos com menos é mais. Escreva $y - (-1)$ primeiro se tiver dúvida.

## Que pista você tem?

| Pista | O que fazer |
| --- | --- |
| dois pontos | calcule $m$, use um deles |
| ponto e $m$ | direto na fórmula |
| ponto e ângulo | $m = \tan\theta$ |
| ponto e **paralela** a outra | copie o $m$ da outra |
| ponto e **perpendicular** | $m = -\frac{1}{m'}$ |
| os cortes nos eixos | [segmentária](/conceitos/equacao-segmentaria-da-reta) |
| dois pontos com o mesmo $x$ | $x = $ esse valor |

As linhas de [paralela](/conceitos/retas-paralelas) e [perpendicular](/conceitos/retas-perpendiculares) têm tópicos próprios.

## Pelo desenho

Ache dois lugares em que a reta passe **exatamente** em uma esquina do quadriculado. Conte quantos quadrados sobe e quantos anda. Não confie em pontos no meio do quadrado: um pequeno erro de leitura entorta tudo.

## Com o xis, sem dividir

Outra saída é exigir que $(x, y)$ esteja [alinhado](/conceitos/tres-pontos-alinhados) com os dois pontos. Por $(2, 1)$ e $(5, 10)$, a direção é $(3, 9)$:

```conta
A reta pela conta em xis
\vec{u} = (3, 9) \qquad \vec{w} = (x - 2,\; y - 1) | do primeiro ponto ao segundo, e do primeiro a um ponto qualquer
3(y - 1) - 9(x - 2) = 0 | alinhados: a conta em xis dá zero
3y - 3 - 9x + 18 = 0 | abra os parênteses
-9x + 3y + 15 = 0 | junte os números
3x - y - 5 = 0 | divida tudo por $-3$
```

É a mesma reta. Este caminho não divide, então funciona até para a reta em pé.

## Da vida para a equação

**Uma caixa-d'água tinha 500 litros às 8h e 380 às 10h, baixando sempre no mesmo ritmo. Quando ela seca?**

```conta
Da medida para a previsão
m = \frac{380 - 500}{10 - 8} = \frac{-120}{2} = -60 | perde 60 litros por hora
V = -60t + 500 | $t$ conta as horas desde as 8h, quando havia 500
0 = -60t + 500 | seca quer dizer volume zero
t = \frac{500}{60} \approx 8,33 | passe o $60t$ e divida por 60
8\text{h} + 8\text{h}20 = 16\text{h}20 | 0,33 de hora são 20 minutos: $0,33 \cdot 60 \approx 20$
```

Ela seca por volta das **16h20**.

> [!atencao] A reta não conhece limites
>
> Pela equação, às 20h haveria $-220$ litros. A conta continua certa, mas a caixa já secou. O modelo vale **enquanto** a situação valer.

## Treine

**1.** Reta por $(1, 4)$ com $m = -2$.

> [!resposta] Ver a resposta
>
> $y - 4 = -2(x - 1)$.
>
> Abra: $y - 4 = -2x + 2$.
>
> Passe o 4: **$y = -2x + 6$**.
>
> Confira: em $x = 1$, $-2 + 6 = 4$.

**2.** Reta por $(-1, 3)$ e $(3, 5)$.

> [!resposta] Ver a resposta
>
> $m = \frac{5 - 3}{3 - (-1)} = \frac{2}{4} = \frac{1}{2}$.
>
> $y - 3 = \frac{1}{2}(x + 1)$, então $y = \frac{1}{2}x + \frac{1}{2} + 3$.
>
> **$y = \frac{1}{2}x + \frac{7}{2}$**.
>
> Confira em $x = 3$: $\frac{3}{2} + \frac{7}{2} = 5$.

**3.** Reta por $(4, -2)$ e $(4, 9)$.

> [!resposta] Ver a resposta
>
> Andou $4 - 4 = 0$: a divisão não existe.
>
> Os dois pontos têm $x = 4$, então a reta está em pé: **$x = 4$**.
