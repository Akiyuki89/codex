> [!definicao]
>
> Uma reta divide o plano em dois **semiplanos**. A inequação

$$
ax + by + c > 0
$$

descreve **um** dos lados, sem a reta. Com $\geq$, a reta entra junto.

> [!analogia] A faixa amarela do metrô
>
> A faixa no chão divide a plataforma: de um lado, seguro; do outro, não. A regra “fique atrás da faixa” não fala de um ponto nem da faixa: fala de um **lado inteiro**. E ela vale para qualquer lugar daquele lado, colado na linha ou lá no fundo.

```figura
titulo: De que lado está o ponto?
plano: -4 6 -3 5
altura: igual
controle: a -3.5 5.5 1 0.5
controle: b -2.5 4.5 3 0.5
leitura: x + 2y − 4 = {a+2*b-4}   (positivo: lado verde)
poligono verde: -4 5 6 5 6 -1 -4 4
segmento neutro: -4 4 6 -1
ponto ambar: a b
```

## Passo a passo

**Desenhe $x + 2y - 4 > 0$.**

### 1. Trace a reta

Corta em $(4, 0)$ e $(0, 2)$

### 2. Escolha um teste

A origem, $(0, 0)$

### 3. Troque

$0 + 0 - 4 = -4$

### 4. Decida

Não é $> 0$: pinte o **outro** lado

## Por que um ponto só decide o lado inteiro

O valor de $ax + by + c$ só troca de sinal passando pelo **zero**, e zero quer dizer “em cima da reta”. Dentro de um lado, não há como trocar. Veja com $x + 2y - 4$:

```conta
Três pontos de cada lado
(0, 0): \quad 0 + 0 - 4 = -4 | negativo
(1, 1): \quad 1 + 2 - 4 = -1 | mais perto da reta, e ainda negativo
(2, 1): \quad 2 + 2 - 4 = 0 | zero: está **na** reta
(3, 2): \quad 3 + 4 - 4 = 3 | passou a reta: positivo
(5, 5): \quad 5 + 10 - 4 = 11 | mais longe, e continua positivo
```

> [!sim] A origem é o melhor teste
>
> Com zeros, a conta é só o $c$. Se a reta passa pela origem, use $(1, 0)$ ou $(0, 1)$.

> [!nao] O sinal não diz “acima”
>
> $x - 2y > 0$ pinta o lado de **baixo**, porque o $y$ tem sinal de menos. Só com o $y$ isolado, $y > \ldots$, é que “maior” quer dizer acima. Ao dividir por número negativo, a [desigualdade vira](/conceitos/inequacoes).

```conta
Isolar o $y$ em $x - 2y > 0$
-2y > -x | passe o $x$ para a direita
y < \frac{x}{2} | divida por $-2$, que é negativo: o sinal **vira**
(4, 1): \quad 4 - 2 \cdot 1 = 2 > 0 | um ponto abaixo da reta serve: $1 < \frac{4}{2}$
```

## Fronteira cheia ou tracejada

- $\geq$ ou $\leq$: a reta **faz parte**. Linha cheia.
- $>$ ou $<$: a reta **não faz**. Linha tracejada.

“No máximo 100 quilos” inclui 100. “Menos de 100 quilos”, não.

## Várias condições ao mesmo tempo

Cada condição corta a folha. O que sobra depois de todas é a **região possível**.

**Uma doceria faz $x$ bolos e $y$ tortas.** O bolo gasta 1 hora de forno e 2 kg de farinha. A torta gasta 1 hora e 1 kg. Há 8 horas e 12 kg por dia.

$$
x + y \leq 8 \qquad 2x + y \leq 12 \qquad x \geq 0 \qquad y \geq 0
$$

```figura
titulo: O que a doceria consegue fazer em um dia
plano: -0.8 9.4 -0.8 9.4
altura: igual
passo: Forno: x + y ≤ 8.
poligono verde: 0 0 8 0 0 8
passo: Farinha: 2x + y ≤ 12.
tracejado neutro: 8 0 0 8
poligono lilas: 0 0 6 0 1.5 9 0 9
passo: As duas juntas: o que sobra é um polígono.
tracejado neutro: 8 0 0 8
tracejado neutro: 6 0 1.5 9
poligono ambar: 0 0 6 0 4 4 0 8
passo: Os cantos são os candidatos a melhor plano.
poligono neutro: 0 0 6 0 4 4 0 8
ponto ambar: 0 0
ponto ambar: 6 0 | (6, 0) @ 6.6 0.6
ponto ambar: 4 4 | (4, 4) @ 4.8 4.4
ponto ambar: 0 8 | (0, 8) @ 0.9 8.4
```

Os cantos da região são cruzamentos de duas fronteiras:

```conta
De onde vem o canto $(4, 4)$
x + y = 8 \qquad 2x + y = 12 | o limite do forno e o da farinha, usados por inteiro
(2x + y) - (x + y) = 12 - 8 | subtraia a primeira da segunda: o $y$ some
x = 4 | bolos
y = 8 - 4 = 4 | tortas: o canto é $(4, 4)$
```

Os outros: no eixo $x$, a farinha acaba antes, em $2x = 12$, ou $x = 6$. No eixo $y$, o forno acaba antes, em $y = 8$.

## O melhor está em um canto

Se o bolo dá 30 reais de lucro e a torta, 20, qual é o melhor plano? O lucro é $30x + 20y$. Compare só os cantos:

| Canto | Lucro |
| --- | --- |
| $(0, 0)$ | $0$ |
| $(6, 0)$ | $180$ |
| $(4, 4)$ | $\mathbf{200}$ |
| $(0, 8)$ | $160$ |

Quatro bolos e quatro tortas. Por que só os cantos? As retas de “mesmo lucro” são paralelas. Empurre-as na direção em que o lucro cresce: a última vez que tocam a região é em um **canto**, ou ao longo de um lado inteiro.

```conta
Cada canto, com a conta
(0, 0): \quad 30 \cdot 0 + 20 \cdot 0 = 0 | nada feito, nada ganho
(6, 0): \quad 30 \cdot 6 + 20 \cdot 0 = 180 | só bolos
(0, 8): \quad 30 \cdot 0 + 20 \cdot 8 = 160 | só tortas
(4, 4): \quad 30 \cdot 4 + 20 \cdot 4 = 200 | 120 dos bolos mais 80 das tortas: o maior
```

Isso se chama **programação linear**. Com milhares de letras no lugar de duas, ela escala aviões, monta rações e distribui entregas.

## Treine

**1.** $(3, 1)$ satisfaz $2x - y > 4$?

> [!resposta] Ver a resposta
>
> Ponha $x = 3$ e $y = 1$: $2 \cdot 3 - 1 = 6 - 1 = 5$.
>
> $5 > 4$ é verdade.
>
> **Sim.**

**2.** Que região é $x \geq 0$ e $y \geq 0$?

> [!resposta] Ver a resposta
>
> $x \geq 0$ é o lado direito, com o eixo $y$. $y \geq 0$ é a parte de cima, com o eixo $x$.
>
> O que vale nos dois ao mesmo tempo é **o primeiro quadrante, com as bordas**.

**3.** Na doceria, e se a torta desse 40 de lucro?

> [!resposta] Ver a resposta
>
> O lucro vira $30x + 40y$.
>
> $(6, 0)$: $180$.
>
> $(4, 4)$: $120 + 160 = 280$.
>
> $(0, 8)$: $320$.
>
> O maior é 320: **só tortas**.
