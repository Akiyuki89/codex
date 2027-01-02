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

## Um exercício feito do começo ao fim

Coordenadas baricêntricas dizem quanto de cada canto há em um ponto. Dá para achá-las por um sistema ou medindo áreas. Os dois jeitos têm de concordar.

Ache os pesos de $P = (1, 2)$ no triângulo $A = (0, 0)$, $B = (5, 0)$, $C = (1, 4)$.

```conta
Pelo sistema
\alpha A + \beta B + \gamma C = P | o ponto é uma mistura dos cantos, com pesos que somam 1
4\gamma = 2 \;\Rightarrow\; \gamma = 0,5 | olhe o $y$: só $C$ tem altura
5\beta + 1 \cdot \gamma = 1 | agora o $x$: $B$ dá 5, e $C$ dá 1
5\beta = 0,5 \;\Rightarrow\; \beta = 0,1 | tire o $0,5$ do $C$
\alpha = 1 - 0,1 - 0,5 = 0,4 | o que falta para somar 1
```

```conta
Pelas áreas
\text{total: } \frac{5 \cdot 4}{2} = 10 | base 5 e altura 4
PAB: \; \frac{5 \cdot 2}{2} = 5 \;\to\; \gamma = \frac{5}{10} | o triângulo que **não** tem $C$ dá o peso de $C$
PAC: \; \frac{\lvert 1 \cdot 4 - 2 \cdot 1 \rvert}{2} = 1 \;\to\; \beta = \frac{1}{10} | o que não tem $B$ dá o peso de $B$
PBC: \; 10 - 5 - 1 = 4 \;\to\; \alpha = \frac{4}{10} | e o que sobra dá o peso de $A$
```

Todos os pesos são positivos: $P$ está dentro. Ele está mais perto de $C$, que tem o maior peso.

## Fácil

**1.** Quantos eixos de simetria tem um retângulo que não é quadrado?

> [!resposta] Ver a resolução
>
> Um eixo de simetria é uma dobra em que as duas metades batem.
>
> **Deitada, pelo meio:** bate. **Em pé, pelo meio:** bate. São **dois**.
>
> **E as diagonais?** Dobre uma folha A4 pela diagonal: os cantos não se encontram, porque os lados têm tamanhos diferentes. Não servem.
>
> No quadrado, os lados são iguais, as diagonais também servem, e são 4.

**2.** Quantas simetrias tem o hexágono regular?

> [!resposta] Ver a resolução
>
> Conte os movimentos que devolvem o hexágono ao mesmo lugar.
>
> **Giros:** de $0°$, $60°$, $120°$, $180°$, $240°$ e $300°$. São 6.
>
> **Espelhos:** 3 que passam por cantos opostos e 3 que passam pelos meios de lados opostos. São 6.
>
> $$
> 6 + 6 = 12
> $$
>
> São **12**. Todo polígono regular de $n$ lados tem $2n$.

**3.** Por que o pentágono regular não ladrilha o chão?

> [!resposta] Ver a resolução
>
> Em um canto do piso, os ângulos das peças têm de somar $360°$.
>
> **O ângulo do pentágono:**
>
> $$
> \frac{180° \cdot (5 - 2)}{5} = \frac{540°}{5} = 108°
> $$
>
> **Quantos cabem em um canto?**
>
> Três: $3 \cdot 108° = 324°$. Falta $36°$, e sobra um buraco.
>
> Quatro: $4 \cdot 108° = 432°$. Passa, e eles se sobrepõem.
>
> Não há número que dê exatamente $360°$. Ele **não ladrilha**.

**4.** Multiplicar por $i$ faz o que com um ponto do plano?

> [!resposta] Ver a resolução
>
> Siga um ponto qualquer, $a + bi$, lembrando que $i^2 = -1$:
>
> $$
> i(a + bi) = ai + bi^2 = -b + ai
> $$
>
> Em coordenadas, $(a, b)$ foi para $(-b, a)$. É a regra do giro de **$90°$** no anti-horário.
>
> Confira: $1$ vira $i$, que vira $-1$, que vira $-i$, que volta a 1. Quatro vezes, uma volta completa.

**5.** Pesos $\left(\frac{1}{3}, \frac{1}{3}, \frac{1}{3}\right)$: que ponto do triângulo é?

