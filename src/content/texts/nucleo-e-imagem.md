> [!definicao]
>
> Para uma transformação linear $T: V \to W$:

- **núcleo**, $N(T)$: os $\vec{v}$ de $V$ com $T(\vec{v}) = \vec{0}$;
- **imagem**, $\text{Im}(T)$: todos os $T(\vec{v})$, os resultados possíveis em $W$.

> [!analogia] O projetor de cinema
>
> O filme é 3D na gravação, e a tela é plana. A **imagem** é o que pode aparecer: a tela, e nada fora dela. O **núcleo** é a direção que a câmera não registra: a profundidade. Andar reto na direção da lente não move o ator na tela. O que o filme mostra e o que ele esconde são duas perguntas, uma sobre a saída e outra sobre a entrada.

```figura
titulo: Projetar em uma direção inclinada
plano: -3.6 4.2 -2.4 3.8
altura: igual
eixos: nenhum
passo: A entrada: pontos do espaço.
eixos3 neutro: 3 3 2.8
ponto3 verde: -1 0.6 2
ponto3 verde: 0.8 1.6 1.4
ponto3 verde: 0.4 -1 1.8
passo: Cada um desce na mesma direção até o plano.
superficie3 neutro: u v 0 -2.4 2.4 -2.4 2.4
ponto3 verde: -1 0.6 2
ponto3 verde: 0.8 1.6 1.4
ponto3 verde: 0.4 -1 1.8
tracejado3 neutro: -1 0.6 2 -1 1.2 0
tracejado3 neutro: 0.8 1.6 1.4 0.8 2.02 0
tracejado3 neutro: 0.4 -1 1.8 0.4 -0.46 0
ponto3 ambar: -1 1.2 0
ponto3 ambar: 0.8 2.02 0
ponto3 ambar: 0.4 -0.46 0
passo: Imagem: o plano. Núcleo: a reta naquela direção, que vai toda para a origem.
superficie3 ambar: u v 0 -2.4 2.4 -2.4 2.4
segmento3 lilas: 0 -0.84 2.8 0 0.6 -2
ponto3 neutro: 0 0 0
```

## Calcular os dois

**$T(x, y, z) = (x + y,\; y + z)$.**

### 1. Núcleo

$x + y = 0$ e $y + z = 0$

### 2. Livre: z = t

$y = -t$, $x = t$

### 3. Base do núcleo

$(1, -1, 1)$: uma **reta**

### 4. Imagem

Colunas $(1, 0)$, $(1, 1)$, $(0, 1)$: alcançam **todo** o plano

## Com a matriz

Se $T(\vec{x}) = A\vec{x}$, os nomes já são conhecidos:

| Da transformação | Da matriz |
| --- | --- |
| núcleo | [espaço nulo](/conceitos/nucleo-de-uma-matriz) |
| imagem | [espaço coluna](/conceitos/espaco-coluna-e-espaco-linha) |
| $\dim \text{Im}$ | [posto](/conceitos/posto-de-uma-matriz) |
| $\dim N$ | nulidade |

## Perguntas que eles respondem

**“$\vec{b}$ é alcançável?”** É perguntar se $\vec{b}$ está na imagem.

**“Há mais de um jeito de chegar lá?”** É perguntar se o núcleo tem algo além do zero. Se $T(\vec{v}) = \vec{b}$, os outros que chegam em $\vec{b}$ são $\vec{v} + $ núcleo: a reta do desenho, deslocada até passar por $\vec{v}$.

> [!nao] Cada um na sua casa
>
> O núcleo é feito de **entradas**, e a imagem, de **saídas**. Para $T: \mathbb{R}^3 \to \mathbb{R}^2$, vetores do núcleo têm 3 números, e os da imagem, 2. Misturar os dois é o erro mais comum do assunto.

## Sem matriz também

**A derivada nos polinômios.** Núcleo: quem tem derivada zero, as **constantes**. É por isso que toda integral leva $+\,C$: somar algo do núcleo não muda a derivada. E a imagem da derivada em $P_3$ é $P_2$.

**A soma dos números de uma lista,** $T(x, y, z) = x + y + z$. Núcleo: listas que somam zero, um plano. Imagem: todos os números.

**A parte simétrica de uma matriz.** Núcleo: as antissimétricas. Imagem: as simétricas.

> [!sim] Dois extremos
>
> Núcleo só com o zero: nada se perde. Imagem igual ao espaço de chegada: nada falta. Quando os dois acontecem, há [volta](/conceitos/isomorfismos).

## Por que são subespaços

Se $T(\vec{u}) = \vec{0}$ e $T(\vec{v}) = \vec{0}$, então $T(\vec{u} + \vec{v}) = \vec{0} + \vec{0}$. A soma ficou no núcleo. E se $\vec{a} = T(\vec{u})$ e $\vec{b} = T(\vec{v})$ são alcançados, $\vec{a} + \vec{b} = T(\vec{u} + \vec{v})$ também é.

## Treine

**1.** Núcleo e imagem de $T(x, y) = (x, 0)$.

> [!resposta] Ver a resposta
>
> Núcleo: o eixo $y$. Imagem: o eixo $x$.

**2.** Núcleo de uma rotação de 30°.

> [!resposta] Ver a resposta
>
> Só o **zero**: nenhum outro vetor vira nada.

**3.** $T(x, y) = 2x - y$: núcleo?

> [!resposta] Ver a resposta
>
> A reta $y = 2x$.
