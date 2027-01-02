> [!analogia] O prumo do pedreiro
>
> Para medir a altura de um quarto, ninguém estica a trena torta: ela vai **reta** até o teto. No espaço é igual. A distância de um ponto a um plano segue a **normal**, que é o prumo daquele plano. Achou a normal, metade do problema acabou.

## Um exercício feito do começo ao fim

A distância de um ponto a um plano segue a **normal**. Andando por ela até o plano, acha-se a sombra do ponto. Andando o dobro, o reflexo.

Ache a distância de $P = (4, 1, 5)$ ao plano $2x - y + 2z = 8$, a projeção e o simétrico.

```conta
Distância, projeção e simétrico
2 \cdot 4 - 1 + 2 \cdot 5 = 17 | ponha o ponto no lado esquerdo do plano
17 - 8 = 9 | passou 9 do que o plano pede
\lVert\vec{n}\rVert = \sqrt{4 + 1 + 4} = 3 | o tamanho da normal $(2, -1, 2)$
\text{distância} = \frac{9}{3} = 3 | o que passou, dividido pelo tamanho da normal
\frac{9}{\vec{n} \cdot \vec{n}} = \frac{9}{9} = 1 | quantas normais é preciso **tirar** para chegar ao plano
(4, 1, 5) - 1(2, -1, 2) = (2, 2, 3) | a projeção: a sombra de $P$ no plano
(4, 1, 5) - 2(2, -1, 2) = (0, 3, 1) | o simétrico: o dobro do caminho
```

Confira a projeção no plano: $4 - 2 + 6 = 8$. A distância dela até $P$ é o tamanho de $(2, -1, 2)$, que é 3. E o meio entre $P$ e o simétrico é $(2, 2, 3)$, a própria projeção.

## Fácil

**1.** Qual é a distância de $(3, 4, 5)$ ao plano $z = 1$?

> [!resposta] Ver a resolução
>
> O plano $z = 1$ é um piso na altura 1. O caminho mais curto até ele é na vertical:
>
> $$
> 5 - 1 = 4
> $$
>
> A distância é **4**. O 3 e o 4 não contam: dizem em que lugar do piso o ponto está, e não a que altura.

**2.** Qual é a distância da origem ao plano $2x - y + 2z = 12$?

> [!resposta] Ver a resolução
>
> A fórmula: ponha o ponto no plano, com tudo de um lado, e divida pelo tamanho da normal.
>
> **Em cima**, com a origem:
>
> $$
> \lvert 2 \cdot 0 - 0 + 2 \cdot 0 - 12 \rvert = 12
> $$
>
> **Embaixo**, a normal $(2, -1, 2)$:
>
> $$
> \sqrt{4 + 1 + 4} = 3
> $$
>
> $$
> \frac{12}{3} = 4
> $$
>
> A distância é **4**.
>
> Confira andando 4 na direção da normal: $\frac{4}{3}(2, -1, 2)$. No plano: $\frac{4}{3}(4 + 1 + 4) = 12$.

**3.** Ache o simétrico de $(2, 5, -3)$ em relação ao plano $x = 0$.

> [!resposta] Ver a resolução
>
> O plano $x = 0$ é uma parede em pé, e funciona como espelho. Do outro lado dela, só muda a distância para a esquerda ou a direita: o sinal do $x$.
>
> $$
> (2, 5, -3) \to (-2, 5, -3)
> $$
>
> Confira: o meio entre os dois é $(0, 5, -3)$, que está na parede.

**4.** Que ângulo há entre os planos $x = 0$ e $z = 4$?

> [!resposta] Ver a resolução
>
> O ângulo entre planos é o ângulo entre as normais.
>
> $x = 0$ tem normal $(1, 0, 0)$. $z = 4$ tem normal $(0, 0, 1)$.
>
> $$
> (1, 0, 0) \cdot (0, 0, 1) = 0
> $$
>
> Perpendiculares: **$90°$**, como uma parede e o teto.
>
> O 4 não conta: mudar a altura do teto não muda o ângulo.

**5.** Um poliedro convexo tem 8 faces e 12 arestas. Quantos vértices?

> [!resposta] Ver a resolução
>
> A fórmula de Euler vale para todo poliedro convexo:
>
> $$
> V - A + F = 2
> $$
>
> Ponha $A = 12$ e $F = 8$:
>
> $$
> V - 12 + 8 = 2 \quad \Rightarrow \quad V = 6
> $$
>
> São **6 vértices**, como no octaedro, que parece duas pirâmides coladas.
>
> Confira contando: 4 no meio, um em cima e um embaixo.