> [!resposta] Ver a resolução
>
> Cada canto entra com o mesmo peso, um terço:
>
> $$
> \frac{1}{3}A + \frac{1}{3}B + \frac{1}{3}C = \frac{A + B + C}{3}
> $$
>
> É a média dos três: o **baricentro**, o ponto de equilíbrio do triângulo.

## Médio

**6.** Triângulos e quadrados regulares fecham um canto. Quantos de cada?

> [!resposta] Ver a resolução
>
> Os ângulos: o do triângulo regular é $60°$, e o do quadrado, $90°$. Em um canto, com $t$ triângulos e $q$ quadrados:
>
> $$
> 60t + 90q = 360
> $$
>
> Divida por 30:
>
> $$
> 2t + 3q = 12
> $$
>
> Teste os valores de $q$. Com $q = 1$, $2t = 9$: não dá inteiro. Com $q = 2$, $2t = 6$ e $t = 3$. Com $q = 3$, $2t = 3$: não.
>
> São **3 triângulos e 2 quadrados**.
>
> Confira: $3 \cdot 60 + 2 \cdot 90 = 180 + 180 = 360°$.

**7.** No triângulo $(0, 0)$, $(6, 0)$, $(0, 6)$, que ponto tem pesos $\left(\frac{1}{2}, \frac{1}{3}, \frac{1}{6}\right)$?

> [!resposta] Ver a resolução
>
> Multiplique cada canto pelo seu peso e some:
>
> $$
> \frac{1}{2}(0, 0) + \frac{1}{3}(6, 0) + \frac{1}{6}(0, 6)
> $$
>
> $$
> = (0, 0) + (2, 0) + (0, 1) = (2, 1)
> $$
>
> É o ponto **$(2, 1)$**.
>
> Confira os pesos: $\frac{1}{2} + \frac{1}{3} + \frac{1}{6} = \frac{3 + 2 + 1}{6} = 1$.

**8.** Ache os pesos de $(3, 1)$ no triângulo $(0, 0)$, $(4, 0)$, $(0, 4)$. Está dentro?

> [!resposta] Ver a resolução
>
> Chame os pesos de $\alpha$, $\beta$ e $\gamma$, na ordem dos cantos. O primeiro é a origem, e não ajuda em nenhuma coordenada:
>
> $$
> \beta(4, 0) + \gamma(0, 4) = (3, 1)
> $$
>
> Cada coordenada dá uma conta:
>
> $$
> 4\beta = 3 \;\Rightarrow\; \beta = 0,75 \qquad 4\gamma = 1 \;\Rightarrow\; \gamma = 0,25
> $$
>
> O primeiro é o que falta para 1:
>
> $$
> \alpha = 1 - 0,75 - 0,25 = 0
> $$
>
> Os pesos são **$(0;\ 0,75;\ 0,25)$**.
>
> Peso zero no primeiro canto quer dizer que o ponto está em cima do **lado** oposto a ele. Não está no interior, e sim na borda.
>
> Confira: o lado é $x + y = 4$, e $3 + 1 = 4$.

**9.** Gire o ponto $3 + 2i$ de $90°$ em torno de $1 + i$, com complexos.

> [!resposta] Ver a resolução
>
> Multiplicar por $i$ gira em torno da origem. Como o centro é outro, leve, gire e traga.
>
> **Leve:**
>
> $$
> (3 + 2i) - (1 + i) = 2 + i
> $$
>
> **Gire**, com $i^2 = -1$:
>
> $$
> i(2 + i) = 2i + i^2 = -1 + 2i
> $$
>
> **Traga:**
>
> $$
> (-1 + 2i) + (1 + i) = 3i
> $$
>
> O ponto é **$(0, 3)$**.
>
> Confira a distância ao centro $(1, 1)$. Antes: $(2, 1)$, com $\sqrt{5}$. Depois: $(-1, 2)$, também $\sqrt{5}$.

**10.** Os cantos de um triângulo têm cor vermelha 100, 40 e 10. Que valor tem o ponto de pesos $(0,2;\ 0,5;\ 0,3)$?

