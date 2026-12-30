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

No chão, Pitágoras dá $p^2 = x^2 + y^2$. Subindo, o triângulo tem catetos $p$ e $z$:

$$
d^2 = p^2 + z^2 = x^2 + y^2 + z^2
$$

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

> [!nao] Todos os três entram
>
> Esquecer o $z$ dá a distância entre as **sombras**, no chão: $\sqrt{13} \approx 3,6$. Um avião em cima da sua cabeça estaria a distância zero.

## Cabe ou não cabe?

**Um bastão de 1,30 m cabe em uma caixa de 1,20 m por 40 cm por 30 cm?**

A maior reta é a diagonal: $\sqrt{120^2 + 40^2 + 30^2} = \sqrt{16900} = 130$ cm. **Cabe, na justa.**

E a diagonal de um cubo de lado $L$ é $L\sqrt{3} \approx 1,73L$. A do quadrado era $L\sqrt{2}$. O padrão continua.

## Que tipo de triângulo?

$A = (0, 0, 0)$, $B = (2, 2, 0)$, $C = (2, 0, 2)$. As três distâncias dão $\sqrt{8}$: é **equilátero**. No papel ninguém diria.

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

**Qual ponto do eixo $z$ está mais perto de $(3, 4, 7)$?** Um ponto do eixo é $(0, 0, k)$, e a distância ao quadrado é $25 + (7 - k)^2$. O menor valor é com $k = 7$: distância 5. Basta ir de lado, sem subir nem descer. É a [perpendicular](/conceitos/distancia-de-ponto-a-reta) outra vez.

## Treine

**1.** De $(0, 0, 0)$ a $(2, 3, 6)$.

> [!resposta] Ver a resposta
>
> $7$.

**2.** De $(1, -1, 4)$ a $(5, 7, 3)$.

> [!resposta] Ver a resposta
>
> $\sqrt{16 + 64 + 1} = 9$.

**3.** Diagonal de uma sala de 6 por 3 por 2.

> [!resposta] Ver a resposta
>
> $\sqrt{36 + 9 + 4} = 7$.
