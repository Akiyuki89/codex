> [!analogia] O cachorro na corda
>
> Um cachorro amarrado em um poste alcança tudo até o comprimento da corda. A **borda** do alcance é a circunferência. Quase todo exercício é uma pergunta só: essa coisa está a **menos**, **igual** ou **mais** que a corda do poste?

```figura
titulo: Compare a distância com o raio
plano: -4.4 4.4 -3.3 3.3
altura: igual
controle: d 0 3 1 0.5
leitura: reta a {d} do centro, raio 2
circulo verde: 0 0 2
curva ambar: d
segmento lilas: 0 0 0 d
```

## Fácil

**1.** Diga o centro e o raio de $(x + 3)^2 + (y - 1)^2 = 49$.

> [!resposta] Ver a resolução
>
> Os sinais trocam: centro $(-3, 1)$. Raio 7.

**2.** Escreva a circunferência de centro $(2, -5)$ e raio 4.

> [!resposta] Ver a resolução
>
> $(x - 2)^2 + (y + 5)^2 = 16$

**3.** $(3, 3)$ está dentro, fora ou em cima de $x^2 + y^2 = 20$?

> [!resposta] Ver a resolução
>
> $9 + 9 = 18 < 20$: **dentro**.

**4.** Uma reta está a 6 do centro de um círculo de raio 5. Quantas vezes corta?

> [!resposta] Ver a resolução
>
> Mais longe que o raio: **nenhuma**.

**5.** Ache a circunferência com diâmetro de $(1, 2)$ a $(7, 10)$.

> [!resposta] Ver a resolução
>
> Centro no meio: $(4, 6)$. Diâmetro $\sqrt{36 + 64} = 10$, raio 5.
>
> $(x - 4)^2 + (y - 6)^2 = 25$

## Médio

**6.** Ache o centro e o raio de $x^2 + y^2 - 6x + 4y - 12 = 0$.

> [!resposta] Ver a resolução
>
> $(x - 3)^2 - 9 + (y + 2)^2 - 4 = 12$
>
> $(x - 3)^2 + (y + 2)^2 = 25$: centro $(3, -2)$, raio 5.

**7.** Onde $y = x + 1$ corta $x^2 + y^2 = 25$?

> [!resposta] Ver a resolução
>
> $x^2 + (x + 1)^2 = 25$: $x^2 + x - 12 = 0$.
>
> $x = 3$ ou $x = -4$: $(3, 4)$ e $(-4, -3)$.

**8.** Ache a tangente a $x^2 + y^2 = 25$ em $(3, 4)$.

> [!resposta] Ver a resolução
>
> $3x + 4y = 25$. Troque um $x$ e um $y$ pelo ponto.

**9.** Duas circunferências têm raios 3 e 5 e centros a 8 de distância. Como estão?

> [!resposta] Ver a resolução
>
> $3 + 5 = 8$: encostam **por fora**, em um ponto só.

**10.** Ache a corda que $y = 3$ corta em $x^2 + y^2 = 25$.

> [!resposta] Ver a resolução
>
> $x = \pm 4$: de $(-4, 3)$ a $(4, 3)$, comprimento **8**.

## Difícil

**11.** Para que valores de $k$ a reta $y = x + k$ é tangente a $x^2 + y^2 = 8$?

> [!resposta] Ver a resolução
>
> Distância do centro à reta: $\frac{\lvert k \rvert}{\sqrt{2}} = \sqrt{8}$.
>
> $\lvert k \rvert = 4$: $k = 4$ ou $k = -4$.

**12.** Ache a circunferência por $(0, 0)$, $(6, 0)$ e $(0, 8)$.

> [!resposta] Ver a resolução
>
> O ângulo na origem é reto: a hipotenusa é o diâmetro.
>
> Centro $(3, 4)$, raio 5: $(x - 3)^2 + (y - 4)^2 = 25$

**13.** De $(10, 0)$ saem duas tangentes a $x^2 + y^2 = 36$. Quanto medem, e que ângulo formam?

> [!resposta] Ver a resolução
>
> $\sqrt{100 - 36} = 8$ cada.
>
> Metade do ângulo tem seno $\frac{6}{10}$: $36,9°$. Entre elas: $73,7°$.

**14.** Ache a reta que passa pelos dois cortes de $x^2 + y^2 = 16$ e $(x - 5)^2 + y^2 = 9$.