## Médio

**6.** Qual é a distância entre $x + 2y + 2z = 3$ e $2x + 4y + 4z = 24$?

> [!resposta] Ver a resolução
>
> Os planos são paralelos, porque a normal do segundo é o dobro da do primeiro. Antes de comparar, deixe as normais **iguais**. Divida o segundo por 2:
>
> $$
> x + 2y + 2z = 12
> $$
>
> Agora a distância é a diferença dos números, dividida pelo tamanho da normal:
>
> $$
> \frac{\lvert 12 - 3 \rvert}{\sqrt{1 + 4 + 4}} = \frac{9}{3} = 3
> $$
>
> A distância é **3**.
>
> Sem igualar, sairia $24 - 3 = 21$, e a conta daria errado.
>
> Confira com um ponto do primeiro, $(3, 0, 0)$: até o segundo, $\frac{\lvert 3 - 12 \rvert}{3} = 3$.

**7.** Projete $(3, 1, 4)$ no plano $x + y + z = 2$.

> [!resposta] Ver a resolução
>
> **Quanto o ponto passa do plano?**
>
> $$
> 3 + 1 + 4 = 8 \qquad 8 - 2 = 6
> $$
>
> **Ande pela normal**, $(1, 1, 1)$. Cada passo tira 1 de cada letra, e a soma cai 3. Para tirar 6:
>
> $$
> \frac{6}{3} = 2 \text{ passos}
> $$
>
> $$
> (3, 1, 4) - 2(1, 1, 1) = (1, -1, 2)
> $$
>
> A projeção é **$(1, -1, 2)$**.
>
> Confira: $1 - 1 + 2 = 2$. Está no plano.

**8.** Ache o simétrico desse ponto no mesmo plano.

> [!resposta] Ver a resolução
>
> Para chegar ao plano foram 2 passos da normal. O simétrico está à mesma distância do outro lado: ande **mais 2**, ao todo 4.
>
> $$
> (3, 1, 4) - 4(1, 1, 1) = (-1, -3, 0)
> $$
>
> O simétrico é **$(-1, -3, 0)$**.
>
> Confira: o meio entre $(3, 1, 4)$ e $(-1, -3, 0)$ é $(1, -1, 2)$, a projeção. E a soma do simétrico é $-4$: falta 6 para 2, como antes sobrava 6.

**9.** Qual é a distância de $(1, 2, 3)$ à reta que passa pela origem na direção $(2, 1, 2)$?

> [!resposta] Ver a resolução
>
> A reta passa pela origem com direção $\vec{d} = (2, 1, 2)$. Chame o ponto de $\vec{p} = (1, 2, 3)$.
>
> **A ideia.** O paralelogramo de $\vec{p}$ e $\vec{d}$ tem área igual ao tamanho de $\vec{p} \times \vec{d}$. Com base $\vec{d}$, a altura dele é a distância procurada.
>
> **O produto vetorial:**
>
> $x$: $2 \cdot 2 - 3 \cdot 1 = 1$. $y$: $3 \cdot 2 - 1 \cdot 2 = 4$. $z$: $1 \cdot 1 - 2 \cdot 2 = -3$.
>
> $$
> \sqrt{1 + 16 + 9} = \sqrt{26}
> $$
>
> **A base** mede $\sqrt{4 + 1 + 4} = 3$.
>
> $$
> \text{distância} = \frac{\sqrt{26}}{3} \approx 1,70
> $$
>
> Confira por Pitágoras. O ponto está a $\sqrt{14}$ da origem, e a sombra na reta mede $\frac{2 + 2 + 6}{3} = \frac{10}{3}$. Então $\sqrt{14 - \frac{100}{9}} = \sqrt{\frac{26}{9}}$.

**10.** Que ângulo a reta de direção $(1, 2, 2)$ faz com o plano $2x + y + 2z = 0$?

> [!resposta] Ver a resolução
>
> O plano é representado pela **normal**, $(2, 1, 2)$. Ache o ângulo da reta com ela:
>
> $$
> \cos\varphi = \frac{1 \cdot 2 + 2 \cdot 1 + 2 \cdot 2}{3 \cdot 3} = \frac{8}{9}
> $$
>
> Mas o que se quer é o ângulo com o **plano**. Ele é o que falta para $90°$. E o cosseno de um ângulo é o seno do complemento:
>
> $$
> \sen\theta = \frac{8}{9} \approx 0,889
> $$
>
> $$
> \theta \approx 62,7°
> $$
>
> Confira: com a normal são uns $27,3°$, e $27,3° + 62,7° = 90°$.

