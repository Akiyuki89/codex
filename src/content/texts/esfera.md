> [!definicao]
>
> A **esfera** de centro $(a, b, c)$ e raio $r$ reúne os pontos do espaço a uma distância $r$ do centro:

$$
(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2
$$

> [!analogia] A bolha de sabão
>
> Solte uma bolha. O ar empurra igual para todos os lados, e a película para onde a distância ao centro é a mesma em **toda** direção. A bolha é só a casca. Uma bola de gude tem o recheio junto. A equação com $=$ é a bolha; com $\leq$, a bola de gude.

## De onde vem a equação

```conta
Distância ao centro igual ao raio
\sqrt{(x - a)^2 + (y - b)^2 + (z - c)^2} = r | a distância no espaço, do ponto ao centro
(x - a)^2 + (y - b)^2 + (z - c)^2 = r^2 | eleve os dois lados ao quadrado: a raiz some
```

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

```conta
O exemplo, com todas as contas
(4 - 2)^2 + (1 - (-1))^2 + (4 - 3)^2 = r^2 | distância do centro ao ponto, ao quadrado
4 + 4 + 1 = 9 | as diferenças são 2, 2 e 1
(x - 2)^2 + (y - (-1))^2 + (z - 3)^2 = 9 | ponha o centro na equação
(x - 2)^2 + (y + 1)^2 + (z - 3)^2 = 9 | menos com menos dá mais
```

## Achar o centro escondido

**$x^2 + y^2 + z^2 - 2x + 4y - 6z + 5 = 0$.**

Junte cada letra com a sua e complete os quadrados:

```conta
Completar três quadrados
(x^2 - 2x) + (y^2 + 4y) + (z^2 - 6z) = -5 | agrupe e passe o 5
x^2 - 2x + 1 = (x - 1)^2 | metade de 2 é 1; $1^2 = 1$
y^2 + 4y + 4 = (y + 2)^2 | metade de 4 é 2; $2^2 = 4$
z^2 - 6z + 9 = (z - 3)^2 | metade de 6 é 3; $3^2 = 9$
(x - 1)^2 + (y + 2)^2 + (z - 3)^2 = -5 + 1 + 4 + 9 | o que entrou à esquerda entra à direita
(x - 1)^2 + (y + 2)^2 + (z - 3)^2 = 9 | centro $(1, -2, 3)$ e raio 3
```

O atalho: metade de cada um, com o sinal trocado, é o centro $(1, -2, 3)$. E $r^2 = 1 + 4 + 9 - 5 = 9$.

Se $r^2$ sair zero, é um ponto. Se sair negativo, não há nada.

## Esfera e plano

Compare a [distância do centro ao plano](/conceitos/distancia-de-ponto-a-plano), $d$, com o raio:

| Comparação | Encontro |
| --- | --- |
| $d < r$ | um círculo |
| $d = r$ | um ponto: tangente |
| $d > r$ | nada |

O círculo do corte tem raio $\sqrt{r^2 - d^2}$. Quando o plano passa pelo centro, é o maior de todos: um **círculo máximo**. O equador é um. Os outros paralelos do globo são menores.

De onde vem essa raiz? Do centro da esfera até o plano, do pé até a borda do corte e de volta ao centro, há um triângulo retângulo. A hipotenusa é o raio da esfera.

```conta
Esfera de raio 5, plano a 3 do centro
d^2 + \rho^2 = r^2 | Pitágoras; $\rho$ é o raio do corte
\rho = \sqrt{r^2 - d^2} | isole
\rho = \sqrt{5^2 - 3^2} | ponha os números
\rho = \sqrt{16} = 4 | o corte é um círculo de raio 4
```

Confira com $x^2 + y^2 + z^2 = 25$ e o plano $z = 3$: sobra $x^2 + y^2 = 16$. Raio 4.

## O plano tangente

É perpendicular ao **raio** no ponto de contato, então o raio é a normal. Na esfera $x^2 + y^2 + z^2 = 9$, no ponto $(1, 2, 2)$:

```conta
O plano tangente
\vec{n} = (1, 2, 2) - (0, 0, 0) = (1, 2, 2) | o raio até o ponto é a normal
1(x - 1) + 2(y - 2) + 2(z - 2) = 0 | plano com essa normal, pelo ponto
x + 2y + 2z - 9 = 0 | abra: $-1 - 4 - 4 = -9$
x + 2y + 2z = 9 | a resposta
\frac{|0 - 9|}{3} = 3 | confira: a distância do centro ao plano é o raio
```

É o [desdobramento](/conceitos/reta-tangente-a-uma-conica) outra vez: um $x$ de cada $x^2$ vira o ponto. No chão, uma bola encosta em um ponto só, e o raio até ele está em pé.

## Fura em dois, um ou nenhum

Uma reta contra a esfera dá uma equação do segundo grau em $t$. O delta conta: dois furos, um raspão ou nada. É o problema mais repetido dos gráficos 3D, e tem [tópico próprio](/conceitos/intersecao-de-raio-com-objetos).

```conta
A reta $(t, 1, 2)$ na esfera $x^2 + y^2 + z^2 = 9$
t^2 + 1^2 + 2^2 = 9 | ponha a reta na equação
t^2 = 4 | passe o 5
t = 2 \quad\text{ou}\quad t = -2 | dois valores: dois furos
(2, 1, 2) \quad\text{e}\quad (-2, 1, 2) | os pontos
```

## Área e volume

$$
\text{Área} = 4\pi r^2 \qquad V = \frac{4}{3}\pi r^3
$$

```conta
Dobrar o raio
\text{Área} = 4\pi (2r)^2 = 4\pi \cdot 4r^2 | o 2 também vai ao quadrado
= 4 \cdot (4\pi r^2) | 4 vezes a área antiga
V = \frac{4}{3}\pi (2r)^3 = \frac{4}{3}\pi \cdot 8r^3 | e aqui vai ao cubo
= 8 \cdot \frac{4}{3}\pi r^3 | 8 vezes o volume antigo
```

Com números: raio 3 tem área $36\pi \approx 113$ e volume $36\pi$. Raio 6 tem área $144\pi$ e volume $288\pi$.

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
> Troque os sinais dos parênteses: $x - 0$, $y - 5$, $z - (-2)$.
>
> Centro $(0, 5, -2)$.
>
> $r^2 = 16$, então $r = 4$.

**2.** Esfera com diâmetro de $(1, 0, 3)$ a $(5, 4, 1)$.

> [!resposta] Ver a resposta
>
> O centro é o meio: $\left(\frac{1+5}{2}, \frac{0+4}{2}, \frac{3+1}{2}\right) = (3, 2, 2)$.
>
> $r^2 = (5-3)^2 + (4-2)^2 + (1-2)^2 = 4 + 4 + 1 = 9$.
>
> $(x - 3)^2 + (y - 2)^2 + (z - 2)^2 = 9$.

**3.** O plano $2x + 2y + z = 12$ toca $x^2 + y^2 + z^2 = 16$?

> [!resposta] Ver a resposta
>
> Distância da origem ao plano: $\frac{|0 - 12|}{\sqrt{4 + 4 + 1}} = \frac{12}{3} = 4$.
>
> O raio é $\sqrt{16} = 4$.
>
> São iguais: encosta em **um** ponto.
