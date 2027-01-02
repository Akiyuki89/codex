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

## Um exercício feito do começo ao fim

Um produto escalar responde a três perguntas de uma vez: que ângulo há, que sombra um faz no outro e o que sobra em ângulo reto.

Com $\vec{u} = (1, 7)$ e $\vec{v} = (4, 3)$, ache o ângulo entre eles e separe $\vec{u}$ em uma parte ao longo de $\vec{v}$ e outra perpendicular.

```conta
O ângulo
\vec{u} \cdot \vec{v} = 1 \cdot 4 + 7 \cdot 3 = 25 | parte com parte, e some; positivo: ângulo agudo
\lVert\vec{u}\rVert = \sqrt{1 + 49} = \sqrt{50} | o tamanho do primeiro
\lVert\vec{v}\rVert = \sqrt{16 + 9} = 5 | o tamanho do segundo
\cos\theta = \frac{25}{5\sqrt{50}} = \frac{5}{\sqrt{50}} | o produto dividido pelos dois tamanhos
= \frac{1}{\sqrt{2}} \;\Rightarrow\; \theta = 45° | porque $\sqrt{50} = 5\sqrt{2}$
```

```conta
A sombra e o que sobra
\frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}} = \frac{25}{25} = 1 | quantos $\vec{v}$ cabem na sombra
\vec{p} = 1 \cdot (4, 3) = (4, 3) | a parte de $\vec{u}$ ao longo de $\vec{v}$
\vec{u} - \vec{p} = (1 - 4,\ 7 - 3) = (-3, 4) | o que falta para completar $\vec{u}$
(-3, 4) \cdot (4, 3) = -12 + 12 = 0 | confira: o que sobra é mesmo perpendicular
```

As duas partes medem 5. Um triângulo retângulo com catetos iguais tem ângulos de $45°$: bate com a primeira conta.

## Fácil

**1.** $(4, 3) \cdot (2, -5)$

> [!resposta] Ver a resolução
>
> Multiplique primeira com primeira, segunda com segunda, e some:
>
> $$
> 4 \cdot 2 + 3 \cdot (-5) = 8 - 15 = -7
> $$
>
> O resultado é **$-7$**: um número, e não um vetor.
>
> Negativo quer dizer que os dois apontam para lados mais contrários do que iguais, com mais de $90°$ entre eles.

**2.** $(6, 4)$ e $(-2, 3)$ são perpendiculares?

> [!resposta] Ver a resolução
>
> Dois vetores são perpendiculares quando o produto escalar é zero:
>
> $$
> 6 \cdot (-2) + 4 \cdot 3 = -12 + 12 = 0
> $$
>
> **Sim.**
>
> Confira pelas inclinações: $\frac{4}{6} = \frac{2}{3}$ e $\frac{3}{-2} = -\frac{3}{2}$. O produto delas é $-1$.

**3.** O ângulo entre $(1, 5)$ e $(3, -1)$ é agudo ou obtuso?

> [!resposta] Ver a resolução
>
> Não é preciso achar o ângulo. O **sinal** do produto já diz:
>
> $$
> 1 \cdot 3 + 5 \cdot (-1) = 3 - 5 = -2
> $$
>
> O produto é tamanho vezes tamanho vezes cosseno. Os tamanhos são positivos, então o cosseno é negativo. Isso só acontece acima de $90°$: **obtuso**.
>
> Para conferir: $\cos\theta = \frac{-2}{\sqrt{26}\sqrt{10}} \approx -0,124$, e $\theta \approx 97°$.

**4.** $\lVert \vec{v} \rVert = 9$. Quanto é $\vec{v} \cdot \vec{v}$?

> [!resposta] Ver a resolução
>
> Um vetor faz ângulo zero com ele mesmo, e $\cos 0° = 1$:
>
> $$
> \vec{v} \cdot \vec{v} = 9 \cdot 9 \cdot 1 = 81
> $$
>
> Um vetor vezes ele mesmo dá sempre o módulo ao quadrado: **81**.
>
> Confira com um exemplo: $(9, 0) \cdot (9, 0) = 81$.

**5.** Módulos 4 e 5, com $60°$ entre eles. Qual é o produto escalar?