## Difícil

**11.** Qual é a distância entre as retas $(t, t, 0)$ e $(3,\ s,\ 3 + s)$?

> [!resposta] Ver a resolução
>
> O menor segmento entre duas retas é **perpendicular às duas**.
>
> **Essa direção** é o produto vetorial de $(1, 1, 0)$ e $(0, 1, 1)$:
>
> $$
> \vec{n} = (1, -1, 1)
> $$
>
> **Um caminho de uma reta à outra.** Com $t = 0$ e $s = 0$: de $(0, 0, 0)$ a $(3, 0, 3)$.
>
> Só conta a parte desse caminho na direção de $\vec{n}$. É a sombra:
>
> $$
> \frac{\lvert (3, 0, 3) \cdot (1, -1, 1) \rvert}{\sqrt{3}} = \frac{6}{\sqrt{3}}
> $$
>
> Multiplique em cima e embaixo por $\sqrt{3}$:
>
> $$
> = 2\sqrt{3} \approx 3,46
> $$
>
> Confira com outro caminho, usando $t = 1$ e $s = 2$: de $(1, 1, 0)$ a $(3, 2, 5)$ é $(2, 1, 5)$, e $2 - 1 + 5 = 6$. O mesmo.

**12.** Ache o ponto da reta $(1 + 2t,\ t,\ 2 - 2t)$ mais perto de $(5, 3, 3)$.

> [!resposta] Ver a resolução
>
> No ponto mais perto, o caminho até $(5, 3, 3)$ é perpendicular à reta. Ache-o pela sombra.
>
> **Do começo da reta até o ponto:**
>
> $$
> (5, 3, 3) - (1, 0, 2) = (4, 3, 1)
> $$
>
> **A sombra na direção** $(2, 1, -2)$, em número de passos:
>
> $$
> t = \frac{4 \cdot 2 + 3 \cdot 1 + 1 \cdot (-2)}{4 + 1 + 4} = \frac{9}{9} = 1
> $$
>
> **O ponto**, com $t = 1$:
>
> $$
> (3, 1, 0)
> $$
>
> **Confira** se o caminho é perpendicular: de $(3, 1, 0)$ a $(5, 3, 3)$ é $(2, 2, 3)$, e
>
> $$
> 2 \cdot 2 + 2 \cdot 1 + 3 \cdot (-2) = 0
> $$
>
> A distância é $\sqrt{4 + 4 + 9} = \sqrt{17} \approx 4,12$.

**13.** Ache o volume do tetraedro $(1, 1, 1)$, $(4, 1, 1)$, $(1, 5, 1)$, $(2, 2, 7)$.

> [!resposta] Ver a resolução
>
> O tetraedro é um sexto da caixa formada por três lados que saem do mesmo canto.
>
> **Os lados**, saindo de $(1, 1, 1)$:
>
> $$
> (3, 0, 0) \qquad (0, 4, 0) \qquad (1, 1, 6)
> $$
>
> **O determinante.** Há zeros acima da diagonal, então é o produto dela:
>
> $$
> 3 \cdot 4 \cdot 6 = 72
> $$
>
> $$
> \frac{72}{6} = 12
> $$
>
> O volume é **12**.
>
> Confira por base e altura. A base é um triângulo retângulo de catetos 3 e 4, com área 6, na altura $z = 1$. O outro ponto está 6 acima. $\frac{6 \cdot 6}{3} = 12$.

**14.** Que ângulo há entre duas faces de um tetraedro regular?

> [!resposta] Ver a resolução
>
> Ponha o tetraedro dentro de um cubo, com cantos em $(1, 1, 1)$, $(1, -1, -1)$, $(-1, 1, -1)$ e $(-1, -1, 1)$.
>
> **As normais.** A face oposta a um canto é perpendicular à linha do centro até esse canto. Então as normais de duas faces são as direções de dois cantos:
>
> $$
> (1, 1, 1) \qquad (1, -1, -1)
> $$
>
> $$
> \cos = \frac{1 - 1 - 1}{\sqrt{3} \cdot \sqrt{3}} = -\frac{1}{3}
> $$
>
> **Da normal para a face.** As duas normais apontam para dentro. O ângulo entre as faces é o que falta para $180°$, e isso troca o sinal do cosseno:
>
> $$
> \cos\theta = \frac{1}{3} \quad \Rightarrow \quad \theta \approx 70,5°
> $$
>
> Confira: cinco tetraedros em volta de uma aresta dão $352,5°$. Quase fecham a volta, mas sobra uma fresta de uns $7°$.

