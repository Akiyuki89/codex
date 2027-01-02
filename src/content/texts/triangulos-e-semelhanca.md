> [!definicao]
>
> Um **triângulo** tem três lados e três ângulos, e os ângulos sempre somam **180°**. Dois triângulos são **semelhantes** quando têm o mesmo formato: os mesmos ângulos, em tamanhos diferentes.

> [!analogia] Zoom na foto
>
> Abra uma foto no celular e dê zoom. O nariz continua com o mesmo formato, e a distância entre os olhos cresceu **na mesma proporção** que o resto. Triângulos semelhantes são isto: a mesma figura, com zoom. É a ideia de que a trigonometria inteira depende.

```figura
titulo: Rasgue os cantos e junte
plano: -1 9 -1 4.4
altura: igual
eixos: nenhum
passo: Um triângulo qualquer, com três ângulos.
poligono neutro: 1 0 7 0 3 3
arco verde: 1 0 0.8 0 56.3
arco lilas: 7 0 0.8 143.1 180
arco ambar: 3 3 0.6 236.3 323.1
passo: Trace por cima uma reta paralela à base.
poligono neutro: 1 0 7 0 3 3
segmento ambar: 0 3 7.5 3
arco verde: 1 0 0.8 0 56.3
arco lilas: 7 0 0.8 143.1 180
arco ambar: 3 3 0.6 236.3 323.1
passo: Os dois ângulos de baixo reaparecem lá em cima. Os três juntos formam uma linha reta: 180°.
poligono neutro: 1 0 7 0 3 3
segmento ambar: 0 3 7.5 3
arco verde: 3 3 0.8 180 236.3
arco lilas: 3 3 0.8 323.1 360
arco ambar: 3 3 0.6 236.3 323.1
```

## A soma é sempre 180

$$
\verde{A} + \lilas{B} + \ambar{C} = 180°
$$

Vale para o triângulo fino, o gordo, o torto. A figura acima é a prova: a reta de cima é paralela à base, e por isso os ângulos de baixo se repetem nela.

```conta
A prova, pela figura
\text{reta de cima} = 180° | no canto de cima, três ângulos lado a lado formam uma linha reta
\verde{A} \text{ de baixo} = \verde{A} \text{ de cima} | paralelas cortadas pelo lado esquerdo repetem o ângulo
\lilas{B} \text{ de baixo} = \lilas{B} \text{ de cima} | e pelo lado direito também
\verde{A} + \ambar{C} + \lilas{B} = 180° | são os três ângulos do triângulo, emendados
```

Então, com dois ângulos, você já sabe o terceiro. Se dois medem $50°$ e $60°$, o outro mede $180° - 110° = 70°$.

E outra consequência: só cabe **um** ângulo reto por triângulo. Com dois, já seriam $180°$, e não sobraria nada para o terceiro.

## Os tipos

| Pelos lados | O que tem |
| --- | --- |
| **equilátero** | três lados iguais, três ângulos de $60°$ |
| **isósceles** | dois lados iguais, dois ângulos iguais |
| **escaleno** | tudo diferente |

| Pelos ângulos | O que tem |
| --- | --- |
| **acutângulo** | os três menores que $90°$ |
| **retângulo** | um de $90°$ |
| **obtusângulo** | um maior que $90°$ |

E uma regra de bom senso: **de frente para o maior ângulo está o maior lado**. Quanto mais a boca do jacaré se abre, mais longe ficam as pontas dos dentes.

## Semelhança: o mesmo formato