> [!resposta] Ver a resolução
>
> Com os tamanhos e o ângulo, a fórmula é:
>
> $$
> \vec{u} \cdot \vec{v} = 4 \cdot 5 \cdot \cos 60°
> $$
>
> $\cos 60° = \frac{1}{2}$:
>
> $$
> 20 \cdot \frac{1}{2} = 10
> $$
>
> O produto é **10**. O maior possível seria 20, com os dois na mesma direção.

## Médio

**6.** Que ângulo há entre $(3, 1)$ e $(1, 2)$?

> [!resposta] Ver a resolução
>
> Isole o cosseno na fórmula: produto escalar dividido pelos dois tamanhos.
>
> **O produto:** $3 \cdot 1 + 1 \cdot 2 = 5$.
>
> **Os tamanhos:** $\sqrt{9 + 1} = \sqrt{10}$ e $\sqrt{1 + 4} = \sqrt{5}$.
>
> $$
> \cos\theta = \frac{5}{\sqrt{10} \cdot \sqrt{5}} = \frac{5}{\sqrt{50}}
> $$
>
> Como $\sqrt{50} = 5\sqrt{2}$:
>
> $$
> \cos\theta = \frac{1}{\sqrt{2}} \approx 0,707 \quad \Rightarrow \quad \theta = 45°
> $$

**7.** Projete $(5, 5)$ sobre $(4, 0)$ e sobre $(1, 3)$.

> [!resposta] Ver a resolução
>
> A projeção de $\vec{u}$ em $\vec{v}$ é $\frac{\vec{u} \cdot \vec{v}}{\vec{v} \cdot \vec{v}}\,\vec{v}$. A fração diz quantos $\vec{v}$ cabem na sombra.
>
> **Sobre $(4, 0)$.** $\vec{u} \cdot \vec{v} = 20$ e $\vec{v} \cdot \vec{v} = 16$:
>
> $$
> \frac{20}{16}(4, 0) = (5, 0)
> $$
>
> É a sombra no chão, com o sol a pino.
>
> **Sobre $(1, 3)$.** $5 + 15 = 20$ e $1 + 9 = 10$:
>
> $$
> \frac{20}{10}(1, 3) = (2, 6)
> $$
>
> Confira a segunda: o que sobra, $(5, 5) - (2, 6) = (3, -1)$, tem de ser perpendicular a $(1, 3)$. $3 - 3 = 0$.

**8.** Ache $k$ para $(k, 6)$ ser perpendicular a $(3, -4)$ e, depois, paralelo.

> [!resposta] Ver a resolução
>
> **Perpendicular:** o produto escalar é zero.
>
> $$
> 3k + 6 \cdot (-4) = 0 \quad \Rightarrow \quad 3k = 24 \quad \Rightarrow \quad k = 8
> $$
>
> **Paralelo:** um é múltiplo do outro, então as divisões das partes são iguais.
>
> $$
> \frac{k}{3} = \frac{6}{-4} = -1,5 \quad \Rightarrow \quad k = -4,5
> $$
>
> Confira: $-1,5 \cdot (3, -4) = (-4,5;\ 6)$. É o vetor com $k = -4,5$.

**9.** Uma força $(10, 4)$ move uma caixa por $(6, 0)$ metros. Que trabalho ela faz?

> [!resposta] Ver a resolução
>
> Trabalho é o produto escalar da força com o deslocamento:
>
> $$
> (10, 4) \cdot (6, 0) = 10 \cdot 6 + 4 \cdot 0 = 60 \text{ joules}
> $$
>
> São **60 J**.
>
> A parte de 4 para cima não ajudou, porque a caixa não andou para cima. Puxar só com $(10, 0)$ daria o mesmo trabalho.

**10.** Módulos 3 e 4, produto escalar 6. Quanto mede $\vec{u} + \vec{v}$?

> [!resposta] Ver a resolução
>
> Eleve ao quadrado, como em $(a + b)^2$. Um vetor vezes ele mesmo é o módulo ao quadrado:
>
> $$
> \lVert \vec{u} + \vec{v} \rVert^2 = \lVert\vec{u}\rVert^2 + 2\,\vec{u} \cdot \vec{v} + \lVert\vec{v}\rVert^2
> $$
>
> Ponha os números:
>
> $$
> = 9 + 2 \cdot 6 + 16 = 37
> $$
>
> Tire a raiz:
>
> $$
> \sqrt{37} \approx 6,08
> $$
>
> Confira: em ângulo reto seria 5, e na mesma direção, 7. Com ângulo agudo, fica entre os dois.

