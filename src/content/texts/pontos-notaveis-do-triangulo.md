> [!definicao]
>
> Em todo triângulo, cada família de três retas se encontra em **um** ponto:

| Ponto | Cruzamento das |
| --- | --- |
| **baricentro** $G$ | medianas |
| **circuncentro** $O$ | mediatrizes |
| **incentro** $I$ | bissetrizes |
| **ortocentro** $H$ | alturas |

> [!analogia] Onde fica o centro da cidade?
>
> Depende do que você quer. Uma antena que alcance igualmente três bairros vai no **circuncentro**. Uma praça à mesma distância de três avenidas, no **incentro**. O ponto em que o mapa de papelão se equilibra no dedo é o **baricentro**. Não existe “o” centro: existe centro **para quê**.

```figura
titulo: Mova o canto de cima
plano: -1.4 7.4 -2.4 6.4
altura: igual
controle: a 0.5 5.5 1.5 0.5
controle: b 2 6 4.5 0.5
leitura: G, O e H ficam sempre na mesma reta
poligono neutro: 0 0 6 0 a b
segmento ambar: 3 (b*b+a*a-6*a)/(2*b) a a*(6-a)/b
ponto verde: (6+a)/3 b/3 | G
ponto lilas: 3 (b*b+a*a-6*a)/(2*b) | O
ponto erro: a a*(6-a)/b | H
```

## Calcular os quatro

**Triângulo $A(0, 0)$, $B(6, 0)$, $C(0, 8)$.** Lados: $a = BC = 10$, $b = CA = 8$, $c = AB = 6$.

### 1. Baricentro: a média

$G = \left(2, \frac{8}{3}\right)$

### 2. Circuncentro: duas mediatrizes

$x = 3$ e $y = 4$: $O = (3, 4)$

### 3. Ortocentro: duas alturas

os próprios catetos: $H = (0, 0)$

### 4. Incentro: média com pesos dos lados

$I = \frac{aA + bB + cC}{a + b + c} = \frac{(48, 48)}{24} = (2, 2)$

Cada um com a conta inteira:

```conta
Baricentro e circuncentro
G = \left(\frac{0 + 6 + 0}{3},\; \frac{0 + 0 + 8}{3}\right) | a média dos três cantos
G = \left(2,\; \frac{8}{3}\right) | $6 \div 3 = 2$
x = 3 | mediatriz de $AB$: $AB$ está deitado, e o meio é $(3, 0)$
y = 4 | mediatriz de $AC$: $AC$ está em pé, e o meio é $(0, 4)$
O = (3, 4) | o cruzamento das duas
```

```conta
Incentro, com pesos 10, 8 e 6
10 \cdot (0, 0) + 8 \cdot (6, 0) + 6 \cdot (0, 8) | cada canto vezes o lado em frente a ele
= (48, 48) | $8 \cdot 6 = 48$ e $6 \cdot 8 = 48$
10 + 8 + 6 = 24 | a soma dos pesos
I = \frac{(48, 48)}{24} = (2, 2) | divida
```

O incentro está a 2 dos três lados: é o centro do círculo **inscrito**, de raio 2. O circuncentro está a 5 dos três cantos: centro do **circunscrito**.

```conta
Conferir as distâncias
\text{de } I \text{ aos catetos: } 2 \text{ e } 2 | o $x$ e o $y$ de $(2, 2)$
8x + 6y - 48 = 0 | a hipotenusa, por $(6, 0)$ e $(0, 8)$
\frac{|8 \cdot 2 + 6 \cdot 2 - 48|}{\sqrt{64 + 36}} = \frac{20}{10} = 2 | de $I$ à hipotenusa: também 2
OA = \sqrt{9 + 16} = 5 | de $O$ ao canto $A$
OB = OC = \sqrt{9 + 16} = 5 | aos outros dois
```

> [!nao] Os pesos são os lados opostos
>
> $A$ leva o peso $a$, que é o lado **em frente** a $A$. Trocar isso é o erro clássico.

## Onde cada um cai

