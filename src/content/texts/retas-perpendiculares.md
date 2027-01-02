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

```conta
A regra do $-1$
\vec{v}_1 = (1, m_1) \qquad \vec{v}_2 = (1, m_2) | um passo para o lado em cada reta
\vec{v}_1 \cdot \vec{v}_2 = 1 \cdot 1 + m_1 m_2 | $x$ com $x$ mais $y$ com $y$
1 + m_1 m_2 = 0 | ângulo reto: o produto escalar é zero
m_1 m_2 = -1 | passe o 1 para o outro lado
m_2 = -\frac{1}{m_1} | divida por $m_1$: inverso e oposto
```

Com $m_1 = 2$: as direções são $(1, 2)$ e $(1, -\frac{1}{2})$, e $1 + 2 \cdot \left(-\frac{1}{2}\right) = 1 - 1 = 0$.

A regra misteriosa era o produto escalar disfarçado.

## Na forma geral

Troque $a$ com $b$ e o sinal de um deles.

```conta
Perpendicular a $3x + 7y - 2 = 0$ por $(1, 1)$
(3, 7) \to (7, -3) | vire o normal 90°: troque os números e o sinal de um
(3, 7) \cdot (7, -3) = 21 - 21 = 0 | confira que fazem ângulo reto
7x - 3y + c = 0 | qualquer $c$ serve, até pedirem um ponto
7 \cdot 1 - 3 \cdot 1 + c = 0 | o ponto $(1, 1)$ tem de caber
c = -4 | a reta é $7x - 3y - 4 = 0$
```

> [!sim] Use esta forma se houver retas em pé
>
> $x = 5$ e $y = 2$ são perpendiculares, mas a primeira não tem $m$. Com $(1, 0)$ e $(0, 1)$, o produto escalar dá zero e o caso especial desaparece.

## O pé da perpendicular

**Qual ponto da reta $y = 2x + 1$ é o mais próximo de $(4, 3)$?**

É onde a perpendicular **encosta**. Já temos a perpendicular: $y = -\frac{1}{2}x + 5$. Iguale as duas:

```conta
O pé da perpendicular
2x + 1 = -\frac{1}{2}x + 5 | no cruzamento os dois $y$ são iguais
4x + 2 = -x + 10 | multiplique tudo por 2 para sumir a fração
5x = 8 | some $x$ e tire 2 dos dois lados
x = 1,6 | divida por 5
y = 2 \cdot 1,6 + 1 = 4,2 | ponha na primeira reta
d = \sqrt{(4 - 1,6)^2 + (3 - 4,2)^2} | distância de $(4, 3)$ até $(1,6;\; 4,2)$
d = \sqrt{5,76 + 1,44} = \sqrt{7,2} \approx 2,68 | $2,4^2 = 5,76$ e $1,2^2 = 1,44$
```

Qualquer outro ponto da reta fica mais longe, porque vira a hipotenusa. Quando só interessa a distância, há um atalho: a [fórmula](/conceitos/distancia-de-ponto-a-reta).

## Um triângulo é retângulo?

```conta
Vértices $(0, 0)$, $(4, 2)$ e $(1, 8)$
\frac{2 - 0}{4 - 0} = \frac{1}{2} | inclinação do primeiro ao segundo
\frac{8 - 0}{1 - 0} = 8 | do primeiro ao terceiro
\frac{8 - 2}{1 - 4} = \frac{6}{-3} = -2 | do segundo ao terceiro
\frac{1}{2} \cdot (-2) = -1 | dois lados com produto $-1$: **sim**, é retângulo
```

O ângulo reto fica no vértice comum aos dois lados, $(4, 2)$.

## Treine

**1.** Qual $m$ é perpendicular a $-\frac{3}{4}$?

> [!resposta] Ver a resposta
>
> Inverta: $-\frac{4}{3}$. Troque o sinal: $\frac{4}{3}$.
>
> Confira: $-\frac{3}{4} \cdot \frac{4}{3} = -1$.
>
> **$\frac{4}{3}$**.

**2.** Perpendicular a $y = \frac{1}{3}x$ por $(2, 1)$.

> [!resposta] Ver a resposta
>
> Inverso e oposto de $\frac{1}{3}$: $m = -3$.
>
> $y - 1 = -3(x - 2)$, então $y = -3x + 6 + 1$.
>
> **$y = -3x + 7$**.
>
> Confira: $-3 \cdot 2 + 7 = 1$.

**3.** Perpendicular a $x = 6$ por $(2, 9)$.

> [!resposta] Ver a resposta
>
> $x = 6$ está em pé, então a perpendicular é deitada.
>
> Deitada quer dizer $y$ constante, e o ponto tem $y = 9$.
>
> **$y = 9$**.