## Difícil

**11.** Separe $(7, 1)$ em duas partes: uma na direção de $(2, 1)$ e outra perpendicular a ela.

> [!resposta] Ver a resolução
>
> **A parte na direção de $(2, 1)$** é a projeção:
>
> $$
> \frac{7 \cdot 2 + 1 \cdot 1}{2^2 + 1^2} = \frac{15}{5} = 3
> $$
>
> $$
> 3 \cdot (2, 1) = (6, 3)
> $$
>
> **A outra** é o que falta para completar $(7, 1)$:
>
> $$
> (7, 1) - (6, 3) = (1, -2)
> $$
>
> **Confira** se ela é perpendicular:
>
> $$
> (1, -2) \cdot (2, 1) = 2 - 2 = 0
> $$
>
> É. Então $(7, 1) = (6, 3) + (1, -2)$.
>
> Confira também os tamanhos, por Pitágoras: $45 + 5 = 50$, e $49 + 1 = 50$.

**12.** Prove que as diagonais de um losango são perpendiculares.

> [!resposta] Ver a resolução
>
> Chame de $\vec{u}$ e $\vec{v}$ dois lados vizinhos. No losango, todos os lados têm o mesmo tamanho: $\lVert\vec{u}\rVert = \lVert\vec{v}\rVert$.
>
> **As diagonais.** Uma é a soma, $\vec{u} + \vec{v}$. A outra, de ponta a ponta, é a diferença, $\vec{u} - \vec{v}$.
>
> **O produto escalar delas.** Abra como $(a + b)(a - b)$:
>
> $$
> \vec{u} \cdot \vec{u} - \vec{u} \cdot \vec{v} + \vec{v} \cdot \vec{u} - \vec{v} \cdot \vec{v}
> $$
>
> Os do meio cancelam:
>
> $$
> = \lVert\vec{u}\rVert^2 - \lVert\vec{v}\rVert^2 = 0
> $$
>
> Zero: são **perpendiculares**. Está provado.
>
> Confira com $\vec{u} = (3, 4)$ e $\vec{v} = (5, 0)$, os dois de tamanho 5. Diagonais: $(8, 4)$ e $(-2, 4)$, com produto $-16 + 16 = 0$.

**13.** Qual é o maior valor de $3x + 4y$, com $x^2 + y^2 = 1$?

> [!resposta] Ver a resolução
>
> Escreva a conta como um produto escalar:
>
> $$
> 3x + 4y = (3, 4) \cdot (x, y)
> $$
>
> Os tamanhos: $(3, 4)$ mede 5, e $(x, y)$ mede 1, porque $x^2 + y^2 = 1$. Pela fórmula do cosseno:
>
> $$
> 3x + 4y = 5 \cdot 1 \cdot \cos\theta
> $$
>
> O cosseno nunca passa de 1. Então o máximo é **5**, com $\theta = 0°$: os dois apontando para o mesmo lado.
>
> **Onde?** O vetor de tamanho 1 na direção de $(3, 4)$:
>
> $$
> (x, y) = \left(\frac{3}{5}, \frac{4}{5}\right) = (0,6;\ 0,8)
> $$
>
> Confira: $3 \cdot 0,6 + 4 \cdot 0,8 = 1,8 + 3,2 = 5$.

**14.** Em um jogo, o guarda está em $(0, 0)$ olhando para $(1, 0)$, com visão de $60°$ ao todo. Ele vê alguém em $(5, 3)$?

> [!resposta] Ver a resolução
>
> Uma visão de $60°$ ao todo são $30°$ para cada lado. A pergunta é: o ângulo até $(5, 3)$ passa de $30°$?
>
> Compare os cossenos. Quanto **maior** o ângulo, **menor** o cosseno. No limite, $\cos 30° \approx 0,866$.
>
> **O cosseno do alvo:**
>
> $$
> \cos\theta = \frac{(1, 0) \cdot (5, 3)}{1 \cdot \sqrt{25 + 9}} = \frac{5}{\sqrt{34}} \approx 0,857
> $$
>
> $0,857 < 0,866$: o ângulo passa do limite. Ele **não vê**, por pouco. O ângulo é de uns $31°$.
>
> Os jogos comparam os cossenos direto, sem calcular o ângulo, porque é mais rápido.

