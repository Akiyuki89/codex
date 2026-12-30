> [!definicao]
>
> A **equação reduzida** da reta é

$$
y = mx + n
$$

$m$ é o [coeficiente angular](/conceitos/inclinacao-e-coeficiente-angular), e $n$, o **coeficiente linear**: a altura em que a reta corta o eixo $y$.

> [!analogia] A conta do táxi
>
> A bandeirada custa 5 reais, só por entrar. Depois, 3 reais por quilômetro. A conta é $y = 3x + 5$. O $n$ é a **bandeirada**: vale mesmo com o carro parado. O $m$ é o **preço por quilômetro**. Toda equação reduzida é uma tarifa de táxi.

```figura
titulo: Dois botões: onde começa e quanto sobe
plano: -4.4 4.4 -4.4 4.8
altura: igual
controle: m -3 3 1 0.5
controle: n -3 4 2 0.5
leitura: y = {m}x + ({n})
curva verde: m*x+n
ponto ambar: 0 n | n @ -0.5 n+0.3
segmento neutro: 0 n 1 n
segmento lilas: 1 n 1 n+m
```

Mexa em $n$: a reta sobe e desce **sem girar**. Mexa em $m$: ela gira, presa no ponto âmbar.

## Desenhar em dez segundos

**$y = 2x - 3$.**

### 1. Marque o n

Ponto $(0, -3)$

### 2. Um passo de lado

$x = 1$

### 3. Suba m

$-3 + 2 = -1$

### 4. Ligue

$(0, -3)$ e $(1, -1)$

Dois pontos bastam para uma reta. Um terceiro serve de conferência.

> [!sim] Quando m é fração
>
> Em $y = \frac{2}{3}x + 1$, ande **3** de lado e suba **2**. O denominador é o avanço; o numerador é a subida. Assim você cai sempre em quadradinho inteiro.

## Por que essa fórmula

Pegue um ponto qualquer $(x, y)$ da reta e o ponto $(0, n)$. A inclinação entre eles é $m$:

$$
\frac{y - n}{x - 0} = m \quad\Rightarrow\quad y = mx + n
$$

A equação é a definição de inclinação, **arrumada**.

## Onde ela corta os eixos

- **Eixo $y$:** ponha $x = 0$. Dá $n$, sem conta.
- **Eixo $x$:** ponha $y = 0$ e resolva. Em $y = 2x - 3$: $x = 1,5$.

## Ler uma equação

| Equação | $m$ | $n$ | A reta |
| --- | --- | --- | --- |
| $y = -x + 4$ | $-1$ | $4$ | desce a 45° |
| $y = 5x$ | $5$ | $0$ | passa na origem |
| $y = 7$ | $0$ | $7$ | deitada |
| $x = 7$ | não há | não há | em pé |

> [!nao] Isole o y antes de ler
>
> Em $2y = 6x + 8$, a inclinação **não é 6**. Divida tudo por 2: $y = 3x + 4$, e então $m = 3$. Só vale ler com o $y$ sozinho.

## Está na reta?

$(4, 5)$ está em $y = 2x - 3$? Ponha $x = 4$: $2 \cdot 4 - 3 = 5$. **Sim.** E $(4, 9)$ fica **acima** dela, porque $9 > 5$. A equação, trocando o igual por $>$, diz quem está acima: é assim que nascem os [semiplanos](/conceitos/semiplanos).

## O que ela não alcança

A reta em pé, $x = 7$, não tem $m$, e por isso não existe em forma reduzida. Para tratar **todas** as retas do mesmo jeito, há a [equação geral](/conceitos/equacao-geral-da-reta).

> [!atencao] O mesmo número, vários nomes
>
> Livros usam $y = ax + b$, $y = mx + b$, $y = mx + n$. O que manda é a posição: quem **multiplica** $x$ é a inclinação, quem está **sozinho** é o corte.

## Treine

**1.** Dê $m$ e $n$ em $y = 4 - 3x$.

> [!resposta] Ver a resposta
>
> $m = -3$ e $n = 4$. A ordem dos termos não importa.

**2.** Escreva a reta que corta o eixo $y$ em $-2$ e sobe 5 por passo.

> [!resposta] Ver a resposta
>
> $y = 5x - 2$.

**3.** Onde $y = -2x + 10$ corta o eixo $x$?

> [!resposta] Ver a resposta
>
> $-2x + 10 = 0$, então em $(5, 0)$.