> [!resposta] Ver a resolução
>
> Subtraia uma da outra: os quadrados somem.
>
> $x^2 - (x - 5)^2 = 7$: $10x - 25 = 7$, então $x = 3,2$.
>
> É o eixo radical. Nele, $y = \pm 2,4$.

**15.** Uma moeda de raio 1 rola por fora de outra igual, até voltar ao começo. Quantas voltas ela dá em torno de si mesma?

> [!resposta] Ver a resolução
>
> O centro dela anda em um círculo de raio 2: caminho $4\pi$.
>
> Cada volta sobre si cobre $2\pi$. São **duas** voltas, e não uma.
>
> Teste com duas moedas: é difícil de acreditar.

## Muito difícil

**16.** Ache as circunferências que passam por $(2, 1)$ e são tangentes aos dois eixos.

> [!resposta] Ver a resolução
>
> Tangente aos dois eixos no 1º quadrante: centro $(r, r)$, raio $r$.
>
> $(2 - r)^2 + (1 - r)^2 = r^2$, então $r^2 - 6r + 5 = 0$.
>
> $r = 1$ ou $r = 5$: **duas** circunferências.

**17.** Três moedas de raio 1 estão encostadas umas nas outras. Que raio tem a moedinha que cabe no buraco do meio?

> [!resposta] Ver a resolução
>
> Os centros formam um triângulo equilátero de lado 2. O meio dele está a $\frac{2}{\sqrt{3}}$ de cada centro.
>
> Essa distância é $1 + r$.
>
> $r = \frac{2}{\sqrt{3}} - 1 \approx 0,155$

**18.** Mostre que quem olha um diâmetro a partir de um ponto do círculo vê sempre um ângulo reto.

> [!resposta] Ver a resolução
>
> Círculo $x^2 + y^2 = r^2$, diâmetro de $(-r, 0)$ a $(r, 0)$ e ponto $(x, y)$.
>
> Vetores até as pontas: $(-r - x, -y) \cdot (r - x, -y) = x^2 - r^2 + y^2$.
>
> No círculo, isso é **zero**: perpendiculares.

**19.** Uma correia passa por duas polias de raios 1 e 3, com centros a 4 de distância, sem cruzar. Quanto mede a correia?

> [!resposta] Ver a resolução
>
> Trechos retos: $\sqrt{4^2 - (3 - 1)^2} = \sqrt{12}$ cada.
>
> A inclinação do trecho reto: $\operatorname{sen}\alpha = \frac{2}{4}$, então $\alpha = 30°$.
>
> A maior é abraçada em $180° + 60° = 240°$, e a menor, em $120°$.
>
> $2\sqrt{12} + 3 \cdot \frac{4\pi}{3} + 1 \cdot \frac{2\pi}{3} \approx 6,93 + 12,57 + 2,09 = 21,6$

**20.** Que figura formam os meios de todas as cordas de $x^2 + y^2 = 25$ que passam por $(3, 0)$?

> [!resposta] Ver a resolução
>
> O meio $M$ de uma corda faz ângulo reto com o centro: $\vec{OM} \perp \vec{PM}$, com $P = (3, 0)$.
>
> $(x, y) \cdot (x - 3, y) = 0$, então $x^2 - 3x + y^2 = 0$.
>
> Círculo de diâmetro $OP$: centro $(1,5;\ 0)$ e raio $1,5$.

## Errou algum? Volte aqui

- **1, 2, 5 e 18:** [Equação reduzida da circunferência](/conceitos/equacao-reduzida-da-circunferencia)
- **6:** [Equação geral da circunferência](/conceitos/equacao-geral-da-circunferencia)
- **3:** [Ponto e circunferência](/conceitos/ponto-e-circunferencia)
- **4, 7, 10 e 20:** [Reta e circunferência](/conceitos/reta-e-circunferencia)
- **8, 11, 13 e 16:** [Reta tangente à circunferência](/conceitos/reta-tangente-a-circunferencia)
- **9, 17 e 19:** [Duas circunferências](/conceitos/duas-circunferencias)
- **14:** [Potência de um ponto e eixo radical](/conceitos/potencia-de-um-ponto)
- **12:** [Circunferência por três pontos](/conceitos/circunferencia-por-tres-pontos)
- **15:** [Equações paramétricas da circunferência](/conceitos/equacoes-parametricas-da-circunferencia)
