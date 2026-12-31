> [!analogia] O piso da cozinha
>
> Azulejos quadrados cobrem o chão sem buraco. Pentágonos, não. O segredo está no **canto**: as peças que se encontram ali precisam fechar uma volta, $360°$, sem sobra nem falta. Olhe um canto só, e você sabe se o piso existe.

```figura
titulo: Os pesos dizem onde está o ponto
plano: -0.6 4.6 -0.5 3.8
altura: 260
eixos: nenhum
controle: a 0 1 0.3 0.1
controle: b 0 1 0.3 0.1
leitura: pesos {a}, {b} e {1-a-b}
poligono verde: 0 0 4 0 2 3.4
ponto ambar: 4*b+2*(1-a-b) 3.4*(1-a-b)
```

## Fácil

**1.** Quantos eixos de simetria tem um retângulo que não é quadrado?

> [!resposta] Ver a resolução
>
> **Dois**: um deitado e um em pé. As diagonais não servem.

**2.** Quantas simetrias tem o hexágono regular?

> [!resposta] Ver a resolução
>
> 6 giros e 6 espelhos: **12**.

**3.** Por que o pentágono regular não ladrilha o chão?

> [!resposta] Ver a resolução
>
> O ângulo dele é $108°$. $3 \cdot 108 = 324$ e $4 \cdot 108 = 432$: nunca dá $360°$.

**4.** Multiplicar por $i$ faz o que com um ponto do plano?

> [!resposta] Ver a resolução
>
> Gira $90°$ no anti-horário.

**5.** Pesos $\left(\frac{1}{3}, \frac{1}{3}, \frac{1}{3}\right)$: que ponto do triângulo é?

> [!resposta] Ver a resolução
>
> O **baricentro**.

## Médio

**6.** Triângulos e quadrados regulares fecham um canto. Quantos de cada?

> [!resposta] Ver a resolução
>
> $60t + 90q = 360$: $t = 3$ e $q = 2$.
>
> $180 + 180 = 360°$

**7.** No triângulo $(0, 0)$, $(6, 0)$, $(0, 6)$, que ponto tem pesos $\left(\frac{1}{2}, \frac{1}{3}, \frac{1}{6}\right)$?

> [!resposta] Ver a resolução
>
> $\frac{1}{3}(6, 0) + \frac{1}{6}(0, 6) = (2, 1)$

**8.** Ache os pesos de $(3, 1)$ no triângulo $(0, 0)$, $(4, 0)$, $(0, 4)$. Está dentro?

> [!resposta] Ver a resolução
>
> $4\beta = 3$ e $4\gamma = 1$: $\beta = 0,75$ e $\gamma = 0,25$. $\alpha = 0$.
>
> Está em cima do **lado** oposto ao primeiro vértice.

**9.** Gire o ponto $3 + 2i$ de $90°$ em torno de $1 + i$, com complexos.

> [!resposta] Ver a resolução
>
> $(3 + 2i) - (1 + i) = 2 + i$. Vezes $i$: $-1 + 2i$.
>
> Volte: $(1 + i) + (-1 + 2i) = 3i$. Ponto $(0, 3)$.

**10.** Os cantos de um triângulo têm cor vermelha 100, 40 e 10. Que valor tem o ponto de pesos $(0,2;\ 0,5;\ 0,3)$?

> [!resposta] Ver a resolução
>
> $20 + 20 + 3 = 43$. É assim que a placa de vídeo pinta degradês.

## Difícil

**11.** Que polígonos regulares ladrilham sozinhos? Prove que são só esses.

> [!resposta] Ver a resolução
>
> $k$ peças em um canto: $k \cdot \frac{180(n - 2)}{n} = 360$, ou $(n - 2)(k - 2) = 4$.
>
> $4 = 1 \cdot 4 = 2 \cdot 2 = 4 \cdot 1$: $n = 3$, $4$ ou $6$.
>
> Só triângulo, quadrado e hexágono.

**12.** Mostre que as raízes de $z^3 = 1$ formam um triângulo equilátero.

> [!resposta] Ver a resolução
>
> Multiplicar por $\omega = \cos 120° + i\operatorname{sen} 120°$ gira $120°$.
>
> $1 \to \omega \to \omega^2 \to 1$: três pontos iguais entre si por giros de $120°$. É equilátero.

**13.** Uma figura tem giro de $72°$ como menor giro e nenhum espelho. Quantas simetrias tem?