$$
\frac{\verde{a}}{\lilas{a'}} = \frac{\verde{b}}{\lilas{b'}} = \frac{\verde{c}}{\lilas{c'}} = k
$$

O número $k$ é o **zoom**. Se $k = 3$, todos os lados de um são o triplo dos lados do outro.

Para ter certeza da semelhança, basta conferir **dois ângulos**. O terceiro sai da soma, então será igual também.

```figura
titulo: O mesmo formato, com zoom
plano: -1 11 -1.2 5.4
altura: igual
eixos: nenhum
passo: Lados 2, 3 e um ângulo de 60° entre eles.
poligono verde: 0 0 3 0 1 raiz(3)
arco ambar: 0 0 0.6 0 60
texto verde: 1.5 -0.6 | 3
texto verde: 0 1.1 | 2
passo: Zoom de 2: lados 4 e 6. O ângulo continua 60°.
poligono neutro: 0 0 3 0 1 raiz(3)
texto neutro: 1.5 -0.6 | 3
texto neutro: 0 1.1 | 2
poligono lilas: 4.2 0 10.2 0 6.2 2*raiz(3)
arco ambar: 4.2 0 0.6 0 60
texto lilas: 7.2 -0.6 | 6
texto lilas: 4.6 2 | 4
```

## Medir com a sombra

**Uma pessoa de 1,60 m faz sombra de 2 m. Ao lado, uma árvore faz sombra de 15 m. Qual é a altura da árvore?**

### 1. Ache os dois triângulos

Altura, sombra e raio de sol formam um triângulo para cada uma.

### 2. Confira os ângulos

As duas têm um ângulo reto com o chão, e o sol vem na mesma direção. São semelhantes.

### 3. Monte a proporção

$\frac{h}{15} = \frac{1,60}{2}$

### 4. Resolva

$h = 15 \cdot 0,8 = 12$ m

```conta
A proporção, aberta
\frac{h}{15} = \frac{1,60}{2} | altura sobre sombra, para a árvore e para a pessoa
2h = 15 \cdot 1,60 = 24 | produto cruzado
h = 12 | divida por 2
\frac{12}{1,60} = 7,5 \qquad \frac{15}{2} = 7,5 | prova: o zoom é o mesmo nos dois lados
```

Note a conta $\frac{1,60}{2} = 0,8$. Ela é “altura dividida pela sombra” e vale para **tudo** o que está ao sol naquele instante. Você acaba de encontrar a **tangente** do ângulo do sol, antes de saber o nome.

> [!nao] Parecido não é semelhante
>
> Um retângulo de 2 por 3 e um de 2 por 5 têm os mesmos ângulos, todos retos, e formatos diferentes. A regra “mesmos ângulos, mesmo formato” é um privilégio dos **triângulos**.

## Indo mais fundo: o que acontece com a área

Com zoom de $k$, os comprimentos ficam multiplicados por $k$, mas a **área**, por $k^2$. Dobrar os lados quadruplica a área: a largura dobrou **e** a altura dobrou.

```conta
De onde vem o $k^2$
\text{área} = \frac{b \cdot h}{2} | o triângulo original
\frac{(kb) \cdot (kh)}{2} = k^2 \cdot \frac{b \cdot h}{2} | com zoom, base e altura ganham um $k$ cada
b = 6,\; h = 4: \; 12 \to k = 2: \; \frac{12 \cdot 8}{2} = 48 | com números: $48 = 4 \cdot 12$
```

É por isso que uma pizza de 40 cm não tem o dobro da de 20 cm. Ela tem **quatro vezes** mais pizza.

## Treine

**1.** Um triângulo tem ângulos $x$, $2x$ e $3x$. Quanto mede cada um?

> [!resposta] Ver a resposta
>
> Somam 180: $x + 2x + 3x = 6x = 180°$.
>
> $x = \frac{180°}{6} = 30°$.
>
> Ângulos de **$30°$, $60°$ e $90°$**: é um triângulo **retângulo**.

**2.** Um triângulo isósceles tem um ângulo de $100°$. Quanto medem os outros?

> [!resposta] Ver a resposta
>
> Os dois iguais não podem ser de $100°$, porque passariam de $180°$. Então são $\frac{180° - 100°}{2} = 40°$ cada.

**3.** Um mapa usa 1 cm para cada 5 km. No mapa, três cidades formam um triângulo de lados 3, 4 e 6 cm. Qual é o perímetro real?

> [!resposta] Ver a resposta
>
> O mapa e o real são semelhantes: cada centímetro vira 5 km.
>
> Lados reais: 15, 20 e 30 km.
>
> $15 + 20 + 30$ = **65 km**. Ou de uma vez: $(3 + 4 + 6) \cdot 5$.
