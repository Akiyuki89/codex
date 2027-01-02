> [!definicao]
>
> A distância entre dois pontos do espaço é a raiz da soma dos quadrados das **três diferenças**:

$$
d = \sqrt{(\Delta x)^2 + (\Delta y)^2 + (\Delta z)^2}
$$

$\Delta x = x_2 - x_1$ é o quanto muda o $x$, e assim para as outras.

> [!analogia] A vassoura no armário
>
> A vassoura não cabe em pé, nem deitada no fundo. Você a coloca torta: do canto de baixo, na frente, até o canto de cima, no fundo. É a **maior** reta que cabe em um armário. O tamanho dela é a distância entre dois cantos opostos.

```figura
titulo: Pitágoras no chão, e outra vez para cima
plano: -3 5 -3.4 4
altura: igual
eixos: nenhum
vista: 15 22
segmento3 neutro: 0 0 0 4 0 0
segmento3 neutro: 0 0 0 0 4 0
segmento3 neutro: 0 0 0 0 0 3
segmento3 neutro: 4 0 0 4 0 3
segmento3 neutro: 0 4 0 0 4 3
segmento3 neutro: 0 0 3 4 0 3
segmento3 neutro: 0 0 3 0 4 3
segmento3 neutro: 4 0 3 4 4 3
segmento3 neutro: 0 4 3 4 4 3
segmento3 neutro: 4 0 0 4 4 0
segmento3 neutro: 0 4 0 4 4 0
segmento3 neutro: 4 4 0 4 4 3
passo: Uma caixa. Qual é a distância entre os cantos opostos?
ponto3 ambar: 0 0 0
ponto3 ambar: 4 4 3
passo: Primeiro a diagonal do chão: √(x² + y²).
segmento3 verde: 0 0 0 4 4 0
ponto3 ambar: 0 0 0
ponto3 ambar: 4 4 3
passo: Ela e a altura formam outro triângulo retângulo.
poligono3 lilas: 0 0 0 4 4 0 4 4 3
segmento3 ambar: 0 0 0 4 4 3
ponto3 ambar: 0 0 0
ponto3 ambar: 4 4 3
```

## Por que mais um quadrado basta

São dois triângulos retângulos: um deitado no chão e outro em pé, apoiado na diagonal do primeiro.

```conta
Pitágoras duas vezes
p^2 = (\Delta x)^2 + (\Delta y)^2 | no chão: $p$ é a diagonal, os catetos são $\Delta x$ e $\Delta y$
d^2 = p^2 + (\Delta z)^2 | em pé: agora $p$ é cateto, e o outro é a subida
d^2 = (\Delta x)^2 + (\Delta y)^2 + (\Delta z)^2 | troque o $p^2$ pelo que ele vale
d = \sqrt{(\Delta x)^2 + (\Delta y)^2 + (\Delta z)^2} | tire a raiz no fim
```

A diagonal do chão entra **ao quadrado**, então nem é preciso tirar a raiz dela.

## Passo a passo

**De $(1, 2, 3)$ a $(3, 5, 9)$.**

### 1. Diferenças

$2$, $3$ e $6$

### 2. Quadrados

$4$, $9$ e $36$

### 3. Some

$49$

### 4. Raiz

$d = 7$

Com os dois triângulos separados, dá para ver cada etapa:

```conta
De $(1, 2, 3)$ a $(3, 5, 9)$
\Delta x = 3 - 1 = 2 | chegada menos saída
\Delta y = 5 - 2 = 3 | o mesmo no $y$
\Delta z = 9 - 3 = 6 | e na altura
p^2 = 2^2 + 3^2 = 13 | a diagonal do chão, ao quadrado
d^2 = 13 + 6^2 = 49 | some a subida ao quadrado
d = \sqrt{49} = 7 | a distância
```

> [!nao] Todos os três entram
>
> Esquecer o $z$ dá a distância entre as **sombras**, no chão: $\sqrt{13} \approx 3,6$. Um avião em cima da sua cabeça estaria a distância zero.

