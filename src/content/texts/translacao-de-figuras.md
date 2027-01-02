> [!definicao]
>
> A **translação** de vetor $\vec{v} = (h, k)$ leva cada ponto a

$$
(x, y) \to (x + h,\; y + k)
$$

> [!analogia] A gaveta
>
> Abra uma gaveta. Os talheres andam todos o **mesmo** tanto, na mesma direção. Nenhum gira, nenhum muda de vizinho. A gaveta inteira é uma translação, e basta saber quanto **um** garfo andou.

```figura
titulo: Arraste pelo vetor
plano: -5 8 -3 6
altura: igual
controle: h -4 4 4 0.5
controle: k -2 3 2 0.5
leitura: cada ponto anda ({h}, {k})
poligono neutro: 0 0 3 0 1 2
poligono verde: h k 3+h k 1+h 2+k
seta lilas: 0 0 h k
seta lilas: 3 0 3+h k
seta lilas: 1 2 1+h 2+k
```

## Mover pontos

**Triângulo $(0, 0)$, $(3, 0)$, $(1, 2)$ pelo vetor $(4, 2)$:**

```conta
Some o mesmo vetor em cada canto
(0 + 4,\; 0 + 2) = (4, 2) | o primeiro
(3 + 4,\; 0 + 2) = (7, 2) | o segundo
(1 + 4,\; 2 + 2) = (5, 4) | o terceiro
(7 - 4,\; 2 - 2) = (3, 0) | o lado de baixo, depois: o mesmo de antes
```

## Mover uma curva

**Leve a parábola $y = x^2$ em 3 para a direita e 1 para cima.**

### 1. O ponto novo

$X = x + 3$, $Y = y + 1$

### 2. Isole o velho

$x = X - 3$, $y = Y - 1$

### 3. Ponha na equação

$Y - 1 = (X - 3)^2$

### 4. Confira

o vértice foi de $(0, 0)$ para $(3, 1)$ ✓

```conta
Conferir com outro ponto
(2, 4): \quad 4 = 2^2 | está na parábola velha
(2 + 3,\; 4 + 1) = (5, 5) | mova o ponto
5 - 1 = (5 - 3)^2 | ponha na equação nova
4 = 4 | está na parábola nova
y = x^2 - 6x + 10 | aberta: $(x - 3)^2 + 1$
```

> [!nao] Direita é menos
>
> $(x - 3)^2$ vai para a **direita**. O motivo está no passo 2: para saber se o ponto novo está na curva nova, você **volta** e pergunta à curva velha. Voltar é subtrair.

## O que não muda

Tamanho, forma, ângulos, e também a **inclinação** das retas: toda reta vira uma paralela a ela. Vetores nem sentem: $\overrightarrow{P'Q'} = \overrightarrow{PQ}$, porque o deslocamento se cancela.

```conta
Por que o deslocamento se cancela
P' = P + \vec{v} \qquad Q' = Q + \vec{v} | os dois andam o mesmo tanto
Q' - P' = Q + \vec{v} - P - \vec{v} | chegada menos saída
Q' - P' = Q - P | o mesmo vetor: mesmo tamanho e mesma direção
```

## Mover a figura ou mover os eixos

São a mesma foto vista de dois jeitos. Levar a figura 3 para a direita dá os mesmos números que levar os [eixos](/conceitos/translacao-de-eixos) 3 para a **esquerda**. Quando os sinais parecerem trocados, pergunte qual dos dois está andando.

## Encadear

$(h_1, k_1)$ e depois $(h_2, k_2)$: anda $(h_1 + h_2,\; k_1 + k_2)$. A ordem não importa. Desfazer é somar $(-h, -k)$.

> [!sim] Não é matriz, e vira
>
> A translação não é [linear](/conceitos/o-que-e-uma-transformacao-linear): tira a origem do lugar. Com uma [coordenada a mais](/conceitos/coordenadas-homogeneas), ela vira uma matriz $3 \times 3$, e o computador pode juntá-la aos giros em uma conta só.

> [!atencao] Dois espelhos paralelos
>
> Refletir em uma reta e depois em outra paralela dá uma translação, pelo **dobro** da distância entre elas. É o corredor infinito do elevador espelhado.

```conta
Espelhos em $x = 2$ e $x = 5$
x \to 2 \cdot 2 - x = 4 - x | o primeiro espelho
4 - x \to 2 \cdot 5 - (4 - x) | o segundo, aplicado no resultado
= 10 - 4 + x = x + 6 | o sinal do $x$ voltou: é translação
6 = 2 \cdot (5 - 2) | o **dobro** da distância entre os espelhos
```

## Treine

**1.** $(2, -5)$ pelo vetor $(-3, 1)$.

> [!resposta] Ver a resposta
>
> $x$: $2 + (-3) = -1$.
>
> $y$: $-5 + 1 = -4$.
>
> $(-1, -4)$.

**2.** $x^2 + y^2 = 4$ levada em $(5, -2)$.

> [!resposta] Ver a resposta
>
> Troque $x$ por $x - 5$ e $y$ por $y - (-2) = y + 2$.
>
> $(x - 5)^2 + (y + 2)^2 = 4$.
>
> O centro foi de $(0, 0)$ para $(5, -2)$.

**3.** $y = 2x$ levada 3 para cima.

> [!resposta] Ver a resposta
>
> Troque $y$ por $y - 3$: $y - 3 = 2x$.
>
> $y = 2x + 3$.
>
> A inclinação continua 2.