**15.** Os vetores $\vec{a}$, $\vec{b}$ e $\vec{c}$ têm módulo 1 e somam zero. Que ângulos eles formam?

> [!resposta] Ver a resolução
>
> Se somam zero, dois deles juntos são o oposto do terceiro:
>
> $$
> \vec{a} + \vec{b} = -\vec{c}
> $$
>
> Eleve os dois lados ao quadrado. Os módulos são 1:
>
> $$
> 1 + 2\,\vec{a} \cdot \vec{b} + 1 = 1
> $$
>
> $$
> 2\,\vec{a} \cdot \vec{b} = -1 \quad \Rightarrow \quad \vec{a} \cdot \vec{b} = -\frac{1}{2}
> $$
>
> Como os tamanhos são 1, o produto é o próprio cosseno:
>
> $$
> \cos\theta = -\frac{1}{2} \quad \Rightarrow \quad \theta = 120°
> $$
>
> A conta é igual para os outros pares. Todos formam **$120°$**: é a estrela da Mercedes.
>
> Confira: três ângulos de $120°$ completam $360°$.

## Muito difícil

**16.** Prove que as três alturas de um triângulo se cruzam em um ponto só.

> [!resposta] Ver a resolução
>
> Chame de $H$ o cruzamento das alturas que saem de $A$ e de $B$. Ponha a origem em $H$. Assim, $\vec{a}$, $\vec{b}$ e $\vec{c}$ são os vetores de $H$ até os cantos. O que falta: a reta $CH$ é perpendicular ao lado $AB$?
>
> **A altura de $A$** tem a direção de $\vec{a}$, e é perpendicular a $BC$:
>
> $$
> \vec{a} \cdot (\vec{c} - \vec{b}) = 0 \quad \Rightarrow \quad \vec{a} \cdot \vec{c} = \vec{a} \cdot \vec{b}
> $$
>
> **A altura de $B$** tem a direção de $\vec{b}$, e é perpendicular a $AC$:
>
> $$
> \vec{b} \cdot (\vec{c} - \vec{a}) = 0 \quad \Rightarrow \quad \vec{b} \cdot \vec{c} = \vec{a} \cdot \vec{b}
> $$
>
> **Junte.** Os dois lados direitos são iguais:
>
> $$
> \vec{a} \cdot \vec{c} = \vec{b} \cdot \vec{c} \quad \Rightarrow \quad \vec{c} \cdot (\vec{b} - \vec{a}) = 0
> $$
>
> $\vec{c}$ é perpendicular ao lado $AB$. Então a reta $CH$ é a altura que sai de $C$, e ela passa por $H$.
>
> As três se cruzam em $H$: o **ortocentro**. Está provado.

**17.** Ache o menor valor de $x^2 + y^2 + z^2$ com $2x + 3y + 6z = 49$.

> [!resposta] Ver a resolução
>
> Veja as duas contas como vetores. $2x + 3y + 6z$ é um produto escalar:
>
> $$
> (2, 3, 6) \cdot (x, y, z) = 49
> $$
>
> O tamanho de $(2, 3, 6)$:
>
> $$
> \sqrt{4 + 9 + 36} = \sqrt{49} = 7
> $$
>
> **Cauchy-Schwarz:** o produto escalar nunca passa do produto dos tamanhos.
>
> $$
> 49 \le 7\sqrt{x^2 + y^2 + z^2}
> $$
>
> Divida por 7 e eleve ao quadrado:
>
> $$
> x^2 + y^2 + z^2 \ge 49
> $$
>
> **Chega a 49?** Só quando os vetores são paralelos: $(x, y, z) = k(2, 3, 6)$. Na regra, $49k = 49$, então $k = 1$.
>
> O menor valor é **49**, em $(2, 3, 6)$.
>
> Confira: $2 \cdot 2 + 3 \cdot 3 + 6 \cdot 6 = 49$. Outro ponto da regra, $(24,5;\ 0;\ 0)$, daria $600,25$.

