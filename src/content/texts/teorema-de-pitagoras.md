> [!definicao]
>
> Em todo triângulo com um **ângulo reto**, o quadrado do lado maior é igual à **soma dos quadrados** dos outros dois. É o **teorema de Pitágoras**.

$$
\lilas{a}^2 + \verde{b}^2 = \ambar{c}^2
$$

> [!analogia] O atalho pela grama
>
> Você pode andar 3 quadras e virar a esquina para andar mais 4: são 7. Ou cortar em linha reta pela praça. O atalho **não** mede 7, claro. Pitágoras diz exatamente quanto: **5**. A diagonal é sempre menor que a soma e maior que cada pedaço.

```figura
titulo: Os dois quadrados menores enchem o maior
plano: -4.4 9.5 -3.6 7.6
altura: igual
eixos: nenhum
passo: Um triângulo com ângulo reto e lados 3, 4 e 5.
poligono neutro: 0 0 3 0 0 4
texto lilas: 1.5 -0.6 | 3
texto verde: -0.6 2 | 4
texto ambar: 2.2 2.5 | 5
passo: Cole um quadrado em cada lado menor. Áreas: 9 e 16.
poligono neutro: 0 0 3 0 0 4
poligono lilas: 0 0 3 0 3 -3 0 -3 | 9 @ 1.5 -1.5
poligono verde: 0 0 0 4 -4 4 -4 0 | 16 @ -2 2
passo: O quadrado do lado maior tem área 25: exatamente 9 + 16.
poligono neutro: 0 0 3 0 0 4
poligono lilas: 0 0 3 0 3 -3 0 -3 | 9 @ 1.5 -1.5
poligono verde: 0 0 0 4 -4 4 -4 0 | 16 @ -2 2
poligono ambar: 3 0 7 3 4 7 0 4 | 25 @ 3.5 3.5
```

## O que ele diz, e o que não diz

Ele fala de **áreas**. O quadrado construído no lado 3 tem área $3^2 = 9$. O do lado 4 tem $4^2 = 16$. Juntos, têm a mesma área do quadrado do lado maior.

O lado maior, que fica **de frente para o ângulo reto**, se chama **hipotenusa**. Os outros dois são os **catetos**.

> [!nao] Não some os lados
>
> $3 + 4 = 7$, e o lado maior mede 5. Quem se soma são os **quadrados**. E, no fim, não esqueça de **tirar a raiz**: 25 é a área, e não o lado.

## Achar o lado maior: some

**Uma TV tem 80 cm de largura e 60 cm de altura. Quanto mede a diagonal?**

```conta
A hipotenusa
c^2 = 80^2 + 60^2 | a diagonal está de frente para o canto reto da TV
c^2 = 6400 + 3600 = 10000 | quadrados primeiro, soma depois
c = \sqrt{10000} = 100 | a raiz traz da área para o lado
60 < 80 < 100 < 140 | confira: maior que cada cateto, menor que a soma
```

A diagonal mede 100 cm, umas 39 polegadas.

## Achar um lado menor: subtraia

**Uma escada de 5 m está com o pé a 3 m da parede. A que altura chega?**

A escada é o lado maior. Então:

```conta
Um cateto
5^2 = 3^2 + h^2 | a hipotenusa fica **sozinha** de um lado
h^2 = 25 - 9 = 16 | passe o 9: agora é subtração
h = \sqrt{16} = 4 | a escada chega a 4 m
```

> [!atencao] Descubra primeiro quem é a hipotenusa
>
> Se você conhece a hipotenusa, a conta é de **menos**. Se não a conhece, é de **mais**. Confira no fim: a hipotenusa tem de ser o **maior** dos três.

## Trios que dão certinho

Alguns trios de inteiros aparecem o tempo todo, as **ternas pitagóricas**:

| Terna | Conferindo |
| --- | --- |
| 3, 4, 5 | $9 + 16 = 25$ |
| 5, 12, 13 | $25 + 144 = 169$ |
| 8, 15, 17 | $64 + 225 = 289$ |

Os múltiplos também servem: 6, 8, 10 é o 3, 4, 5 com [zoom de 2](/conceitos/triangulos-e-semelhanca).

## A volta também vale

Se três lados cumprem $a^2 + b^2 = c^2$, então **existe** um ângulo reto ali. Pedreiros usam isso há milênios: marcam 3 m em uma parede, 4 m na outra e medem de ponta a ponta. Se der 5 m, o canto está no esquadro.

E, quando não bate, a diferença conta algo:

- $a^2 + b^2 > c^2$: o ângulo de frente para o maior é **menor** que $90°$.
- $a^2 + b^2 < c^2$: ele é **maior** que $90°$.

## Distância entre dois pontos

Dois pontos no plano escondem um triângulo retângulo. Um cateto é quanto se anda para o lado, e o outro, quanto se sobe.