**15.** Um laser sai de $(1, 2, 6)$, bate em um espelho no chão e chega a $(7, 5, 3)$. Onde ele bate?

> [!resposta] Ver a resolução
>
> No espelho, o caminho mais curto é uma reta até o **reflexo** do alvo. O espelho é o chão, então troque o sinal da altura:
>
> $$
> (7, 5, 3) \to (7, 5, -3)
> $$
>
> **A reta** de $(1, 2, 6)$ até lá tem direção $(6, 3, -9)$:
>
> $$
> (1 + 6t,\ 2 + 3t,\ 6 - 9t)
> $$
>
> **No chão**, $z = 0$:
>
> $$
> 6 - 9t = 0 \quad \Rightarrow \quad t = \frac{2}{3}
> $$
>
> $$
> \left(1 + 4,\ 2 + 2,\ 0\right) = (5, 4, 0)
> $$
>
> Bate em **$(5, 4, 0)$**.
>
> Confira as inclinações. Na ida, desce 6 andando $(4, 2)$ no chão. Na volta, sobe 3 andando $(2, 1)$. É a mesma proporção: chega e sai com o mesmo ângulo.

## Muito difícil

**16.** Uma formiga anda pelas faces de uma caixa de 1 por 2 por 3, de um canto ao oposto. Qual é o menor caminho?

> [!resposta] Ver a resolução
>
> A formiga não pode furar a caixa. **Abra** duas faces vizinhas em uma folha só: elas formam um retângulo, e o caminho mais curto vira a diagonal dele.
>
> Nessa folha, um lado é uma das medidas inteira, e o outro é a **soma** das outras duas. Há três maneiras:
>
> $$
> \sqrt{3^2 + (1 + 2)^2} = \sqrt{18} \approx 4,24
> $$
>
> $$
> \sqrt{2^2 + (1 + 3)^2} = \sqrt{20} \approx 4,47
> $$
>
> $$
> \sqrt{1^2 + (2 + 3)^2} = \sqrt{26} \approx 5,10
> $$
>
> O menor é **$\sqrt{18} \approx 4,24$**.
>
> **Qual juntar?** Abrindo os quadrados, as três têm $1 + 4 + 9 = 14$ e mais o dobro do produto dos lados somados. Para ser pequeno, junte os dois lados **menores**: $14 + 2 \cdot 1 \cdot 2 = 18$.
>
> Confira com a reta por dentro, $\sqrt{14} \approx 3,74$: a formiga anda mais, como tem de ser.

**17.** Ache o raio da esfera que toca as quatro faces do tetraedro $(0, 0, 0)$, $(6, 0, 0)$, $(0, 3, 0)$, $(0, 0, 3)$.

> [!resposta] Ver a resolução
>
> Três das faces estão nos planos dos eixos. Uma esfera que encosta nas três tem o centro a $r$ de cada uma: **$(r, r, r)$**.
>
> **A quarta face.** Os cortes nos eixos são 6, 3 e 3:
>
> $$
> \frac{x}{6} + \frac{y}{3} + \frac{z}{3} = 1 \quad \Rightarrow \quad x + 2y + 2z = 6
> $$
>
> **A distância do centro até ela** também é $r$. O centro está do lado da origem, então $6 - 5r$ é positivo:
>
> $$
> \frac{6 - r - 2r - 2r}{3} = r
> $$
>
> $$
> 6 - 5r = 3r \quad \Rightarrow \quad r = \frac{6}{8} = \frac{3}{4}
> $$
>
> O raio é **$\frac{3}{4}$**.
>
> **Confira pelo volume.** O tetraedro se divide em 4 pirâmides com altura $r$, e então $V = \frac{r \cdot \text{área total}}{3}$. O volume é $\frac{6 \cdot 3 \cdot 3}{6} = 9$. As áreas são $9$, $9$, $4,5$ e $13,5$: total 36. E $\frac{3 \cdot 9}{36} = \frac{3}{4}$.

**18.** Ache as pontas do menor segmento que liga o eixo $x$ à reta $(2,\ s,\ 3 + s)$.