> [!resposta] Ver a resolução
>
> A cor do ponto é a média dos cantos, com os pesos:
>
> $$
> 0,2 \cdot 100 + 0,5 \cdot 40 + 0,3 \cdot 10
> $$
>
> $$
> = 20 + 20 + 3 = 43
> $$
>
> O vermelho vale **43**.
>
> Confira: os pesos somam 1, e o resultado está entre o menor valor, 10, e o maior, 100. Está perto de 40, que tem o maior peso.
>
> É assim que a placa de vídeo pinta degradês.

## Difícil

**11.** Que polígonos regulares ladrilham sozinhos? Prove que são só esses.

> [!resposta] Ver a resolução
>
> Em um canto do piso se encontram $k$ peças iguais, de $n$ lados. O ângulo de cada uma é $\frac{180(n - 2)}{n}$. Juntas, fecham a volta:
>
> $$
> k \cdot \frac{180(n - 2)}{n} = 360
> $$
>
> Divida por 180 e multiplique por $n$:
>
> $$
> k(n - 2) = 2n
> $$
>
> Abra, passe tudo e some 4 dos dois lados, para fatorar:
>
> $$
> kn - 2k - 2n + 4 = 4
> $$
>
> $$
> (n - 2)(k - 2) = 4
> $$
>
> São dois inteiros positivos com produto 4. Só há três maneiras:
>
> $1 \cdot 4$: $n = 3$ e $k = 6$. **Triângulos**, 6 por canto.
>
> $2 \cdot 2$: $n = 4$ e $k = 4$. **Quadrados**, 4 por canto.
>
> $4 \cdot 1$: $n = 6$ e $k = 3$. **Hexágonos**, 3 por canto.
>
> Não há outra. Está provado.
>
> Confira o hexágono: $3 \cdot 120° = 360°$.

**12.** Mostre que as raízes de $z^3 = 1$ formam um triângulo equilátero.

> [!resposta] Ver a resolução
>
> Chame $\omega = \cos 120° + i\sen 120°$. Multiplicar por ele **gira $120°$**, sem mudar o tamanho.
>
> **É uma raiz?** Três giros de $120°$ dão uma volta completa: $\omega^3 = 1$. Sim. E $\omega^2$ também, porque $(\omega^2)^3 = (\omega^3)^2 = 1$.
>
> As três raízes são $1$, $\omega$ e $\omega^2$.
>
> **O triângulo.** Um giro de $120°$ leva cada uma na seguinte:
>
> $$
> 1 \to \omega \to \omega^2 \to 1
> $$
>
> Então ele leva cada lado no seguinte. Giro não muda comprimento: os três lados são iguais. É **equilátero**.
>
> Confira com coordenadas: $(1, 0)$ e $\left(-\frac{1}{2}, \frac{\sqrt{3}}{2}\right)$ estão a $\sqrt{\frac{9}{4} + \frac{3}{4}} = \sqrt{3}$. As outras duas, na vertical, também a $\sqrt{3}$.

**13.** Uma figura tem giro de $72°$ como menor giro e nenhum espelho. Quantas simetrias tem?

> [!resposta] Ver a resolução
>
> Os giros são os múltiplos do menor:
>
> $$
> 0°,\ 72°,\ 144°,\ 216°,\ 288°
> $$
>
> O próximo seria $360°$, que é o mesmo que $0°$. São:
>
> $$
> \frac{360}{72} = 5
> $$
>
> Não há espelhos, então acaba aí: **5** simetrias, contando a de não mexer.
>
> É um cata-vento de 5 pás: girando ele se repete, mas no espelho as pás apontam para o outro lado.
>
> Com espelhos, como na estrela de 5 pontas, seriam 10.

**14.** Por que um papel de parede nunca tem simetria de giro de $72°$?

> [!resposta] Ver a resolução
>
> Um papel de parede se repete em duas direções. Os pontos em que ele se repete formam uma **grade**, e nela há uma distância mínima $d$ entre dois pontos.
>
> **Suponha** um giro de $72°$ que devolva o padrão. Tome dois pontos da grade, $A$ e $B$, à distância mínima $d$.
>
> Gire $B$ em torno de $A$ por $72°$: sai $B'$. Gire $A$ em torno de $B$ por $-72°$: sai $A'$. Os dois têm de estar na grade.
>
> **A distância entre eles:**
>
> $$
> A'B' = d - 2d\cos 72° \approx d - 0,618d = 0,382d
> $$
>
> É **menor** que a mínima. Contradição: esse giro não existe.
>
> Com $60°$, a conta dá $d - 2d \cdot 0,5 = 0$: os dois pontos coincidem, e não há problema. Só passam 2, 3, 4 e 6 giros por volta.

