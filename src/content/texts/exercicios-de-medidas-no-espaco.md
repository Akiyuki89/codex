> [!analogia] O prumo do pedreiro
>
> Para medir a altura de um quarto, ninguém estica a trena torta: ela vai **reta** até o teto. No espaço é igual. A distância de um ponto a um plano segue a **normal**, que é o prumo daquele plano. Achou a normal, metade do problema acabou.

## Fácil

**1.** Qual é a distância de $(3, 4, 5)$ ao plano $z = 1$?

> [!resposta] Ver a resolução
>
> Só a altura conta: $5 - 1 = 4$.

**2.** Qual é a distância da origem ao plano $2x - y + 2z = 12$?

> [!resposta] Ver a resolução
>
> $\frac{\lvert -12 \rvert}{\sqrt{4 + 1 + 4}} = \frac{12}{3} = 4$

**3.** Ache o simétrico de $(2, 5, -3)$ em relação ao plano $x = 0$.

> [!resposta] Ver a resolução
>
> Só o $x$ troca de sinal: $(-2, 5, -3)$.

**4.** Que ângulo há entre os planos $x = 0$ e $z = 4$?

> [!resposta] Ver a resolução
>
> Normais $(1, 0, 0)$ e $(0, 0, 1)$: **$90°$**, como parede e teto.

**5.** Um poliedro convexo tem 8 faces e 12 arestas. Quantos vértices?

> [!resposta] Ver a resolução
>
> Euler: $V - 12 + 8 = 2$.
>
> **6** vértices, como o octaedro.

## Médio

**6.** Qual é a distância entre $x + 2y + 2z = 3$ e $2x + 4y + 4z = 24$?

> [!resposta] Ver a resolução
>
> Iguale as normais: o segundo é $x + 2y + 2z = 12$.
>
> $\frac{12 - 3}{3} = 3$

**7.** Projete $(3, 1, 4)$ no plano $x + y + z = 2$.

> [!resposta] Ver a resolução
>
> O ponto dá 8: passou 6. A normal $(1, 1, 1)$ tira 3 por passo: ande $-2$.
>
> $(3, 1, 4) - 2(1, 1, 1) = (1, -1, 2)$

**8.** Ache o simétrico desse ponto no mesmo plano.

> [!resposta] Ver a resolução
>
> Ande o dobro: $(3, 1, 4) - 4(1, 1, 1) = (-1, -3, 0)$.

**9.** Qual é a distância de $(1, 2, 3)$ à reta que passa pela origem na direção $(2, 1, 2)$?

> [!resposta] Ver a resolução
>
> $(1, 2, 3) \times (2, 1, 2) = (1, 4, -3)$, de tamanho $\sqrt{26}$.
>
> Divida pelo tamanho da direção: $\frac{\sqrt{26}}{3} \approx 1,70$.

**10.** Que ângulo a reta de direção $(1, 2, 2)$ faz com o plano $2x + y + 2z = 0$?

> [!resposta] Ver a resolução
>
> Com a **normal**: $\cos = \frac{2 + 2 + 4}{9} = \frac{8}{9}$. Com o plano, é o seno.
>
> $\operatorname{sen}\theta = \frac{8}{9}$: $\theta \approx 62,7°$.

## Difícil

**11.** Qual é a distância entre as retas $(t, t, 0)$ e $(3,\ s,\ 3 + s)$?

> [!resposta] Ver a resolução
>
> Perpendicular às duas: $(1, 1, 0) \times (0, 1, 1) = (1, -1, 1)$.
>
> De uma à outra: $(3, 0, 3)$. Projete: $\frac{3 + 3}{\sqrt{3}} = 2\sqrt{3} \approx 3,46$.

**12.** Ache o ponto da reta $(1 + 2t,\ t,\ 2 - 2t)$ mais perto de $(5, 3, 3)$.

> [!resposta] Ver a resolução
>
> Do começo da reta ao ponto: $(4, 3, 1)$.
>
> $t = \frac{8 + 3 - 2}{9} = 1$: ponto $(3, 1, 0)$.
>
> Confira: $(2, 2, 3) \cdot (2, 1, -2) = 0$.

**13.** Ache o volume do tetraedro $(1, 1, 1)$, $(4, 1, 1)$, $(1, 5, 1)$, $(2, 2, 7)$.

> [!resposta] Ver a resolução
>
> Lados saindo do primeiro: $(3, 0, 0)$, $(0, 4, 0)$, $(1, 1, 6)$.
>
> Determinante: 72. Um sexto: **12**.

