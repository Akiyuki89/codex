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

**Triângulo $(0, 0)$, $(3, 0)$, $(1, 2)$ pelo vetor $(4, 2)$:** $(4, 2)$, $(7, 2)$, $(5, 4)$. Só isso.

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

> [!nao] Direita é menos
>
> $(x - 3)^2$ vai para a **direita**. O motivo está no passo 2: para saber se o ponto novo está na curva nova, você **volta** e pergunta à curva velha. Voltar é subtrair.

## O que não muda

Tamanho, forma, ângulos, e também a **inclinação** das retas: toda reta vira uma paralela a ela. Vetores nem sentem: $\overrightarrow{P'Q'} = \overrightarrow{PQ}$, porque o deslocamento se cancela.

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

## Treine

**1.** $(2, -5)$ pelo vetor $(-3, 1)$.

> [!resposta] Ver a resposta
>
> $(-1, -4)$.

**2.** $x^2 + y^2 = 4$ levada em $(5, -2)$.

> [!resposta] Ver a resposta
>
> $(x - 5)^2 + (y + 2)^2 = 4$.

**3.** $y = 2x$ levada 3 para cima.

> [!resposta] Ver a resposta
>
> $y = 2x + 3$.
