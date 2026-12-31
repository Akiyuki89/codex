> [!analogia] Empurrar o carrinho
>
> No mercado, empurrar o carrinho **para a frente** aproveita toda a força. Empurrar **para baixo** não o move. O produto escalar mede quanto de um vetor ajuda o outro: tudo, um pouco, nada, ou atrapalha.

```figura
titulo: A sombra de um vetor no outro
plano: -4.4 4.4 -0.7 3.8
altura: 230
controle: g 0 180 50 10
leitura: ângulo {g}°: produto {12*cos(g*pi/180)}
seta ambar: 0 0 4 0
seta verde: 0 0 3*cos(g*pi/180) 3*sen(g*pi/180)
tracejado neutro: 3*cos(g*pi/180) 3*sen(g*pi/180) 3*cos(g*pi/180) 0
segmento lilas: 0 0 3*cos(g*pi/180) 0
```

## Fácil

**1.** $(4, 3) \cdot (2, -5)$

> [!resposta] Ver a resolução
>
> $8 - 15 = -7$

**2.** $(6, 4)$ e $(-2, 3)$ são perpendiculares?

> [!resposta] Ver a resolução
>
> $-12 + 12 = 0$: **sim**.

**3.** O ângulo entre $(1, 5)$ e $(3, -1)$ é agudo ou obtuso?

> [!resposta] Ver a resolução
>
> $3 - 5 = -2$, negativo: **obtuso**.

**4.** $\lVert \vec{v} \rVert = 9$. Quanto é $\vec{v} \cdot \vec{v}$?

> [!resposta] Ver a resolução
>
> $9^2 = 81$

**5.** Módulos 4 e 5, com $60°$ entre eles. Qual é o produto escalar?

> [!resposta] Ver a resolução
>
> $4 \cdot 5 \cdot 0,5 = 10$

## Médio

**6.** Que ângulo há entre $(3, 1)$ e $(1, 2)$?

> [!resposta] Ver a resolução
>
> $\cos\theta = \frac{5}{\sqrt{10}\sqrt{5}} = \frac{1}{\sqrt{2}}$
>
> $\theta = 45°$

**7.** Projete $(5, 5)$ sobre $(4, 0)$ e sobre $(1, 3)$.

> [!resposta] Ver a resolução
>
> Sobre $(4, 0)$: $\frac{20}{16}(4, 0) = (5, 0)$. É a sombra no chão.
>
> Sobre $(1, 3)$: $\frac{20}{10}(1, 3) = (2, 6)$.

**8.** Ache $k$ para $(k, 6)$ ser perpendicular a $(3, -4)$ e, depois, paralelo.

> [!resposta] Ver a resolução
>
> Perpendicular: $3k - 24 = 0$, então $k = 8$.
>
> Paralelo: $\frac{k}{3} = \frac{6}{-4}$, então $k = -4,5$.

**9.** Uma força $(10, 4)$ move uma caixa por $(6, 0)$ metros. Que trabalho ela faz?

> [!resposta] Ver a resolução
>
> $10 \cdot 6 + 4 \cdot 0 = 60$ joules. A parte para cima não ajudou.

**10.** Módulos 3 e 4, produto escalar 6. Quanto mede $\vec{u} + \vec{v}$?

> [!resposta] Ver a resolução
>
> $\lVert \vec{u} + \vec{v} \rVert^2 = 9 + 2 \cdot 6 + 16 = 37$
>
> $\sqrt{37} \approx 6,08$

## Difícil

**11.** Separe $(7, 1)$ em duas partes: uma na direção de $(2, 1)$ e outra perpendicular a ela.

> [!resposta] Ver a resolução
>
> Paralela: $\frac{15}{5}(2, 1) = (6, 3)$.
>
> O que sobra: $(1, -2)$.
>
> Confira: $(1, -2) \cdot (2, 1) = 0$.

**12.** Prove que as diagonais de um losango são perpendiculares.

> [!resposta] Ver a resolução
>
> Lados $\vec{u}$ e $\vec{v}$, de mesmo módulo. Diagonais: $\vec{u} + \vec{v}$ e $\vec{u} - \vec{v}$.
>
> $(\vec{u} + \vec{v}) \cdot (\vec{u} - \vec{v}) = \lVert\vec{u}\rVert^2 - \lVert\vec{v}\rVert^2 = 0$

**13.** Qual é o maior valor de $3x + 4y$, com $x^2 + y^2 = 1$?

> [!resposta] Ver a resolução
>
> $3x + 4y = (3, 4) \cdot (x, y) \le 5 \cdot 1$, por Cauchy-Schwarz.
>
> Máximo **5**, quando $(x, y)$ aponta para $(3, 4)$: em $(0,6;\ 0,8)$.

**14.** Em um jogo, o guarda está em $(0, 0)$ olhando para $(1, 0)$, com visão de $60°$ ao todo. Ele vê alguém em $(5, 3)$?

