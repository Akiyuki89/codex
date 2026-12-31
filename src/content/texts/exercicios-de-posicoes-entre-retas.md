> [!analogia] As ruas da cidade
>
> Duas ruas de um bairro ou se cruzam, ou correm lado a lado. Se cruzam, você quer a **esquina** e o ângulo. Se são paralelas, quer a **largura do quarteirão**. E, da sua casa até a avenida, o caminho mais curto sai sempre em ângulo reto.

```figura
titulo: O caminho mais curto sai em pé
plano: -0.6 6.6 -0.6 5.2
altura: 250
controle: t 0 6 1 0.5
leitura: andando até ({t}, {t/2+1}): {raiz((t-2)^2+(t/2-3.5)^2)}
curva verde: x/2+1
segmento lilas: 2 4.5 t t/2+1
ponto ambar: 2 4.5
ponto verde: t t/2+1
```

## Fácil

**1.** $y = 3x + 1$ e $6x - 2y = 9$ são paralelas?

> [!resposta] Ver a resolução
>
> A segunda é $y = 3x - 4,5$. Mesma inclinação e altura diferente: **sim**.

**2.** Que inclinação é perpendicular a $\frac{2}{5}$?

> [!resposta] Ver a resolução
>
> Inverta e troque o sinal: $-\frac{5}{2}$.

**3.** Onde $y = x + 1$ e $y = -2x + 10$ se cruzam?

> [!resposta] Ver a resolução
>
> $x + 1 = -2x + 10$: $x = 3$ e $y = 4$. Ponto $(3, 4)$.

**4.** Qual é a distância de $(4, 7)$ à reta $y = 2$?

> [!resposta] Ver a resolução
>
> Reta deitada: só a altura conta. $7 - 2 = 5$

**5.** Ache a paralela a $y = 4x$ por $(1, 9)$.

> [!resposta] Ver a resolução
>
> $y = 4x + n$, com $9 = 4 + n$: $y = 4x + 5$.

## Médio

**6.** Qual é a distância de $(2, 1)$ à reta $3x - 4y + 8 = 0$?

> [!resposta] Ver a resolução
>
> $\frac{\lvert 6 - 4 + 8 \rvert}{\sqrt{9 + 16}} = \frac{10}{5} = 2$

**7.** Ache a mediatriz entre $(1, 1)$ e $(5, 3)$.

> [!resposta] Ver a resolução
>
> Meio: $(3, 2)$. Inclinação do segmento: $\frac{1}{2}$. Da mediatriz: $-2$.
>
> $y - 2 = -2(x - 3)$, ou $y = -2x + 8$.

**8.** Qual é a distância entre $x + y = 2$ e $x + y = 8$?

> [!resposta] Ver a resolução
>
> $\frac{\lvert 8 - 2 \rvert}{\sqrt{2}} = 3\sqrt{2} \approx 4,24$. Não são 6: as retas estão inclinadas.

**9.** Que ângulo formam $y = 3x$ e $y = \frac{x}{2}$?

> [!resposta] Ver a resolução
>
> $\tg\theta = \left\lvert \frac{3 - 0,5}{1 + 1,5} \right\rvert = 1$
>
> $\theta = 45°$

**10.** Ache o pé da perpendicular de $(5, 0)$ até $y = 2x$.

> [!resposta] Ver a resolução
>
> Perpendicular por $(5, 0)$: $y = -\frac{1}{2}(x - 5)$.
>
> $2x = -\frac{x}{2} + \frac{5}{2}$: $x = 1$ e $y = 2$.
>
> Pé: $(1, 2)$.

## Difícil

**11.** Ache o simétrico de $(5, 0)$ em relação à reta $y = 2x$.

> [!resposta] Ver a resolução
>
> O pé é $(1, 2)$, do exercício 10. Ele é o **meio** entre o ponto e o reflexo.
>
> $(2 \cdot 1 - 5,\ 2 \cdot 2 - 0) = (-3, 4)$

**12.** Ache o ortocentro do triângulo $(0, 0)$, $(6, 0)$, $(2, 4)$.

> [!resposta] Ver a resolução
>
> Altura que sai de $(2, 4)$: $x = 2$.
>
> Lado de $(6, 0)$ a $(2, 4)$ tem inclinação $-1$. A altura que sai da origem: $y = x$.
>
> Cruzam em $(2, 2)$.

**13.** Um feixe de luz sai de $(0, 4)$, bate no espelho do eixo $x$ e chega a $(9, 2)$. Onde ele bate?

> [!resposta] Ver a resolução
>
> Reflita a chegada: $(9, -2)$. Reta de $(0, 4)$ até lá: inclinação $-\frac{6}{9} = -\frac{2}{3}$.
>
> Zera em $x = 6$: bate em $(6, 0)$.
>
> Ângulos iguais dos dois lados: $\frac{4}{6} = \frac{2}{3}$.

**14.** Ache as bissetrizes entre $3x - 4y = 0$ e o eixo $x$.

