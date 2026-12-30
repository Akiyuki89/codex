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

É a definição de inclinação entre o ponto fixo e um ponto qualquer, $m = \frac{y - y_0}{x - x_0}$, com o denominador passado para o outro lado.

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

Outra saída é exigir que $(x, y)$ esteja [alinhado](/conceitos/tres-pontos-alinhados) com os dois pontos. Por $(2, 1)$ e $(5, 10)$, a direção é $(3, 9)$, e

$$
3(y - 1) - 9(x - 2) = 0 \quad\Rightarrow\quad 3x - y - 5 = 0
$$

É a mesma reta. Este caminho não divide, então funciona até para a reta em pé.

## Da vida para a equação

**Uma caixa-d'água tinha 500 litros às 8h e 380 às 10h, baixando sempre no mesmo ritmo. Quando ela seca?**

$m = \frac{380 - 500}{2} = -60$ litros por hora. Contando as horas a partir das 8h, $V = -60t + 500$. Zera em $t = \frac{500}{60} \approx 8,3$ horas: por volta das **16h20**.

> [!atencao] A reta não conhece limites
>
> Pela equação, às 20h haveria $-220$ litros. A conta continua certa, mas a caixa já secou. O modelo vale **enquanto** a situação valer.

## Treine

**1.** Reta por $(1, 4)$ com $m = -2$.

> [!resposta] Ver a resposta
>
> $y - 4 = -2(x - 1)$, ou $y = -2x + 6$.

**2.** Reta por $(-1, 3)$ e $(3, 5)$.

> [!resposta] Ver a resposta
>
> $m = \frac{1}{2}$. $y = \frac{1}{2}x + \frac{7}{2}$.

**3.** Reta por $(4, -2)$ e $(4, 9)$.

> [!resposta] Ver a resposta
>
> Em pé: $x = 4$.