**14.** Que ângulo há entre duas faces de um tetraedro regular?

> [!resposta] Ver a resolução
>
> Dentro do cubo, as normais são as diagonais $(1, 1, 1)$ e $(1, -1, -1)$, com cosseno $-\frac{1}{3}$.
>
> As faces formam o suplementar: $\cos\theta = \frac{1}{3}$.
>
> $\theta \approx 70,5°$

**15.** Um laser sai de $(1, 2, 6)$, bate em um espelho no chão e chega a $(7, 5, 3)$. Onde ele bate?

> [!resposta] Ver a resolução
>
> Reflita o alvo: $(7, 5, -3)$.
>
> A reta: $(1 + 6t,\ 2 + 3t,\ 6 - 9t)$ toca o chão em $t = \frac{2}{3}$.
>
> $(5, 4, 0)$

## Muito difícil

**16.** Uma formiga anda pelas faces de uma caixa de 1 por 2 por 3, de um canto ao oposto. Qual é o menor caminho?

> [!resposta] Ver a resolução
>
> Abra duas faces vizinhas em uma folha: vira um retângulo. Há três jeitos de juntar os lados:
>
> $\sqrt{(1 + 2)^2 + 9} = \sqrt{18}$, $\ \sqrt{(1 + 3)^2 + 4} = \sqrt{20}$, $\ \sqrt{(2 + 3)^2 + 1} = \sqrt{26}$.
>
> O menor: $\sqrt{18} \approx 4,24$. Junte os dois lados **menores**.

**17.** Ache o raio da esfera que toca as quatro faces do tetraedro $(0, 0, 0)$, $(6, 0, 0)$, $(0, 3, 0)$, $(0, 0, 3)$.

> [!resposta] Ver a resolução
>
> Ela toca os três planos dos eixos: centro $(r, r, r)$.
>
> A face inclinada é $x + 2y + 2z = 6$: distância $\frac{6 - 5r}{3} = r$.
>
> $r = \frac{3}{4}$. Pelo volume: $\frac{3 \cdot 9}{36} = \frac{3}{4}$.

**18.** Ache as pontas do menor segmento que liga o eixo $x$ à reta $(2,\ s,\ 3 + s)$.

> [!resposta] Ver a resolução
>
> Vetor entre as duas: $(2 - t,\ s,\ 3 + s)$.
>
> Perpendicular a $(1, 0, 0)$: $t = 2$. Perpendicular a $(0, 1, 1)$: $s + 3 + s = 0$, então $s = -1,5$.
>
> Pontas $(2, 0, 0)$ e $(2;\ -1,5;\ 1,5)$, a $\sqrt{4,5} \approx 2,12$.

**19.** Dá para fazer em um cubo de madeira um buraco por onde passe **outro cubo do mesmo tamanho**?

> [!resposta] Ver a resolução
>
> Olhe o cubo de lado 1 bem na direção de uma diagonal: o contorno é um hexágono regular de lado $\sqrt{\frac{2}{3}} \approx 0,816$.
>
> O maior quadrado dentro de um hexágono de lado $h$ tem lado $(3 - \sqrt{3})h \approx 1,035$.
>
> É maior que 1: **dá!** É o cubo do príncipe Rupert.

**20.** Por que só existem cinco poliedros regulares?

> [!resposta] Ver a resolução
>
> Em cada canto se juntam pelo menos 3 faces, e os ângulos têm de somar **menos** de $360°$ (com $360°$, fica plano).
>
> Triângulos ($60°$): 3, 4 ou 5. Quadrados ($90°$): 3. Pentágonos ($108°$): 3. Hexágonos ($120°$): três já dão $360°$.
>
> Cinco casos: tetraedro, octaedro, icosaedro, cubo e dodecaedro.

## Errou algum? Volte aqui

- **4, 10 e 14:** [Ângulos no espaço](/conceitos/angulos-no-espaco)
- **1, 2 e 6:** [Distância de um ponto a um plano](/conceitos/distancia-de-ponto-a-plano)
- **11 e 18:** [Distância entre retas reversas](/conceitos/distancia-entre-retas-reversas)
- **7, 9, 12 e 19:** [Projetar um ponto em uma reta ou plano](/conceitos/projetar-ponto-em-reta-ou-plano)
- **3, 8 e 15:** [Simétrico em relação a um plano](/conceitos/simetrico-em-relacao-a-um-plano)
- **5, 13, 16, 17 e 20:** [Tetraedros e poliedros por coordenadas](/conceitos/poliedros-por-coordenadas)