**18.** Prove que, em todo paralelogramo, a soma dos quadrados das diagonais é igual à soma dos quadrados dos quatro lados.

> [!resposta] Ver a resolução
>
> Chame de $\vec{u}$ e $\vec{v}$ dois lados vizinhos. As diagonais são $\vec{u} + \vec{v}$ e $\vec{u} - \vec{v}$.
>
> Abra cada quadrado:
>
> $$
> \lVert \vec{u} + \vec{v} \rVert^2 = \lVert\vec{u}\rVert^2 + 2\,\vec{u} \cdot \vec{v} + \lVert\vec{v}\rVert^2
> $$
>
> $$
> \lVert \vec{u} - \vec{v} \rVert^2 = \lVert\vec{u}\rVert^2 - 2\,\vec{u} \cdot \vec{v} + \lVert\vec{v}\rVert^2
> $$
>
> Some. Os termos do meio cancelam:
>
> $$
> 2\lVert\vec{u}\rVert^2 + 2\lVert\vec{v}\rVert^2
> $$
>
> O paralelogramo tem dois lados do tamanho de $\vec{u}$ e dois do tamanho de $\vec{v}$. Isso é a soma dos quadrados dos **quatro** lados. Está provado.
>
> Confira com um retângulo de 3 por 4. Diagonais: $25 + 25 = 50$. Lados: $9 + 16 + 9 + 16 = 50$.

**19.** Uma bola chega com velocidade $\vec{v} = (3, -5)$ e bate em uma parede com normal $\vec{n} = \left(\frac{3}{5}, \frac{4}{5}\right)$. Com que velocidade ela sai?

> [!resposta] Ver a resolução
>
> A parede só empurra na direção da **normal**, $\vec{n}$. A parte da velocidade nessa direção se inverte, e a parte ao longo da parede não muda.
>
> **Quanto vai contra a parede:**
>
> $$
> \vec{v} \cdot \vec{n} = 3 \cdot \frac{3}{5} + (-5) \cdot \frac{4}{5} = \frac{9 - 20}{5} = -2,2
> $$
>
> **Inverter** é tirar essa parte duas vezes: uma para zerar e outra para mandar de volta.
>
> $$
> \vec{v}\,' = \vec{v} - 2(\vec{v} \cdot \vec{n})\vec{n}
> $$
>
> $$
> = (3, -5) + 4,4 \cdot (0,6;\ 0,8)
> $$
>
> $$
> = (3 + 2,64;\ -5 + 3,52) = (5,64;\ -1,48)
> $$
>
> Confira a rapidez. Antes: $9 + 25 = 34$. Depois: $31,81 + 2,19 = 34$. Não mudou, como em toda batida sem perda.

**20.** Quantos vetores no plano podem formar, dois a dois, só ângulos **obtusos**?

> [!resposta] Ver a resolução
>
> Arrume os vetores em ordem, girando em volta do ponto. Os ângulos entre vizinhos completam uma volta: $360°$.
>
> **Com 4 vetores**, são 4 ângulos que somam $360°$. A média é:
>
> $$
> \frac{360°}{4} = 90°
> $$
>
> Não dá para todos passarem da média. Algum é $90°$ ou menos, e não é obtuso. **Não cabem** 4, nem mais.
>
> **Com 3**, a média é $120°$, e cabem: por exemplo, $120°$, $120°$ e $120°$.
>
> A resposta é **3**.
>
> No espaço cabem 4, que apontam do centro para os cantos de um tetraedro, com uns $109,5°$ entre eles.

## Errou algum? Volte aqui

- **1, 5 e 9:** [Produto escalar](/conceitos/produto-escalar)
- **4, 10 e 18:** [Propriedades do produto escalar](/conceitos/propriedades-do-produto-escalar)
- **3, 6, 14, 15 e 20:** [Ângulo entre vetores](/conceitos/angulo-entre-vetores)
- **2, 8, 12 e 16:** [Vetores paralelos e perpendiculares](/conceitos/vetores-paralelos-e-perpendiculares)
- **7, 11 e 19:** [Projeção de um vetor em outro](/conceitos/projecao-de-um-vetor-em-outro)
- **13 e 17:** [Desigualdade triangular e de Cauchy-Schwarz](/conceitos/desigualdade-de-cauchy-schwarz)
