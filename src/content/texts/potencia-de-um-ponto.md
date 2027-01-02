> [!definicao]
>
> A **potência** do ponto $P$ em relação à circunferência de centro $C$ e raio $r$ é

$$
\operatorname{pot}(P) = PC^2 - r^2
$$

> [!analogia] O carimbo do ponto
>
> Em cada lugar do plano, a roda deixa um **número**. Você pode atravessá-la reto, de lado, quase raspando: as duas distâncias mudam, e o **produto** delas é sempre aquele número. Como se o ponto tivesse um carimbo.

```figura
titulo: Gire a reta, o produto não muda
plano: -1 9.6 -3.6 3.6
altura: igual
controle: g -22 22 12 1
leitura: PA · PB = {(6*cos(g*pi/180)-raiz(5.76-36*sen(g*pi/180)^2+0.0001))*(6*cos(g*pi/180)+raiz(5.76-36*sen(g*pi/180)^2+0.0001))}, sempre 6² − 2,4² = 30,24
circulo neutro: 6 0 2.4
segmento verde: 0 0 (6*cos(g*pi/180)+raiz(5.76-36*sen(g*pi/180)^2+0.0001))*cos(g*pi/180) (6*cos(g*pi/180)+raiz(5.76-36*sen(g*pi/180)^2+0.0001))*sen(g*pi/180)
ponto ambar: 0 0 | P @ -0.3 0.6
ponto lilas: (6*cos(g*pi/180)-raiz(5.76-36*sen(g*pi/180)^2+0.0001))*cos(g*pi/180) (6*cos(g*pi/180)-raiz(5.76-36*sen(g*pi/180)^2+0.0001))*sen(g*pi/180) | A
ponto lilas: (6*cos(g*pi/180)+raiz(5.76-36*sen(g*pi/180)^2+0.0001))*cos(g*pi/180) (6*cos(g*pi/180)+raiz(5.76-36*sen(g*pi/180)^2+0.0001))*sen(g*pi/180) | B
```

## Calcular é só substituir

Passe tudo para um lado e ponha o ponto.

**$P(7, 1)$ e $(x - 2)^2 + (y - 1)^2 = 9$.**

### 1. Substitua

$25 + 0 - 9 = 16$

### 2. Leia o sinal

positiva: $P$ está **fora**

### 3. Tangente

mede $\sqrt{16} = 4$

| Potência | Onde |
| --- | --- |
| $> 0$ | fora |
| $= 0$ | na borda |
| $< 0$ | dentro |

## Os três teoremas da escola em um

| Situação | Relação |
| --- | --- |
| duas cordas que se cruzam | $PA \cdot PB = PC \cdot PD$ |
| duas secantes | $PA \cdot PB = PC \cdot PD$ |
| secante e tangente | $PA \cdot PB = PT^2$ |

São **o mesmo**: o produto vale $|\operatorname{pot}(P)|$. Na tangente, $A$ e $B$ se juntam.

```conta
Duas cordas que se cruzam
PA \cdot PB = PC \cdot PD | os dois produtos são a mesma potência, sem o sinal
3 \cdot 8 = 4 \cdot x | uma corda em pedaços 3 e 8; a outra tem um pedaço 4
24 = 4x | multiplique
x = 6 | divida por 4
```

```conta
Uma secante e uma tangente
PA \cdot PB = PT^2 | a secante corta a 4 e a 9 de $P$
4 \cdot 9 = PT^2 | as duas distâncias são medidas a partir de $P$
PT = \sqrt{36} = 6 | o tamanho da tangente
```

## Por que não depende da reta

Ande de $P$ na direção unitária $\vec{u}$. Chame de $\vec{w}$ a seta do centro $C$ até $P$.

```conta
Cortar a roda com uma reta qualquer
|\vec{w} + t\vec{u}|^2 = r^2 | depois de andar $t$, o ponto está na roda: a distância ao centro é $r$
|\vec{w}|^2 + 2t\,\vec{w}\cdot\vec{u} + t^2|\vec{u}|^2 = r^2 | abra o quadrado da soma
t^2 + (2\,\vec{w}\cdot\vec{u})\,t + |\vec{w}|^2 - r^2 = 0 | $|\vec{u}| = 1$; passe o $r^2$
t_1 \cdot t_2 = |\vec{w}|^2 - r^2 | em $t^2 + Bt + C = 0$, o produto das raízes é o $C$
t_1 \cdot t_2 = PC^2 - r^2 | é a potência, e a direção $\vec{u}$ nem aparece
```

As raízes $t_1$ e $t_2$ são as duas distâncias até os cortes. A direção só mexe na **soma** delas, nunca no produto.

> [!nao] Da ponta, e do ponto
>
> Na secante, os dois pedaços medem **de $P$**: até o primeiro corte e até o segundo, inteiro. Usar o pedaço de dentro, $AB$, é o erro de sempre.

## Eixo radical

Onde duas rodas dão a **mesma** potência? Iguale as equações: os $x^2$ e $y^2$ se cancelam e sobra uma **reta**.

**$x^2 + y^2 = 9$ e $(x - 6)^2 + y^2 = 21$:**

### 1. Subtraia

$x^2 - 9 = x^2 - 12x + 36 - 21$

### 2. Resolva

$x = 2$

Se as rodas se cruzam, é a reta pelos dois cruzamentos. Se não, ela existe do mesmo jeito, no meio, e de qualquer ponto dela as tangentes às duas são **iguais**.

```conta
Conferir o eixo $x = 2$ no ponto $(2, 5)$
2^2 + 5^2 - 9 = 20 | potência na primeira roda
(2 - 6)^2 + 5^2 - 21 = 16 + 25 - 21 = 20 | potência na segunda: a mesma
\sqrt{20} \approx 4,47 | o tamanho das tangentes, igual para as duas
```

> [!sim] Três rodas, um ponto
>
> Os três eixos radicais de três circunferências (de centros não alinhados) se cruzam em um só: o **centro radical**. A prova é uma linha: se empata com a primeira e a segunda, e com a segunda e a terceira, empata com a primeira e a terceira. É o mesmo argumento do [circuncentro](/conceitos/pontos-notaveis-do-triangulo).

## Treine

**1.** Potência de $(0, 0)$ em $(x - 3)^2 + (y - 4)^2 = 4$.

> [!resposta] Ver a resposta
>
> Ponha o ponto: $(0 - 3)^2 + (0 - 4)^2 - 4$.
>
> $9 + 16 - 4$ = **21**. Positiva: está fora.

**2.** De um ponto, a tangente mede 6 e uma secante corta primeiro a 4. Onde é o segundo corte?

> [!resposta] Ver a resposta
>
> $PA \cdot PB = PT^2$: $4 \cdot PB = 6^2 = 36$.
>
> Divida por 4: o segundo corte está a **9**.

**3.** Potência do centro.

> [!resposta] Ver a resposta
>
> No centro, $PC = 0$: $0^2 - r^2 = -r^2$.
>
> Como $PC^2$ nunca é negativo, não há potência menor: **$-r^2$**.
