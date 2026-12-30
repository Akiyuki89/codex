> [!definicao]
>
> Sejam $d$ a distância entre os centros, $R$ e $r$ os raios. A posição das duas circunferências sai da comparação de $d$ com a **soma** $R + r$ e com a **diferença** $R - r$.

> [!analogia] Duas moedas na mesa
>
> Uma longe da outra. Aproxime: elas **encostam**. Se fossem de papel, continuariam: passariam a se cruzar, depois a menor encostaria na borda da maior **por dentro**, e por fim ficaria toda lá dentro. São as cinco posições, em ordem, sem saltar nenhuma.

```figura
titulo: Aproxime as duas moedas
plano: -3.6 7 -3.2 3.2
altura: igual
controle: d 0 5 4.5 0.25
leitura: d = {d}   soma = 4   diferença = 1
circulo verde: 0 0 2.5
circulo lilas: d 0 1.5
segmento neutro: 0 0 d 0
ponto neutro: 0 0
ponto neutro: d 0
```

Encostam por fora em $d = 4$ e por dentro em $d = 1$.

## As cinco posições

| Comparação | Posição | Pontos |
| --- | --- | --- |
| $d > R + r$ | separadas | 0 |
| $d = R + r$ | tangentes por fora | 1 |
| entre as duas | secantes | 2 |
| $d = R - r$ | tangentes por dentro | 1 |
| $d < R - r$ | uma dentro da outra | 0 |

Quando $d = 0$, os centros coincidem: são **concêntricas**, como um alvo.

## Passo a passo

**$(x - 1)^2 + (y - 1)^2 = 4$ e $(x - 4)^2 + (y - 5)^2 = 9$.**

### 1. Distância

$\sqrt{9 + 16} = 5$

### 2. Soma dos raios

$2 + 3 = 5$

### 3. Compare

$5 = 5$

### 4. Leia

**Tangentes por fora**

> [!nao] Raios, não raios ao quadrado
>
> Os números da direita são 4 e 9, mas os raios são 2 e 3. Somar $4 + 9 = 13$ não significa nada.

## Achar os dois cortes

**$x^2 + y^2 = 25$ e $(x - 6)^2 + y^2 = 13$.**

Abra a segunda: $x^2 - 12x + 36 + y^2 = 13$. **Subtraia** as equações. Os quadrados desaparecem:

$$
12x - 36 = 12 \quad\Rightarrow\quad x = 4
$$

Volte na primeira: $16 + y^2 = 25$, então $y = \pm 3$. Os cortes são $(4, 3)$ e $(4, -3)$.

```figura
titulo: A subtração revela uma reta
plano: -5.6 10.4 -5.6 5.6
altura: igual
circulo verde: 0 0 5
circulo lilas: 6 0 raiz(13)
segmento ambar: 4 -5.4 4 5.4 | x = 4 @ 5.6 5
ponto ambar: 4 3
ponto ambar: 4 -3
ponto neutro: 0 0
ponto neutro: 6 0
```

## O eixo radical

A reta que sobra da subtração se chama **eixo radical**. Ela é sempre perpendicular à linha dos centros, e existe mesmo que as circunferências **não** se toquem. Todo ponto dela tem a mesma [potência](/conceitos/ponto-e-circunferencia) nas duas: dali, as tangentes às duas curvas têm o **mesmo comprimento**.

Se os centros coincidem, a subtração dá uma mentira do tipo $0 = 5$. Não há reta.

## O celular sabe onde você está

Uma torre diz: “ele está a 5 km de mim”. Isso é uma circunferência, e você pode estar em qualquer ponto dela. A segunda torre dá outra: sobram **dois** pontos. A terceira escolhe um. O GPS faz o mesmo com satélites e **esferas**, com um satélite a mais para acertar o relógio.

> [!sim] Subtrair é o truque
>
> Com três círculos, subtraia o primeiro dos outros dois: sobram duas **retas**, e cruzar retas é fácil. Um problema de segundo grau virou de primeiro.

## Treine

**1.** Raios 7 e 3, centros a 4 de distância.

> [!resposta] Ver a resposta
>
> $4 = 7 - 3$: tangentes **por dentro**.

**2.** Raios 5 e 2, centros a 6.

> [!resposta] Ver a resposta
>
> Entre 3 e 7: cortam em **dois** pontos.

**3.** Que raio, com centro $(8, 6)$, encosta por fora em $x^2 + y^2 = 16$?

> [!resposta] Ver a resposta
>
> $d = 10$, então $r = 10 - 4 = 6$.
