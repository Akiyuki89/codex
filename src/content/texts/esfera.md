> [!definicao]
>
> A **esfera** de centro $(a, b, c)$ e raio $r$ reúne os pontos do espaço a uma distância $r$ do centro:

$$
(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2
$$

> [!analogia] A bolha de sabão
>
> Solte uma bolha. O ar empurra igual para todos os lados, e a película para onde a distância ao centro é a mesma em **toda** direção. A bolha é só a casca. Uma bola de gude tem o recheio junto. A equação com $=$ é a bolha; com $\leq$, a bola de gude.

```figura
titulo: Um plano corta a esfera em um círculo
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
controle: h -2.4 2.4 1.2 0.2
leitura: corte a {h} do centro: raio {raiz(6.25-h^2)}
superficie3 neutro: 2.5*sen(u)*cos(v) 2.5*sen(u)*sen(v) 2.5*cos(u) 0 pi 0 2*pi
curva3 ambar: raiz(6.25-h^2)*cos(t) raiz(6.25-h^2)*sen(t) h 0 2*pi
```

## Ler e escrever

**Centro $(2, -1, 3)$, passando por $(4, 1, 4)$.**

### 1. Distância ao quadrado

$4 + 4 + 1 = 9$

### 2. Raio

$r = 3$

### 3. Troque os sinais

$(x - 2)^2 + (y + 1)^2 + (z - 3)^2 = 9$

> [!nao] O erro de sempre
>
> $(y + 1)^2$ é centro $-1$. E o 9 é $r^2$, não o raio. São as mesmas armadilhas da [circunferência](/conceitos/equacao-reduzida-da-circunferencia).

## Achar o centro escondido

**$x^2 + y^2 + z^2 - 2x + 4y - 6z + 5 = 0$.**

Metade de cada um, com o sinal trocado: centro $(1, -2, 3)$. E $r^2 = 1 + 4 + 9 - 5 = 9$: raio 3.

Se $r^2$ sair zero, é um ponto. Se sair negativo, não há nada.

## Esfera e plano

Compare a [distância do centro ao plano](/conceitos/distancia-de-ponto-a-plano), $d$, com o raio:

| Comparação | Encontro |
| --- | --- |
| $d < r$ | um círculo |
| $d = r$ | um ponto: tangente |
| $d > r$ | nada |

O círculo do corte tem raio $\sqrt{r^2 - d^2}$. Quando o plano passa pelo centro, é o maior de todos: um **círculo máximo**. O equador é um. Os outros paralelos do globo são menores.

**Esfera de raio 5 e plano a 3 do centro:** o corte tem raio $\sqrt{25 - 9} = 4$.

## O plano tangente

É perpendicular ao **raio** no ponto de contato, então o raio é a normal. Na esfera $x^2 + y^2 + z^2 = 9$, no ponto $(1, 2, 2)$:

$$
x + 2y + 2z = 9
$$

É o [desdobramento](/conceitos/reta-tangente-a-uma-conica) outra vez: um $x$ de cada $x^2$ vira o ponto. No chão, uma bola encosta em um ponto só, e o raio até ele está em pé.

## Fura em dois, um ou nenhum

Uma reta contra a esfera dá uma equação do segundo grau em $t$. O delta conta: dois furos, um raspão ou nada. É o problema mais repetido dos gráficos 3D, e tem [tópico próprio](/conceitos/intersecao-de-raio-com-objetos).

## Área e volume

$$
\text{Área} = 4\pi r^2 \qquad V = \frac{4}{3}\pi r^3
$$

Dobrar o raio multiplica a área por 4 e o volume por **8**. Uma laranja com o dobro do diâmetro tem oito vezes mais suco e só quatro vezes mais casca.

> [!atencao] Por que bolhas são redondas
>
> De todas as formas com o mesmo volume, a esfera é a que gasta **menos casca**. A película quer encolher, e a esfera é o ponto final. Pelo mesmo motivo uma gota sem peso é redonda.

## Andar na casca

Dois ângulos bastam para dizer onde se está na superfície: a longitude e a latitude. A tradução para $(x, y, z)$ está em [coordenadas esféricas](/conceitos/coordenadas-cilindricas-e-esfericas). E o caminho mais curto na casca é um pedaço de círculo **máximo**. É por isso que o avião do Brasil para o Japão faz aquela curva no mapa plano.

## Treine

**1.** Centro e raio de $x^2 + (y - 5)^2 + (z + 2)^2 = 16$.

> [!resposta] Ver a resposta
>
> $(0, 5, -2)$ e raio $4$.

**2.** Esfera com diâmetro de $(1, 0, 3)$ a $(5, 4, 1)$.

> [!resposta] Ver a resposta
>
> Centro $(3, 2, 2)$, $r^2 = 4 + 4 + 1 = 9$.

**3.** O plano $2x + 2y + z = 12$ toca $x^2 + y^2 + z^2 = 16$?

> [!resposta] Ver a resposta
>
> $d = \frac{12}{3} = 4 = r$: encosta em **um** ponto.
