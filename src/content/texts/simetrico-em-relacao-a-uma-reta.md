> [!definicao]
>
> O **simétrico** de $P$ em relação à reta $r$ é o $P'$ tal que $r$ é a [mediatriz](/conceitos/mediatriz-e-bissetriz) de $PP'$: mesma distância, na perpendicular, do outro lado.

> [!analogia] Você e o espelho
>
> Fique a um metro do espelho: a sua imagem está a um metro **atrás** dele, bem em frente a você. Você não a vê de lado nem mais perto. A linha entre os dois é perpendicular ao vidro, e o vidro está no meio.

```figura
titulo: Mova o ponto, veja a imagem
plano: -2 7.4 -2 5.6
altura: igual
controle: p 0 6 1 0.5
controle: q 0 5 5 0.5
leitura: P = ({p}, {q}). Pé: ({p-(p+q*2-6)/5}, {q-2*(p+q*2-6)/5}). Imagem: ({p-2*(p+q*2-6)/5}, {q-4*(p+q*2-6)/5})
curva neutro: 3-x/2
tracejado lilas: p q p-2*(p+q*2-6)/5 q-4*(p+q*2-6)/5
ponto verde: p q | P
ponto lilas: p-(p+q*2-6)/5 q-2*(p+q*2-6)/5
ponto ambar: p-2*(p+q*2-6)/5 q-4*(p+q*2-6)/5 | P′ @ p-2*(p+q*2-6)/5-0.4 q-4*(p+q*2-6)/5
```

## Passo a passo

**$P(1, 5)$ e a reta $x + 2y = 6$.**

### 1. Quanto P erra

$1 + 10 - 6 = 5$

### 2. Divida por a² + b²

$k = \frac{5}{1 + 4} = 1$

### 3. O pé: ande k vezes (a, b) para trás

$F = (1, 5) - 1 \cdot (1, 2) = (0, 3)$

### 4. O simétrico: ande o dobro

$P' = (1, 5) - 2 \cdot (1, 2) = (-1, 1)$

### 5. Confira

$F$ está na reta: $0 + 6 = 6$ ✓. $F$ é o meio ✓.

Em fórmula, para $ax + by + c = 0$:

$$
P' = P - 2\,\frac{ax_0 + by_0 + c}{a^2 + b^2}\,(a, b)
$$

Funciona porque $(a, b)$ é **perpendicular** à reta. É a [projeção](/conceitos/projecao-de-um-vetor-em-outro) disfarçada.

## O jeito longo, para entender

Reta perpendicular por $P$: $2x - y = -3$. Cruze com $x + 2y = 6$: $F(0, 3)$. Depois $P' = 2F - P = (-1, 1)$ ✓. Dá mais trabalho, e não exige memória.

> [!nao] Parar no pé
>
> O pé é o **meio** do caminho. Quem entrega $F$ como resposta projetou, não refletiu.

## O caminho mais curto que toca a parede

**De $A(0, 3)$ você precisa encostar no eixo $x$ (o rio) e ir até $B(6, 5)$. Onde tocar?**

```figura
titulo: Mova o ponto de toque
plano: -1 7.4 -5.6 6
altura: igual
controle: x 0 6 4 0.25
leitura: caminho = {raiz(x^2+9)+raiz((6-x)^2+25)}. O menor é 10
segmento lilas: -1 0 7.4 0
tracejado neutro: x 0 6 -5
tracejado neutro: 0 3 6 -5
segmento verde: 0 3 x 0
segmento verde: x 0 6 5
ponto ambar: 0 3 | A @ -0.4 3.4
ponto ambar: 6 5 | B @ 6.3 5.5
ponto erro: 6 -5 | B′ @ 6.6 -5
ponto verde: x 0
```

### 1. Reflita B no rio

$B' = (6, -5)$

### 2. O caminho até B é igual ao até B′

a reflexão não muda distâncias

### 3. O mais curto até B′ é reto

de $(0, 3)$ a $(6, -5)$: tamanho $10$

### 4. Onde cruza o rio

$x = 2,25$

No ponto ótimo, os dois ângulos com o rio são **iguais**. É a lei da reflexão da luz: ela anda pelo caminho mais rápido. E é assim que se mira na tabela da sinuca: na **imagem** da bola.

## Treine

**1.** Simétrico de $(4, 1)$ na reta $y = x$.

> [!resposta] Ver a resposta
>
> $(1, 4)$.

**2.** Simétrico da origem em $3x + 4y = 25$.

> [!resposta] Ver a resposta
>
> $k = -1$: pé $(3, 4)$, imagem $(6, 8)$.

**3.** Simétrico de $(5, 2)$ na reta $x = 3$.

> [!resposta] Ver a resposta
>
> $(1, 2)$.