> [!resposta] Ver a resolução
>
> $\frac{360}{72} = 5$ giros, contando o de $0°$. Sem espelhos: **5**.
>
> É um cata-vento de 5 pás.

**14.** Por que um papel de parede nunca tem simetria de giro de $72°$?

> [!resposta] Ver a resolução
>
> Um giro que repete o padrão leva a grade nela mesma.
>
> Isso só é possível com 2, 3, 4 ou 6 giros por volta. Com 5, sobrariam pontos cada vez mais juntos, e a grade tem uma distância mínima.

**15.** No triângulo de pesos $(\alpha, \beta, \gamma)$, que reta é $\alpha = \beta$?

> [!resposta] Ver a resolução
>
> Pontos com o mesmo peso nos dois primeiros vértices.
>
> Passa pelo terceiro vértice ($\alpha = \beta = 0$) e pelo meio do lado oposto ($\alpha = \beta = \frac{1}{2}$): é a **mediana**.
>
> As três medianas se cruzam onde os três pesos são iguais.

## Muito difícil

**16.** Com complexos, mostre que os centros de quadrados montados para fora sobre os lados de um quadrilátero qualquer formam dois segmentos iguais e perpendiculares.

> [!resposta] Ver a resolução
>
> Cantos $a, b, c, d$. O centro do quadrado sobre $ab$ é $p = \frac{a + b}{2} + \frac{i(a - b)}{2}$ (ou com $-i$, conforme o sentido). O mesmo para $q$, $r$, $s$.
>
> $r - p = \frac{(c + d - a - b) + i(c - d - a + b)}{2}$ e $s - q = \frac{(d + a - b - c) + i(d - a - b + c)}{2}$.
>
> Multiplique a primeira por $i$: dá a segunda. Mesmo tamanho, giro de $90°$. É o teorema de Van Aubel.

**17.** Em um triângulo, os pesos $(a, b, c)$, iguais aos tamanhos dos lados opostos, dão que ponto? Teste em $(0, 0)$, $(4, 0)$, $(0, 3)$.

> [!resposta] Ver a resolução
>
> Lados opostos: 5, 3 e 4 (soma 12).
>
> $\frac{5(0, 0) + 3(4, 0) + 4(0, 3)}{12} = (1, 1)$.
>
> Está a 1 dos dois eixos e a $\frac{\lvert 3 + 4 - 12 \rvert}{5} = 1$ da hipotenusa: é o centro do círculo **inscrito**.

**18.** Quantas simetrias tem um cubo, contando só os giros?

> [!resposta] Ver a resolução
>
> Escolha que face fica embaixo: 6 jeitos.
>
> Com ela embaixo, gire de $0°$, $90°$, $180°$ ou $270°$: 4 jeitos.
>
> $6 \cdot 4 = 24$. Contando os espelhos, 48.

**19.** Um dominó cobre 2 casas. Tire dois cantos **opostos** de um tabuleiro 8 por 8. Dá para cobrir as 62 casas com 31 dominós?

> [!resposta] Ver a resolução
>
> Pinte como xadrez: cada dominó cobre 1 clara e 1 escura.
>
> Os cantos opostos têm a **mesma** cor: sobram 32 de uma e 30 da outra.
>
> 31 dominós cobririam 31 e 31. **Impossível.** Uma pintura resolveu o que milhões de tentativas não resolveriam.

**20.** Some $\cos 0° + \cos 72° + \cos 144° + \cos 216° + \cos 288°$ com complexos e tire daí o valor de $\cos 72°$.

> [!resposta] Ver a resolução
>
> São as partes reais das raízes de $z^5 = 1$, que somam **zero** (o pentágono é equilibrado).
>
> $1 + 2\cos 72° + 2\cos 144° = 0$. Com $c = \cos 72°$, $\cos 144° = 2c^2 - 1$.
>
> $4c^2 + 2c - 1 = 0$: $c = \frac{\sqrt{5} - 1}{4} \approx 0,309$. A razão áurea mora no pentágono.

## Errou algum? Volte aqui

- **1, 2, 13 e 18:** [Simetrias de uma figura](/conceitos/simetrias-de-uma-figura)
- **3, 6, 11, 14 e 19:** [Mosaicos e papéis de parede](/conceitos/mosaicos)
- **4, 9, 12, 16 e 20:** [Geometria com números complexos](/conceitos/geometria-com-numeros-complexos)
- **5, 7, 8, 10, 15 e 17:** [Coordenadas baricêntricas](/conceitos/coordenadas-baricentricas)