> [!resposta] Ver a resolução
>
> Ele enxerga até $30°$ para cada lado: cosseno acima de $0,866$.
>
> $\cos\theta = \frac{5}{\sqrt{34}} \approx 0,857$. Um pouco menos.
>
> **Não vê**, por pouco: o ângulo é $31°$.

**15.** Os vetores $\vec{a}$, $\vec{b}$ e $\vec{c}$ têm módulo 1 e somam zero. Que ângulos eles formam?

> [!resposta] Ver a resolução
>
> $\vec{a} + \vec{b} = -\vec{c}$. Eleve ao quadrado: $1 + 2\,\vec{a} \cdot \vec{b} + 1 = 1$.
>
> $\vec{a} \cdot \vec{b} = -\frac{1}{2}$: $120°$. O mesmo vale para os outros pares. É a estrela da Mercedes.

## Muito difícil

**16.** Prove que as três alturas de um triângulo se cruzam em um ponto só.

> [!resposta] Ver a resolução
>
> Seja $H$ o cruzamento das alturas de $A$ e de $B$, e ponha a origem em $H$.
>
> Altura de $A$: $\vec{a} \cdot (\vec{c} - \vec{b}) = 0$, então $\vec{a} \cdot \vec{c} = \vec{a} \cdot \vec{b}$. Altura de $B$: $\vec{b} \cdot \vec{c} = \vec{a} \cdot \vec{b}$.
>
> Juntas: $\vec{a} \cdot \vec{c} = \vec{b} \cdot \vec{c}$, ou $\vec{c} \cdot (\vec{b} - \vec{a}) = 0$. A reta $CH$ também é altura.

**17.** Ache o menor valor de $x^2 + y^2 + z^2$ com $2x + 3y + 6z = 49$.

> [!resposta] Ver a resolução
>
> Cauchy-Schwarz: $49 = (2, 3, 6) \cdot (x, y, z) \le 7\sqrt{x^2 + y^2 + z^2}$.
>
> Então $x^2 + y^2 + z^2 \ge 49$.
>
> Empata com os vetores paralelos: $(2, 3, 6)$. Confira: $4 + 9 + 36 = 49$.

**18.** Prove que, em todo paralelogramo, a soma dos quadrados das diagonais é igual à soma dos quadrados dos quatro lados.

> [!resposta] Ver a resolução
>
> As diagonais são $\vec{u} + \vec{v}$ e $\vec{u} - \vec{v}$.
>
> $\lVert \vec{u} + \vec{v} \rVert^2 + \lVert \vec{u} - \vec{v} \rVert^2 = 2\lVert \vec{u} \rVert^2 + 2\lVert \vec{v} \rVert^2$, porque os termos $\pm 2\vec{u} \cdot \vec{v}$ se cancelam.
>
> É exatamente a soma dos quatro lados.

**19.** Uma bola chega com velocidade $\vec{v} = (3, -5)$ e bate em uma parede com normal $\vec{n} = \left(\frac{3}{5}, \frac{4}{5}\right)$. Com que velocidade ela sai?

> [!resposta] Ver a resolução
>
> A parte na direção da normal se inverte: $\vec{v}\,' = \vec{v} - 2(\vec{v} \cdot \vec{n})\vec{n}$.
>
> $\vec{v} \cdot \vec{n} = \frac{9 - 20}{5} = -2,2$.
>
> $\vec{v}\,' = (3, -5) + 4,4 \cdot (0,6;\ 0,8) = (5,64;\ -1,48)$. A rapidez não muda.

**20.** Quantos vetores no plano podem formar, dois a dois, só ângulos **obtusos**?

> [!resposta] Ver a resolução
>
> Girando em volta do ponto, os ângulos entre vizinhos somam $360°$.
>
> Com 4 vetores, a média é $90°$: algum é $90°$ ou menos. Não dá.
>
> Com 3, cabem, como em $120°$, $120°$, $120°$. Resposta: **3**. No espaço, seriam 4, os cantos de um tetraedro.

## Errou algum? Volte aqui

- **1, 5 e 9:** [Produto escalar](/conceitos/produto-escalar)
- **4, 10 e 18:** [Propriedades do produto escalar](/conceitos/propriedades-do-produto-escalar)
- **3, 6, 14, 15 e 20:** [Ângulo entre vetores](/conceitos/angulo-entre-vetores)
- **2, 8, 12 e 16:** [Vetores paralelos e perpendiculares](/conceitos/vetores-paralelos-e-perpendiculares)
- **7, 11 e 19:** [Projeção de um vetor em outro](/conceitos/projecao-de-um-vetor-em-outro)
- **13 e 17:** [Desigualdade triangular e de Cauchy-Schwarz](/conceitos/desigualdade-de-cauchy-schwarz)