| Triângulo | $G$ e $I$ | $O$ e $H$ |
| --- | --- | --- |
| todos agudos | dentro | dentro |
| retângulo | dentro | na borda |
| um obtuso | dentro | **fora** |

No retângulo, $O$ é o meio da hipotenusa e $H$ é o canto reto. No equilátero, os quatro são o **mesmo** ponto.

## A reta de Euler

Em todo triângulo que não é equilátero, $O$, $G$ e $H$ estão alinhados, com

$$
\overrightarrow{OH} = 3\,\overrightarrow{OG}
$$

No exemplo: $\overrightarrow{OG} = \left(-1, -\frac{4}{3}\right)$ e $\overrightarrow{OH} = (-3, -4)$ ✓. Ninguém tinha notado em dois mil anos de geometria, até Euler, em 1765, fazer as contas com **coordenadas**. O incentro, em geral, não entra nela.

```conta
Conferir a reta de Euler
\overrightarrow{OG} = \left(2 - 3,\; \frac{8}{3} - 4\right) | chegada menos saída, de $O$ a $G$
= \left(-1,\; -\frac{4}{3}\right) | $4 = \frac{12}{3}$
\overrightarrow{OH} = (0 - 3,\; 0 - 4) = (-3, -4) | de $O$ a $H$
3\,\overrightarrow{OG} = (-3, -4) | três vezes a primeira é a segunda: alinhados
```

E por que vale em todo triângulo? Ponha a origem no circuncentro. Aí $\vec{A}$, $\vec{B}$ e $\vec{C}$ têm o mesmo tamanho $R$.

```conta
A prova, com a origem em $O$
\vec{H} = \vec{A} + \vec{B} + \vec{C} | um candidato a ortocentro; vamos testar
\overrightarrow{CH} = \vec{H} - \vec{C} = \vec{A} + \vec{B} | a seta do canto $C$ até ele
(\vec{A} + \vec{B}) \cdot (\vec{B} - \vec{A}) = |\vec{B}|^2 - |\vec{A}|^2 | produto com o lado $\overrightarrow{AB}$
= R^2 - R^2 = 0 | perpendicular: $H$ está na altura que sai de $C$; com os outros cantos é igual
\vec{G} = \frac{\vec{A} + \vec{B} + \vec{C}}{3} = \frac{\vec{H}}{3} | o baricentro é a média
\vec{H} = 3\,\vec{G} | e isso é $\overrightarrow{OH} = 3\,\overrightarrow{OG}$
```

## Por que três retas se cruzam em um ponto?

Duas sempre se cruzam. A terceira é a surpresa. Nas mediatrizes, veja: no cruzamento de duas, a distância a $A$ é igual à de $B$, e à de $C$. Então $A$ e $C$ também empatam, e o ponto está na **terceira**. Nas bissetrizes, a mesma frase, com lados no lugar de cantos.

> [!sim] As áreas contam o peso
>
> $G$ parte o triângulo em três de áreas iguais. $I$, em três proporcionais aos lados. Todos os “centros” são pesos nos cantos: [coordenadas baricêntricas](/conceitos/coordenadas-baricentricas).

## Treine

**1.** Circuncentro de $(0, 0)$, $(4, 0)$, $(0, 2)$.

> [!resposta] Ver a resposta
>
> O ângulo em $(0, 0)$ é reto: o circuncentro é o meio da hipotenusa, de $(4, 0)$ a $(0, 2)$.
>
> $$
> \left(\frac{4 + 0}{2},\; \frac{0 + 2}{2}\right)
> $$
>
> **$(2, 1)$**.

**2.** $O = (0, 0)$ e $G = (1, 2)$. Quem é $H$?

> [!resposta] Ver a resposta
>
> $\overrightarrow{OH} = 3\,\overrightarrow{OG} = 3\,(1, 2) = (3, 6)$.
>
> Como $O$ é a origem, **$H = (3, 6)$**.

**3.** Onde pôr um poço à mesma distância de três casas?

> [!resposta] Ver a resposta
>
> Mesma distância dos três **cantos** é a definição do **circuncentro**.
>
> É o cruzamento das mediatrizes: cada uma reúne os pontos que empatam para duas casas.