**15.** No triângulo de pesos $(\alpha, \beta, \gamma)$, que reta é $\alpha = \beta$?

> [!resposta] Ver a resolução
>
> Procure dois pontos conhecidos em que os dois primeiros pesos são iguais.
>
> **$\alpha = \beta = 0$:** então $\gamma = 1$. É o próprio **terceiro canto**.
>
> **$\alpha = \beta = \frac{1}{2}$:** então $\gamma = 0$. É a média dos dois primeiros: o **meio do lado** entre eles.
>
> A condição $\alpha = \beta$ é uma equação de grau 1, e dá uma reta. Ela passa por esses dois pontos: é a **mediana** que sai do terceiro canto.
>
> Do mesmo jeito, $\beta = \gamma$ e $\alpha = \gamma$ são as outras duas. Elas se cruzam onde os três são iguais, $\left(\frac{1}{3}, \frac{1}{3}, \frac{1}{3}\right)$: o baricentro. Essa é mais uma prova de que as medianas se encontram.

## Muito difícil

**16.** Com complexos, mostre que os centros de quadrados montados para fora sobre os lados de um quadrilátero qualquer formam dois segmentos iguais e perpendiculares.

> [!resposta] Ver a resolução
>
> Chame os cantos de $a$, $b$, $c$ e $d$, como números complexos. Multiplicar por $i$ gira $90°$.
>
> **O centro do quadrado sobre $ab$.** Saia do meio do lado e ande meio lado, girado $90°$:
>
> $$
> p = \frac{(a + b) + i(a - b)}{2}
> $$
>
> (Ou com $-i$, conforme o sentido em que os cantos são percorridos.) Os outros, $q$, $r$ e $s$, são iguais, com $bc$, $cd$ e $da$.
>
> **Os dois segmentos** ligam centros opostos:
>
> $$
> r - p = \frac{(c + d - a - b) + i(c - d - a + b)}{2}
> $$
>
> $$
> s - q = \frac{(d + a - b - c) + i(d - a - b + c)}{2}
> $$
>
> **Multiplique o primeiro por $i$.** A parte que tinha $i$ vira $i^2 = -1$:
>
> $$
> i(r - p) = \frac{-(c - d - a + b) + i(c + d - a - b)}{2}
> $$
>
> Abra o sinal: $-c + d + a - b$. É exatamente $s - q$.
>
> $$
> s - q = i(r - p)
> $$
>
> Multiplicar por $i$ não muda o tamanho e gira $90°$. Então os dois segmentos são **iguais** e **perpendiculares**. É o teorema de Van Aubel.

**17.** Em um triângulo, os pesos $(a, b, c)$, iguais aos tamanhos dos lados opostos, dão que ponto? Teste em $(0, 0)$, $(4, 0)$, $(0, 3)$.

> [!resposta] Ver a resolução
>
> **Os lados opostos a cada canto.**
>
> A $(0, 0)$: o lado inclinado, $\sqrt{16 + 9} = 5$.
>
> A $(4, 0)$: o lado do eixo $y$, 3.
>
> A $(0, 3)$: o lado do eixo $x$, 4.
>
> **A mistura.** Os pesos têm de somar 1, então divida pela soma, 12:
>
> $$
> \frac{5(0, 0) + 3(4, 0) + 4(0, 3)}{12} = \frac{(12, 12)}{12} = (1, 1)
> $$
>
> **Que ponto é esse?** Meça até os lados. Até os eixos: 1 e 1. Até a hipotenusa, $3x + 4y = 12$:
>
> $$
> \frac{\lvert 3 + 4 - 12 \rvert}{5} = \frac{5}{5} = 1
> $$
>
> Está à mesma distância dos três lados: é o **centro do círculo inscrito**.
>
> **Por que sempre.** O peso de cada canto é proporcional à área do triângulo que o ponto forma com o lado oposto. Se as três alturas são iguais, as áreas são proporcionais aos lados.