> [!resposta] Ver a resolução
>
> Um ponto do eixo $x$ é $(t, 0, 0)$. Um da outra reta é $(2,\ s,\ 3 + s)$. O vetor entre eles:
>
> $$
> (2 - t,\ s,\ 3 + s)
> $$
>
> No menor segmento, ele é **perpendicular às duas retas**.
>
> **Ao eixo $x$**, direção $(1, 0, 0)$:
>
> $$
> 2 - t = 0 \quad \Rightarrow \quad t = 2
> $$
>
> **À outra**, direção $(0, 1, 1)$:
>
> $$
> s + 3 + s = 0 \quad \Rightarrow \quad s = -1,5
> $$
>
> **As pontas:**
>
> $$
> (2, 0, 0) \quad \text{e} \quad (2;\ -1,5;\ 1,5)
> $$
>
> A distância: $\sqrt{1,5^2 + 1,5^2} = \sqrt{4,5} \approx 2,12$.
>
> Confira pela fórmula das reversas. A direção comum é $(1, 0, 0) \times (0, 1, 1) = (0, -1, 1)$. Do ponto $(0, 0, 0)$ a $(2, 0, 3)$, a sombra é $\frac{3}{\sqrt{2}} \approx 2,12$.

**19.** Dá para fazer em um cubo de madeira um buraco por onde passe **outro cubo do mesmo tamanho**?

> [!resposta] Ver a resolução
>
> Para passar um cubo por dentro de outro, o buraco tem de ser um quadrado de lado maior que 1. De frente para uma face não dá: o contorno tem lado exatamente 1. **Mude a direção.**
>
> **Olhe pela diagonal.** Visto na direção de $(1, 1, 1)$, o cubo tem como contorno um hexágono regular. O lado dele é a sombra de uma aresta. A aresta faz com a diagonal um ângulo de cosseno $\frac{1}{\sqrt{3}}$, e a sombra é o seno:
>
> $$
> h = \sqrt{1 - \frac{1}{3}} = \sqrt{\frac{2}{3}} \approx 0,816
> $$
>
> **O maior quadrado dentro do hexágono** de lado $h$ tem lado $(3 - \sqrt{3})h$:
>
> $$
> 1,268 \cdot 0,816 \approx 1,035
> $$
>
> É **maior que 1**. Um cubo de lado 1 passa por ali, e ainda sobra uma casca em volta. **Dá!**
>
> É o cubo do príncipe Rupert, que ganhou uma aposta com isso no século XVII.
>
> O melhor furo possível chega a $1,06$, em uma direção um pouco diferente.

**20.** Por que só existem cinco poliedros regulares?

> [!resposta] Ver a resolução
>
> Olhe **um canto**. Nele se juntam pelo menos 3 faces, senão não fecha. E os ângulos delas têm de somar **menos** de $360°$. Com exatamente $360°$, tudo fica plano, como um piso.
>
> Teste cada polígono regular.
>
> **Triângulo, $60°$:** 3 faces dão $180°$, 4 dão $240°$, 5 dão $300°$. Com 6, $360°$: não. São **três** casos.
>
> **Quadrado, $90°$:** 3 dão $270°$. Com 4, $360°$: não. **Um** caso.
>
> **Pentágono, $108°$:** 3 dão $324°$. Com 4, passa. **Um** caso.
>
> **Hexágono, $120°$:** 3 já dão $360°$. Nenhum. Com mais lados, pior.
>
> $$
> 3 + 1 + 1 = 5
> $$
>
> Não pode haver outros. E os cinco existem: tetraedro, octaedro, icosaedro, cubo e dodecaedro.
>
> Por isso só há cinco formatos de dado justo com faces regulares: 4, 6, 8, 12 e 20 lados.

## Errou algum? Volte aqui

- **4, 10 e 14:** [Ângulos no espaço](/conceitos/angulos-no-espaco)
- **1, 2 e 6:** [Distância de um ponto a um plano](/conceitos/distancia-de-ponto-a-plano)
- **11 e 18:** [Distância entre retas reversas](/conceitos/distancia-entre-retas-reversas)
- **7, 9, 12 e 19:** [Projetar um ponto em uma reta ou plano](/conceitos/projetar-ponto-em-reta-ou-plano)
- **3, 8 e 15:** [Simétrico em relação a um plano](/conceitos/simetrico-em-relacao-a-um-plano)
- **5, 13, 16, 17 e 20:** [Tetraedros e poliedros por coordenadas](/conceitos/poliedros-por-coordenadas)