> [!resposta] Ver a resolução
>
> Pontos à mesma distância das duas: $\frac{\lvert 3x - 4y \rvert}{5} = \lvert y \rvert$.
>
> $3x - 4y = 5y$: $y = \frac{x}{3}$.
>
> $3x - 4y = -5y$: $y = -3x$.
>
> São perpendiculares entre si, como sempre.

**15.** Três torres de celular estão em $(0, 0)$, $(8, 0)$ e $(0, 6)$. Onde fica o ponto à mesma distância das três, e qual é ela?

> [!resposta] Ver a resolução
>
> Mediatrizes: $x = 4$ e $y = 3$. Ponto $(4, 3)$, a 5 de cada uma.
>
> O triângulo é retângulo: o ponto cai no meio da hipotenusa.

## Muito difícil

**16.** No triângulo $(0, 0)$, $(6, 0)$, $(2, 4)$, ache o baricentro, o ortocentro e o circuncentro. Mostre que estão na mesma reta.

> [!resposta] Ver a resolução
>
> Baricentro: $\left(\frac{8}{3}, \frac{4}{3}\right)$. Ortocentro: $(2, 2)$.
>
> Circuncentro: $x = 3$, e $9 + y^2 = 1 + (y - 4)^2$ dá $y = 1$: $(3, 1)$.
>
> De $(2, 2)$ a $(3, 1)$: inclinação $-1$, e o baricentro cumpre $x + y = 4$. É a **reta de Euler**, e ele divide o trecho em 2 para 1.

**17.** Uma bola de sinuca sai de $(1, 1)$, bate no lado $y = 0$, depois no lado $x = 6$ e chega a $(4, 3)$. Onde ela bate em cada lado?

> [!resposta] Ver a resolução
>
> Desdobre a mesa: reflita o alvo em $x = 6$, que dá $(8, 3)$, e depois em $y = 0$: $(8, -3)$.
>
> Reta de $(1, 1)$ a $(8, -3)$: inclinação $-\frac{4}{7}$.
>
> Em $y = 0$: $x = 1 + \frac{7}{4} = 2,75$.
>
> Em $x = 6$: $y = 1 - \frac{20}{7} = -\frac{13}{7}$, que na mesa real é $\frac{13}{7} \approx 1,86$.

**18.** Ache o centro e o raio do círculo que cabe **dentro** do triângulo $(0, 0)$, $(8, 0)$, $(0, 6)$, tocando os três lados.

> [!resposta] Ver a resolução
>
> O centro está à mesma distância dos eixos: $(r, r)$.
>
> Distância até $3x + 4y = 24$: $\frac{24 - 7r}{5} = r$.
>
> $r = 2$, com centro $(2, 2)$. Confira pela área: $24 = \frac{(6 + 8 + 10) \cdot 2}{2}$.

**19.** Ache a soma das distâncias de um ponto qualquer dentro de um triângulo equilátero até os três lados.

> [!resposta] Ver a resolução
>
> Ligue o ponto aos vértices: o triângulo se parte em três, com alturas $d_1$, $d_2$ e $d_3$ e a mesma base $L$.
>
> $\frac{L(d_1 + d_2 + d_3)}{2} = \frac{Lh}{2}$.
>
> A soma é sempre a **altura** do triângulo, esteja o ponto onde estiver. É o teorema de Viviani.

**20.** Um rio tem margens $y = 0$ e $y = 2$. Uma vila está em $(0, -3)$ e outra em $(10, 4)$. A ponte tem de ser perpendicular ao rio. Onde construí-la para o caminho ser o menor?

> [!resposta] Ver a resolução
>
> A ponte sempre custa 2. Esqueça-a: desça a segunda vila em 2, para $(10, 2)$.
>
> Reta de $(0, -3)$ a $(10, 2)$: inclinação $\frac{1}{2}$. Corta $y = 0$ em $x = 6$.
>
> Ponte em $x = 6$. Caminho: $\sqrt{125} + 2 \approx 13,2$.

## Errou algum? Volte aqui

- **1 e 5:** [Retas paralelas](/conceitos/retas-paralelas)
- **2 e 10:** [Retas perpendiculares](/conceitos/retas-perpendiculares)
- **3:** [Interseção de duas retas](/conceitos/intersecao-de-duas-retas)
- **4, 6 e 19:** [Distância de um ponto a uma reta](/conceitos/distancia-de-ponto-a-reta)
- **7 e 14:** [Mediatriz e bissetriz](/conceitos/mediatriz-e-bissetriz)
- **8:** [Distância entre retas paralelas](/conceitos/distancia-entre-retas-paralelas)
- **9:** [Ângulo entre duas retas](/conceitos/angulo-entre-duas-retas)
- **11, 13, 17 e 20:** [Simétrico de um ponto em relação a uma reta](/conceitos/simetrico-em-relacao-a-uma-reta)
- **12, 15, 16 e 18:** [Pontos notáveis do triângulo](/conceitos/pontos-notaveis-do-triangulo)