```figura
titulo: A distância é uma hipotenusa
plano: -1 8 -1 6
altura: 260
passo: De (1, 1) até (5, 4).
ponto verde: 1 1 | (1, 1) @ 0.6 1.8
ponto verde: 5 4 | (5, 4) @ 5.6 4.7
passo: Para o lado, 4. Para cima, 3.
ponto verde: 1 1 | (1, 1) @ 0.6 1.8
ponto verde: 5 4 | (5, 4) @ 5.6 4.7
segmento lilas: 1 1 5 1 | 4 @ 3 0.4
segmento lilas: 5 1 5 4 | 3 @ 5.4 2.5
passo: Pitágoras: 16 + 9 = 25. Distância 5.
ponto verde: 1 1 | (1, 1) @ 0.6 1.8
ponto verde: 5 4 | (5, 4) @ 5.6 4.7
segmento lilas: 1 1 5 1 | 4 @ 3 0.4
segmento lilas: 5 1 5 4 | 3 @ 5.4 2.5
segmento ambar: 1 1 5 4 | 5 @ 2.8 3.2
```

$$
d = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}
$$

```conta
Da figura à fórmula
\text{para o lado: } x_2 - x_1 = 5 - 1 = 4 | um cateto
\text{para cima: } y_2 - y_1 = 4 - 1 = 3 | o outro
d^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2 | Pitágoras: $d$ é a hipotenusa
d = \sqrt{4^2 + 3^2} = \sqrt{25} = 5 | tire a raiz
```

## Indo mais fundo: por que é verdade

Junte quatro triângulos iguais, de catetos $a$ e $b$, dentro de um quadrado de lado $a + b$. No meio sobra um quadrado inclinado, de lado $c$.

```figura
titulo: Quatro triângulos e um quadrado no meio
plano: -1 8 -1 8
altura: igual
eixos: nenhum
poligono verde: 0 0 4 0 0 3
poligono verde: 4 0 7 0 7 4
poligono verde: 7 4 7 7 3 7
poligono verde: 3 7 0 7 0 3
poligono ambar: 4 0 7 4 3 7 0 3 | c² @ 3.5 3.5
texto neutro: 2 -0.5 | b
texto neutro: 5.5 -0.5 | a
texto neutro: -0.5 1.5 | a
texto neutro: -0.5 5 | b
```

A área do quadrado grande, calculada de dois jeitos, tem de dar o mesmo:

$$
\underbrace{(a + b)^2}_{\text{lado ao quadrado}} = \underbrace{4 \cdot \frac{ab}{2}}_{\text{triângulos}} + \underbrace{c^2}_{\text{o do meio}}
$$

```conta
Igualar as duas áreas
(a + b)^2 = 4 \cdot \frac{ab}{2} + c^2 | quadrado grande = quatro triângulos + o do meio
a^2 + 2ab + b^2 = 2ab + c^2 | abra o quadrado da soma
a^2 + b^2 = c^2 | tire $2ab$ dos dois lados
7^2 = 4 \cdot 6 + 25 = 49 | com $a = 3$ e $b = 4$, os números da figura
```

Em três dimensões, aplique duas vezes. A diagonal de uma caixa de lados $a$, $b$ e $c$ é $\sqrt{a^2 + b^2 + c^2}$.

```conta
A diagonal de uma caixa de 3, 4 e 12
p^2 = 3^2 + 4^2 = 25 | primeiro a diagonal do fundo
d^2 = p^2 + 12^2 | ela e a altura formam outro ângulo reto
d^2 = 25 + 144 = 169 | os três quadrados, somados
d = 13 | a maior vareta que cabe na caixa
```

## Treine

**1.** Um terreno retangular tem 24 m por 7 m. Quanto mede a diagonal?

> [!resposta] Ver a resposta
>
> A diagonal é a hipotenusa: $d^2 = 24^2 + 7^2$.
>
> $576 + 49 = 625$.
>
> $d = \sqrt{625}$ = **25 m**.

**2.** Um triângulo tem lados 7, 8 e 11. Ele é retângulo?

> [!resposta] Ver a resposta
>
> O maior é o 11, então teste os outros dois: $7^2 + 8^2 = 49 + 64 = 113$.
>
> $11^2 = 121$. **Não bate**: não é retângulo.
>
> Como $113 < 121$, o ângulo de frente para o 11 passa de $90°$.

**3.** Qual é a distância entre $(-2, 3)$ e $(4, -5)$?

> [!resposta] Ver a resposta
>
> Para o lado: $4 - (-2) = 6$. Para cima: $-5 - 3 = -8$.
>
> $d = \sqrt{6^2 + (-8)^2} = \sqrt{36 + 64}$.
>
> $\sqrt{100}$ = **10**.
