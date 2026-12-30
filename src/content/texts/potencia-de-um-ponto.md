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

**Exemplo:** cordas se cruzam, uma em pedaços 3 e 8, a outra tem um pedaço 4. O outro é $\frac{24}{4} = 6$.

## Por que não depende da reta

Ande de $P$ na direção unitária $\vec{u}$: o ponto é $P + t\vec{u}$. Na equação da roda, dá $t^2 + (\dots)t + \operatorname{pot}(P) = 0$. As raízes são as duas distâncias, e o **produto das raízes** é o termo sem $t$, onde $\vec{u}$ nem aparece.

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

> [!sim] Três rodas, um ponto
>
> Os três eixos radicais de três circunferências (de centros não alinhados) se cruzam em um só: o **centro radical**. A prova é uma linha: se empata com a primeira e a segunda, e com a segunda e a terceira, empata com a primeira e a terceira. É o mesmo argumento do [circuncentro](/conceitos/pontos-notaveis-do-triangulo).

## Treine

**1.** Potência de $(0, 0)$ em $(x - 3)^2 + (y - 4)^2 = 4$.

> [!resposta] Ver a resposta
>
> $25 - 4 = 21$.

**2.** De um ponto, a tangente mede 6 e uma secante corta primeiro a 4. Onde é o segundo corte?

> [!resposta] Ver a resposta
>
> $4 \cdot PB = 36$: a $9$.

**3.** Potência do centro.

> [!resposta] Ver a resposta
>
> $-r^2$, a menor possível.