## Cabe ou não cabe?

**Um bastão de 1,30 m cabe em uma caixa de 1,20 m por 40 cm por 30 cm?**

A maior reta é a diagonal. Com tudo em centímetros:

```conta
A diagonal da caixa
d^2 = 120^2 + 40^2 + 30^2 | as três medidas são as três diferenças
d^2 = 14400 + 1600 + 900 | calcule os quadrados
d^2 = 16900 | some
d = 130 \text{ cm} | $130 \cdot 130 = 16900$: **cabe, na justa**
```

E a diagonal de um cubo de lado $L$?

```conta
A diagonal do cubo
d^2 = L^2 + L^2 + L^2 | as três medidas são iguais
d^2 = 3L^2 | some
d = L\sqrt{3} \approx 1,73L | a raiz de $L^2$ é $L$
L = 2: \quad d = 2\sqrt{3} \approx 3,46 | um cubo de lado 2
```

A do quadrado era $L\sqrt{2}$. O padrão continua.

## Que tipo de triângulo?

$A = (0, 0, 0)$, $B = (2, 2, 0)$, $C = (2, 0, 2)$.

```conta
Medir os três lados
AB^2 = 2^2 + 2^2 + 0^2 = 8 | as diferenças são 2, 2 e 0
AC^2 = 2^2 + 0^2 + 2^2 = 8 | as diferenças são 2, 0 e 2
BC^2 = 0^2 + (-2)^2 + 2^2 = 8 | $C - B$: $2-2$, $0-2$ e $2-0$
AB = AC = BC = \sqrt{8} | os três iguais: **equilátero**
```

No papel ninguém diria.

## O mesmo truque, sem desenho

Nada na conta exige que sejam três números. Com quatro:

$$
d = \sqrt{(\Delta x)^2 + (\Delta y)^2 + (\Delta z)^2 + (\Delta w)^2}
$$

Ninguém enxerga quatro dimensões, e a conta não se importa.

> [!sim] Para que serve distância em mil dimensões?
>
> Descreva uma música por mil números: batida, volume, timbre… Duas músicas **parecidas** têm distância pequena. Recomendar a próxima é procurar a mais perto. O espaço é inventado, e a régua é esta mesma.

## O ponto mais perto

**Qual ponto do eixo $z$ está mais perto de $(3, 4, 7)$?** Um ponto do eixo é $(0, 0, k)$.

```conta
Escolher o melhor $k$
d^2 = 3^2 + 4^2 + (7 - k)^2 | a distância de $(3, 4, 7)$ a $(0, 0, k)$
d^2 = 25 + (7 - k)^2 | o 25 não depende de $k$
(7 - k)^2 \geq 0 | um quadrado nunca é negativo; o menor é zero
k = 7 \;\Rightarrow\; d^2 = 25 | o quadrado some
d = 5 | o ponto é $(0, 0, 7)$, na mesma altura
```

Basta ir de lado, sem subir nem descer. É a [perpendicular](/conceitos/distancia-de-ponto-a-reta) outra vez.

## Treine

**1.** De $(0, 0, 0)$ a $(2, 3, 6)$.

> [!resposta] Ver a resposta
>
> As diferenças são 2, 3 e 6.
>
> $d^2 = 4 + 9 + 36 = 49$.
>
> $d = 7$.

**2.** De $(1, -1, 4)$ a $(5, 7, 3)$.

> [!resposta] Ver a resposta
>
> Diferenças: $5 - 1 = 4$; $7 - (-1) = 8$; $3 - 4 = -1$.
>
> $d^2 = 16 + 64 + 1 = 81$.
>
> $d = 9$.

**3.** Diagonal de uma sala de 6 por 3 por 2.

> [!resposta] Ver a resposta
>
> $d^2 = 6^2 + 3^2 + 2^2 = 36 + 9 + 4 = 49$.
>
> $d = 7$.
