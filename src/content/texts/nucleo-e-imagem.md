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

---

```conta
O núcleo, com cada conta
x + y = 0 \quad y + z = 0 | as duas saídas têm de ser zero
z = t | três letras e duas equações: uma fica **livre**
y = -t | da segunda: $y = -z$
x = -y = t | da primeira: $x = -y$
(x, y, z) = (t, -t, t) = t(1, -1, 1) | com $t$ em evidência: uma reta
T(1, -1, 1) = (1 - 1, \; -1 + 1) = (0, 0) | confere: vai para o zero
```

```conta
A imagem alcança tudo
T(x, y, z) = x(1, 0) + y(1, 1) + z(0, 1) | separe por letra: a mistura das colunas
x = a \quad y = 0 \quad z = b | para chegar em um alvo $(a, b)$ qualquer
T(a, 0, b) = a(1, 0) + b(0, 1) = (a, b) | chegou: a imagem é o plano inteiro
```

Uma dimensão no núcleo e duas na imagem: $1 + 2 = 3$, a dimensão da entrada.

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

```conta
Todos os que chegam em $(5, 7)$
T(5, 0, 7) = (5 + 0, \; 0 + 7) = (5, 7) | um jeito de chegar
(5, 0, 7) + t(1, -1, 1) | some qualquer vetor do núcleo
= (5 + t, \; -t, \; 7 + t) | casa a casa
T = (5 + t - t, \; -t + 7 + t) | aplique $T$: o $t$ se cancela nas duas saídas
= (5, 7) | o mesmo destino, para **todo** $t$
```

> [!nao] Cada um na sua casa
>
> O núcleo é feito de **entradas**, e a imagem, de **saídas**. Para $T: \mathbb{R}^3 \to \mathbb{R}^2$, vetores do núcleo têm 3 números, e os da imagem, 2. Misturar os dois é o erro mais comum do assunto.

## Sem matriz também

**A derivada nos polinômios.** Núcleo: quem tem derivada zero, as **constantes**. É por isso que toda integral leva $+\,C$: somar algo do núcleo não muda a derivada. E a imagem da derivada em $P_3$ é $P_2$.

**A soma dos números de uma lista,** $T(x, y, z) = x + y + z$. Núcleo: listas que somam zero, um plano. Imagem: todos os números.

**A parte simétrica de uma matriz.** Núcleo: as antissimétricas. Imagem: as simétricas.

```conta
O núcleo da derivada em $P_3$
p = a + bx + cx^2 + dx^3 | um polinômio de grau até 3
p' = b + 2cx + 3dx^2 | derive termo a termo
b = 0 \quad 2c = 0 \quad 3d = 0 | para dar zero, cada coeficiente é zero
p = a | sobra só a constante: esse é o **núcleo**
(4x - x^2 + 2x^3)' = 4 - 2x + 6x^2 | e todo polinômio de grau até 2 é alcançado, como este
```

```conta
O núcleo da soma da lista
x + y + z = 0 \;\Rightarrow\; z = -x - y | duas letras livres, $x$ e $y$
(x, y, -x - y) | o vetor do núcleo, com as duas livres
= x(1, 0, -1) + y(0, 1, -1) | separe por letra
1 + 0 - 1 = 0 \quad 0 + 1 - 1 = 0 | os dois somam zero: geram o plano do núcleo
```

> [!sim] Dois extremos
>
> Núcleo só com o zero: nada se perde. Imagem igual ao espaço de chegada: nada falta. Quando os dois acontecem, há [volta](/conceitos/isomorfismos).

## Por que são subespaços

Se $T(\vec{u}) = \vec{0}$ e $T(\vec{v}) = \vec{0}$, então $T(\vec{u} + \vec{v}) = \vec{0} + \vec{0}$. A soma ficou no núcleo. E se $\vec{a} = T(\vec{u})$ e $\vec{b} = T(\vec{v})$ são alcançados, $\vec{a} + \vec{b} = T(\vec{u} + \vec{v})$ também é.

Com múltiplos é igual: $T(k\vec{u}) = k\,T(\vec{u}) = k\vec{0} = \vec{0}$ fica no núcleo, e $k\vec{a} = T(k\vec{u})$ fica na imagem.

## Treine

**1.** Núcleo e imagem de $T(x, y) = (x, 0)$.

> [!resposta] Ver a resposta
>
> Núcleo: $(x, 0) = (0, 0)$ pede $x = 0$, e o $y$ é livre. São os $(0, y)$: o eixo $y$.
>
> Imagem: as saídas são $(x, 0)$ com $x$ qualquer: o eixo $x$.

**2.** Núcleo de uma rotação de 30°.

> [!resposta] Ver a resposta
>
> Girar não muda o tamanho: $\lVert T(\vec{v}) \rVert = \lVert \vec{v} \rVert$.
>
> Se $T(\vec{v}) = \vec{0}$, então $\lVert \vec{v} \rVert = 0$, e $\vec{v} = \vec{0}$.
>
> Só o **zero**.

**3.** $T(x, y) = 2x - y$: núcleo?

> [!resposta] Ver a resposta
>
> $2x - y = 0$, então $y = 2x$.
>
> Os pontos são $(x, 2x) = x(1, 2)$: a reta $y = 2x$. Confira: $2 \cdot 1 - 2 = 0$ ✓.