**18.** Quantas simetrias tem um cubo, contando só os giros?

> [!resposta] Ver a resolução
>
> Ponha o cubo na mesa e conte de quantas maneiras ele pode ficar.
>
> **A face de baixo:** qualquer uma das 6.
>
> **Com ela embaixo**, ainda dá para girar o cubo em pé: $0°$, $90°$, $180°$ ou $270°$. São 4.
>
> $$
> 6 \cdot 4 = 24
> $$
>
> São **24** giros, contando o de não mexer.
>
> Confira contando pelos eixos. Pelos centros das faces: 3 eixos com 3 giros cada, 9. Pelos cantos: 4 eixos com 2 giros, 8. Pelos meios das arestas: 6 eixos com 1 giro, 6. Mais o de não mexer: $9 + 8 + 6 + 1 = 24$.
>
> Com os espelhos, dobra: 48.

**19.** Um dominó cobre 2 casas. Tire dois cantos **opostos** de um tabuleiro 8 por 8. Dá para cobrir as 62 casas com 31 dominós?

> [!resposta] Ver a resolução
>
> Tentar todas as maneiras levaria uma eternidade. **Pinte** o tabuleiro como o de xadrez.
>
> **O que um dominó faz.** Duas casas vizinhas têm sempre cores diferentes. Então cada dominó cobre **1 clara e 1 escura**.
>
> 31 dominós cobririam 31 claras e 31 escuras.
>
> **O que há no tabuleiro.** Inteiro, são 32 de cada. Os cantos opostos estão na mesma diagonal, e têm a **mesma cor**. Tirando os dois:
>
> $$
> 32 \text{ de uma cor} \qquad 30 \text{ da outra}
> $$
>
> $31 \ne 32$: é **impossível**, de qualquer jeito que se tente.
>
> Confira em um tabuleiro 2 por 2. Tirando dois cantos opostos, sobram duas casas que só se tocam na ponta. Nenhum dominó serve.
>
> Uma ideia resolveu o que milhões de tentativas não resolveriam.

**20.** Some $\cos 0° + \cos 72° + \cos 144° + \cos 216° + \cos 288°$ com complexos e tire daí o valor de $\cos 72°$.

> [!resposta] Ver a resolução
>
> **A soma.** As soluções de $z^5 = 1$ são 5 pontos no círculo, de $72°$ em $72°$: um pentágono regular. Girando $72°$, ele volta ao mesmo lugar, e a soma dos pontos também. O único número que não muda com esse giro é **0**.
>
> Os cossenos pedidos são as partes reais desses pontos. A soma deles também é **0**.
>
> **Junte os iguais.** $\cos 288° = \cos 72°$ e $\cos 216° = \cos 144°$:
>
> $$
> 1 + 2\cos 72° + 2\cos 144° = 0
> $$
>
> **Uma letra só.** Chame $c = \cos 72°$. Pelo ângulo duplo, $\cos 144° = 2c^2 - 1$:
>
> $$
> 1 + 2c + 4c^2 - 2 = 0
> $$
>
> $$
> 4c^2 + 2c - 1 = 0
> $$
>
> Bhaskara:
>
> $$
> c = \frac{-2 \pm \sqrt{4 + 16}}{8} = \frac{-1 \pm \sqrt{5}}{4}
> $$
>
> $72°$ está no 1º quadrante, e o cosseno é positivo:
>
> $$
> \cos 72° = \frac{\sqrt{5} - 1}{4} \approx 0,309
> $$
>
> É metade de $0,618$, o inverso da razão áurea. Ela mora no pentágono.

## Errou algum? Volte aqui

- **1, 2, 13 e 18:** [Simetrias de uma figura](/conceitos/simetrias-de-uma-figura)
- **3, 6, 11, 14 e 19:** [Mosaicos e papéis de parede](/conceitos/mosaicos)
- **4, 9, 12, 16 e 20:** [Geometria com números complexos](/conceitos/geometria-com-numeros-complexos)
- **5, 7, 8, 10, 15 e 17:** [Coordenadas baricêntricas](/conceitos/coordenadas-baricentricas)
