> [!definicao]
>
> Duas retas são **perpendiculares** quando se cruzam em ângulo de 90°. Se nenhuma está em pé:

$$
m_1 \cdot m_2 = -1 \qquad\text{ou}\qquad m_2 = -\frac{1}{m_1}
$$

> [!analogia] Subir a ladeira ou atravessá-la
>
> Em uma ladeira muito íngreme, quem quer descansar anda **atravessado**, onde quase não sobe. Quanto mais íngreme a ladeira, mais plano é o caminho atravessado. E eles apontam para lados opostos: se um sobe para a direita, o outro desce. Íngreme vira suave, sobe vira desce: **inverso e oposto**.

```figura
titulo: Vire a fração, troque o sinal
plano: -4.4 4.4 -4 4
altura: igual
controle: m 0.25 4 2 0.25
leitura: m₁ = {m}   m₂ = {-1/m}
curva verde: m*x
curva lilas: -x/m
poligono neutro: 0.4*cos(atan(m)) 0.4*sen(atan(m)) 0.4*cos(atan(m))-0.4*sen(atan(m)) 0.4*sen(atan(m))+0.4*cos(atan(m)) -0.4*sen(atan(m)) 0.4*cos(atan(m)) 0 0
```

## Inverter e trocar

| $m_1$ | Inverta | Troque o sinal: $m_2$ |
| --- | --- | --- |
| $3$ | $\frac{1}{3}$ | $-\frac{1}{3}$ |
| $\frac{2}{5}$ | $\frac{5}{2}$ | $-\frac{5}{2}$ |
| $-4$ | $-\frac{1}{4}$ | $\frac{1}{4}$ |
| $-1$ | $-1$ | $1$ |

> [!nao] As duas coisas, sempre
>
> Só trocar o sinal dá a reta **espelhada**, e não a perpendicular. $m = 2$ e $m = -2$ não formam ângulo reto: $2 \cdot (-2) = -4$. O único caso em que bastaria é $m = 1$, porque o inverso de 1 é 1.

## Achar a perpendicular por um ponto

**Perpendicular a $y = 2x + 1$ passando por $(4, 3)$.**

### 1. Inverso e oposto

$m = -\frac{1}{2}$

### 2. Ponto-inclinação

$y - 3 = -\frac{1}{2}(x - 4)$

### 3. Arrume

$y = -\frac{1}{2}x + 5$

### 4. Teste

$-\frac{1}{2} \cdot 4 + 5 = 3$

## Por que dá menos um

A reta de inclinação $m_1$ tem a direção $(1, m_1)$: um para o lado, $m_1$ para cima. A outra, $(1, m_2)$. [Perpendicular](/conceitos/vetores-paralelos-e-perpendiculares) é produto escalar zero:

$$
1 \cdot 1 + m_1 m_2 = 0 \quad\Rightarrow\quad m_1 m_2 = -1
$$

Uma linha. A regra misteriosa era o produto escalar disfarçado.

## Na forma geral

Troque $a$ com $b$ e o sinal de um deles. Perpendicular a $3x + 7y - 2 = 0$ é qualquer $7x - 3y + c = 0$. Se tiver de passar em $(1, 1)$: $7 - 3 + c = 0$, então $c = -4$.

> [!sim] Use esta forma se houver retas em pé
>
> $x = 5$ e $y = 2$ são perpendiculares, mas a primeira não tem $m$. Com $(1, 0)$ e $(0, 1)$, o produto escalar dá zero e o caso especial desaparece.

## O pé da perpendicular

**Qual ponto da reta $y = 2x + 1$ é o mais próximo de $(4, 3)$?**

É onde a perpendicular **encosta**. Já temos a perpendicular: $y = -\frac{1}{2}x + 5$. Iguale as duas:

$$
2x + 1 = -\frac{1}{2}x + 5 \quad\Rightarrow\quad x = 1,6 \quad\Rightarrow\quad y = 4,2
$$

O ponto é $(1,6;\; 4,2)$, a $\sqrt{2,4^2 + 1,2^2} \approx 2,68$ de distância. Qualquer outro ponto da reta fica mais longe, porque vira a hipotenusa. Quando só interessa a distância, há um atalho: a [fórmula](/conceitos/distancia-de-ponto-a-reta).

## Um triângulo é retângulo?

Vértices $(0, 0)$, $(4, 2)$, $(1, 8)$. Inclinações: $\frac{1}{2}$, $\frac{8}{1} = 8$ e $\frac{8 - 2}{1 - 4} = -2$. Como $\frac{1}{2} \cdot (-2) = -1$, **sim**, com ângulo reto em $(4, 2)$.

## Treine

**1.** Qual $m$ é perpendicular a $-\frac{3}{4}$?

> [!resposta] Ver a resposta
>
> $\frac{4}{3}$.

**2.** Perpendicular a $y = \frac{1}{3}x$ por $(2, 1)$.

> [!resposta] Ver a resposta
>
> $m = -3$. $y = -3x + 7$.

**3.** Perpendicular a $x = 6$ por $(2, 9)$.

> [!resposta] Ver a resposta
>
> $y = 9$: a deitada.
