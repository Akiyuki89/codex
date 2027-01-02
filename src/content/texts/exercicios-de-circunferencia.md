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

## Um exercício feito do começo ao fim

Na forma geral, o centro e o raio estão escondidos. **Completar o quadrado** os mostra. Com o centro na mão, a tangente sai do ângulo reto com o raio.

Ache o centro e o raio de $x^2 + y^2 - 2x - 8y + 7 = 0$ e a tangente no ponto $(2, 7)$.

```conta
O centro e o raio
(x^2 - 2x) + (y^2 - 8y) = -7 | junte cada letra com a sua, e passe o número
(x^2 - 2x + 1) + (y^2 - 8y + 16) = -7 + 1 + 16 | metade de 2 é 1, metade de 8 é 4; some os quadrados dos dois lados
(x - 1)^2 + (y - 4)^2 = 10 | cada parêntese virou um quadrado
\text{centro } (1, 4), \quad r = \sqrt{10} | os sinais trocam, e o 10 é o raio **ao quadrado**
```

```conta
A tangente em $(2, 7)$
(2 - 1)^2 + (7 - 4)^2 = 1 + 9 = 10 | primeiro, o ponto está mesmo na circunferência
\vec{n} = (2 - 1,\ 7 - 4) = (1, 3) | o raio até o ponto: a tangente é perpendicular a ele
1(x - 2) + 3(y - 7) = 0 | todo ponto da tangente, visto de $(2, 7)$, faz produto zero com o raio
x + 3y = 23 | abra e arrume: $2 + 21 = 23$
```

Confira pela distância do centro à reta. $\frac{\lvert 1 + 12 - 23 \rvert}{\sqrt{1 + 9}} = \frac{10}{\sqrt{10}} = \sqrt{10}$, que é o raio. A reta encosta em um ponto só.

## Fácil

**1.** Diga o centro e o raio de $(x + 3)^2 + (y - 1)^2 = 49$.

> [!resposta] Ver a resolução
>
> A forma é $(x - a)^2 + (y - b)^2 = r^2$, com centro $(a, b)$.
>
> **O centro.** $x + 3$ é $x - (-3)$, então $a = -3$. E $y - 1$ dá $b = 1$. Os sinais trocam: **$(-3, 1)$**.
>
> **O raio.** O 49 é o raio ao quadrado:
>
> $$
> r = \sqrt{49} = 7
> $$
>
> Confira: andando 7 para a direita do centro, chega-se a $(4, 1)$, e $(4 + 3)^2 + 0 = 49$.

**2.** Escreva a circunferência de centro $(2, -5)$ e raio 4.

> [!resposta] Ver a resolução
>
> Ponha os números na forma $(x - a)^2 + (y - b)^2 = r^2$, com $a = 2$, $b = -5$ e $r = 4$:
>
> $$
> (x - 2)^2 + (y - (-5))^2 = 4^2
> $$
>
> Menos com menos dá mais:
>
> $$
> (x - 2)^2 + (y + 5)^2 = 16
> $$
>
> Não esqueça de elevar o raio ao quadrado: é 16, e não 4.

**3.** $(3, 3)$ está dentro, fora ou em cima de $x^2 + y^2 = 20$?

> [!resposta] Ver a resolução
>
> Ponha o ponto no lado esquerdo e compare com 20:
>
> $$
> 3^2 + 3^2 = 9 + 9 = 18
> $$
>
> O lado esquerdo é a distância até o centro ao quadrado, e 20 é o raio ao quadrado. Como $18 < 20$, a distância é menor que o raio: está **dentro**.
>
> Em números: $\sqrt{18} \approx 4,24$ e $\sqrt{20} \approx 4,47$. Por pouco.

**4.** Uma reta está a 6 do centro de um círculo de raio 5. Quantas vezes corta?

> [!resposta] Ver a resolução
>
> Compare a distância ao centro com o raio:
>
> $$
> 6 > 5
> $$
>
> O ponto da reta mais perto do centro está a 6, e o círculo só alcança 5. Ela não chega a encostar: corta **nenhuma** vez.
>
> Se a distância fosse 5, encostaria em um ponto. Menor que 5, cortaria em dois.

**5.** Ache a circunferência com diâmetro de $(1, 2)$ a $(7, 10)$.

> [!resposta] Ver a resolução
>
> **O centro** é o meio do diâmetro:
>
> $$
> \left(\frac{1 + 7}{2}, \frac{2 + 10}{2}\right) = (4, 6)
> $$
>
> **O diâmetro** é a distância entre as pontas, com diferenças 6 e 8:
>
> $$
> \sqrt{36 + 64} = 10
> $$
>
> O raio é a metade: **5**.
>
> $$
> (x - 4)^2 + (y - 6)^2 = 25
> $$
>
> Confira com uma ponta, $(1, 2)$: $(-3)^2 + (-4)^2 = 9 + 16 = 25$.

## Médio

**6.** Ache o centro e o raio de $x^2 + y^2 - 6x + 4y - 12 = 0$.

> [!resposta] Ver a resolução
>
> Complete o quadrado em cada letra. Junte as iguais e passe o número:
>
> $$
> (x^2 - 6x) + (y^2 + 4y) = 12
> $$
>
> Metade de 6 é 3, e $3^2 = 9$. Metade de 4 é 2, e $2^2 = 4$. Some nos dois lados:
>
> $$
> (x^2 - 6x + 9) + (y^2 + 4y + 4) = 12 + 9 + 4
> $$
>
> $$
> (x - 3)^2 + (y + 2)^2 = 25
> $$
>
> Centro **$(3, -2)$** e raio **5**.
>
> Confira com um ponto: 5 à direita do centro é $(8, -2)$. Na equação original: $64 + 4 - 48 - 8 - 12 = 0$.

**7.** Onde $y = x + 1$ corta $x^2 + y^2 = 25$?

> [!resposta] Ver a resolução
>
> Nos cortes, o ponto está nas duas. Troque $y$ por $x + 1$ no círculo:
>
> $$
> x^2 + (x + 1)^2 = 25
> $$
>
> Abra e junte:
>
> $$
> 2x^2 + 2x + 1 = 25 \quad \Rightarrow \quad 2x^2 + 2x - 24 = 0
> $$
>
> Divida por 2:
>
> $$
> x^2 + x - 12 = 0 \quad \Rightarrow \quad (x - 3)(x + 4) = 0
> $$
>
> $x = 3$ ou $x = -4$. Ache o $y$ na reta: $4$ e $-3$.
>
> Os cortes são **$(3, 4)$** e **$(-4, -3)$**.
>
> Confira: $9 + 16 = 25$ e $16 + 9 = 25$.

**8.** Ache a tangente a $x^2 + y^2 = 25$ em $(3, 4)$.

> [!resposta] Ver a resolução
>
> A tangente é perpendicular ao raio. O raio vai do centro $(0, 0)$ até $(3, 4)$: é o vetor $(3, 4)$.
>
> Um ponto $(x, y)$ está na tangente se o caminho de $(3, 4)$ até ele faz produto zero com o raio:
>
> $$
> 3(x - 3) + 4(y - 4) = 0
> $$
>
> Abra: $3x + 4y - 9 - 16 = 0$.
>
> $$
> 3x + 4y = 25
> $$
>
> Há um atalho para centro na origem. Em $x \cdot x + y \cdot y = 25$, troque um $x$ e um $y$ pelo ponto.
>
> Confira a distância do centro: $\frac{25}{\sqrt{9 + 16}} = 5$, que é o raio.

**9.** Duas circunferências têm raios 3 e 5 e centros a 8 de distância. Como estão?

> [!resposta] Ver a resolução
>
> Compare a distância entre os centros com a soma dos raios:
>
> $$
> 3 + 5 = 8
> $$
>
> A distância é exatamente 8. Cada círculo alcança a sua parte do caminho, e eles se encontram em um ponto só: encostam **por fora**.
>
> Com distância 9, estariam separados. Com 6, cortariam em dois pontos. Com $5 - 3 = 2$, o menor encostaria por dentro.

**10.** Ache a corda que $y = 3$ corta em $x^2 + y^2 = 25$.

> [!resposta] Ver a resolução
>
> Ache os dois pontos. Troque $y$ por 3:
>
> $$
> x^2 + 9 = 25 \quad \Rightarrow \quad x^2 = 16 \quad \Rightarrow \quad x = \pm 4
> $$
>
> Os cortes são $(-4, 3)$ e $(4, 3)$. A corda está deitada, e o comprimento é a diferença:
>
> $$
> 4 - (-4) = 8
> $$
>
> Mede **8**.
>
> Confira pela geometria. O centro está a 3 da reta, e o raio é 5. Metade da corda é $\sqrt{25 - 9} = 4$.

## Difícil

**11.** Para que valores de $k$ a reta $y = x + k$ é tangente a $x^2 + y^2 = 8$?

> [!resposta] Ver a resolução
>
> Tangente quer dizer distância do centro igual ao raio.
>
> **O raio:** $\sqrt{8}$.
>
> **A distância** da origem à reta. Escreva-a como $x - y + k = 0$:
>
> $$
> \frac{\lvert 0 - 0 + k \rvert}{\sqrt{1^2 + (-1)^2}} = \frac{\lvert k \rvert}{\sqrt{2}}
> $$
>
> Iguale:
>
> $$
> \frac{\lvert k \rvert}{\sqrt{2}} = \sqrt{8} \quad \Rightarrow \quad \lvert k \rvert = \sqrt{16} = 4
> $$
>
> **$k = 4$** ou **$k = -4$**: uma tangente em cima e outra embaixo.
>
> Confira com $k = 4$: $x^2 + (x + 4)^2 = 8$ vira $2x^2 + 8x + 8 = 0$, ou $(x + 2)^2 = 0$. Um ponto só, $(-2, 2)$.

**12.** Ache a circunferência por $(0, 0)$, $(6, 0)$ e $(0, 8)$.

> [!resposta] Ver a resolução
>
> Veja o triângulo dos três pontos. $(6, 0)$ está no eixo $x$ e $(0, 8)$, no eixo $y$. O ângulo na origem é **reto**.
>
> Em um triângulo retângulo dentro de um círculo, a hipotenusa é o diâmetro. Ela vai de $(6, 0)$ a $(0, 8)$.
>
> **O centro** é o meio dela: $(3, 4)$.
>
> **O raio** é metade do comprimento:
>
> $$
> \frac{\sqrt{36 + 64}}{2} = \frac{10}{2} = 5
> $$
>
> $$
> (x - 3)^2 + (y - 4)^2 = 25
> $$
>
> Confira nos três. Origem: $9 + 16$. $(6, 0)$: $9 + 16$. $(0, 8)$: $9 + 16$. Todos dão 25.

**13.** De $(10, 0)$ saem duas tangentes a $x^2 + y^2 = 36$. Quanto medem, e que ângulo formam?

> [!resposta] Ver a resolução
>
> O raio até o ponto em que a tangente encosta faz ângulo **reto** com ela. Forma-se um triângulo retângulo: a hipotenusa vai do centro até $(10, 0)$ e mede 10, e um cateto é o raio, 6.
>
> **O comprimento da tangente** é o outro cateto:
>
> $$
> \sqrt{10^2 - 6^2} = \sqrt{64} = 8
> $$
>
> As duas medem **8**, por simetria.
>
> **O ângulo.** A linha até o centro divide o ângulo ao meio. O seno da metade é o cateto oposto sobre a hipotenusa:
>
> $$
> \sen\alpha = \frac{6}{10} \quad \Rightarrow \quad \alpha \approx 36,9°
> $$
>
> Entre as duas: $2 \cdot 36,9° \approx$ **$73,7°$**.
>
> Confira: $6^2 + 8^2 = 100$.

**14.** Ache a reta que passa pelos dois cortes de $x^2 + y^2 = 16$ e $(x - 5)^2 + y^2 = 9$.

> [!resposta] Ver a resolução
>
> Os dois cortes cumprem as duas equações. Então cumprem também a **diferença** delas:
>
> $$
> x^2 + y^2 - (x - 5)^2 - y^2 = 16 - 9
> $$
>
> O $y^2$ some. Abra o parêntese, $(x - 5)^2 = x^2 - 10x + 25$:
>
> $$
> 10x - 25 = 7
> $$
>
> $$
> x = 3,2
> $$
>
> É a reta em pé **$x = 3,2$**, chamada de **eixo radical**.
>
> **Os cortes**, na primeira circunferência:
>
> $$
> y^2 = 16 - 3,2^2 = 16 - 10,24 = 5,76 \quad \Rightarrow \quad y = \pm 2,4
> $$
>
> Confira na segunda: $(3,2 - 5)^2 + 5,76 = 3,24 + 5,76 = 9$.

**15.** Uma moeda de raio 1 rola por fora de outra igual, até voltar ao começo. Quantas voltas ela dá em torno de si mesma?

> [!resposta] Ver a resolução
>
> A resposta que parece certa é 1, porque as duas têm a mesma volta. Mas olhe o **centro** da moeda que rola.
>
> Ele está sempre à distância $1 + 1 = 2$ do centro da parada. Anda em um círculo de raio 2:
>
> $$
> 2\pi \cdot 2 = 4\pi
> $$
>
> Uma moeda de raio 1 que rola sem escorregar gira uma vez a cada $2\pi$ que o centro dela anda:
>
> $$
> \frac{4\pi}{2\pi} = 2
> $$
>
> São **duas** voltas.
>
> Uma vem de rolar pela borda da outra. A outra vem de dar a volta em torno dela: mesmo que só escorregasse, sem rolar, ela já giraria uma vez.
>
> Teste com duas moedas iguais: na metade do caminho, a de fora já está de pé outra vez.

## Muito difícil

**16.** Ache as circunferências que passam por $(2, 1)$ e são tangentes aos dois eixos.

> [!resposta] Ver a resolução
>
> O ponto $(2, 1)$ está no 1º quadrante, então os círculos também. Tangente aos dois eixos quer dizer que o centro está à distância $r$ de cada um: centro **$(r, r)$**.
>
> O ponto está no círculo. A distância dele ao centro é $r$:
>
> $$
> (2 - r)^2 + (1 - r)^2 = r^2
> $$
>
> Abra:
>
> $$
> 4 - 4r + r^2 + 1 - 2r + r^2 = r^2
> $$
>
> Junte tudo:
>
> $$
> r^2 - 6r + 5 = 0 \quad \Rightarrow \quad (r - 1)(r - 5) = 0
> $$
>
> $r = 1$ ou $r = 5$. São **duas** circunferências:
>
> $$
> (x - 1)^2 + (y - 1)^2 = 1
> $$
>
> $$
> (x - 5)^2 + (y - 5)^2 = 25
> $$
>
> Confira: na primeira, $1 + 0 = 1$. Na segunda, $9 + 16 = 25$.

**17.** Três moedas de raio 1 estão encostadas umas nas outras. Que raio tem a moedinha que cabe no buraco do meio?

> [!resposta] Ver a resolução
>
> **Os centros.** Moedas encostadas têm centros a $1 + 1 = 2$ de distância. Os três formam um triângulo equilátero de lado 2.
>
> **O meio dele** é o centro da moedinha. A altura do triângulo é $\sqrt{4 - 1} = \sqrt{3}$, e o meio fica a $\frac{2}{3}$ dela, contando do canto:
>
> $$
> \frac{2\sqrt{3}}{3} = \frac{2}{\sqrt{3}} \approx 1,155
> $$
>
> **A moedinha encosta** nas outras. A distância do centro dela até o de uma grande é $1 + r$:
>
> $$
> 1 + r = \frac{2}{\sqrt{3}}
> $$
>
> $$
> r = \frac{2}{\sqrt{3}} - 1 \approx 0,155
> $$
>
> Uma moeda de 1 cm de raio deixa espaço para uma de 1,5 mm.

**18.** Mostre que quem olha um diâmetro a partir de um ponto do círculo vê sempre um ângulo reto.

> [!resposta] Ver a resolução
>
> Ponha o centro na origem. O círculo é $x^2 + y^2 = r^2$, e o diâmetro vai de $(-r, 0)$ a $(r, 0)$. Tome um ponto qualquer $(x, y)$ do círculo.
>
> **Os vetores** do ponto até as duas pontas, chegada menos saída:
>
> $$
> (-r - x,\ -y) \qquad (r - x,\ -y)
> $$
>
> **O produto escalar.** Na primeira parte, $(-r - x)(r - x) = x^2 - r^2$:
>
> $$
> x^2 - r^2 + y^2
> $$
>
> **Use o círculo:** $x^2 + y^2 = r^2$. Então:
>
> $$
> r^2 - r^2 = 0
> $$
>
> Produto zero: o ângulo é **reto**, para qualquer ponto do círculo. Está mostrado.
>
> É o teorema de Tales.
>
> Confira com $r = 5$ e o ponto $(3, 4)$: $(-8, -4) \cdot (2, -4) = -16 + 16 = 0$.

**19.** Uma correia passa por duas polias de raios 1 e 3, com centros a 4 de distância, sem cruzar. Quanto mede a correia?

> [!resposta] Ver a resolução
>
> A correia tem dois trechos retos e dois arcos.
>
> **Os trechos retos** são perpendiculares aos dois raios. Deslize um deles até o centro da polia menor: forma-se um triângulo retângulo com hipotenusa 4 e cateto $3 - 1 = 2$.
>
> $$
> \sqrt{4^2 - 2^2} = \sqrt{12} \approx 3,46
> $$
>
> **A inclinação** deles em relação à linha dos centros:
>
> $$
> \sen\alpha = \frac{2}{4} = \frac{1}{2} \quad \Rightarrow \quad \alpha = 30°
> $$
>
> **Os arcos.** Sem inclinação, cada polia seria abraçada em $180°$. Com ela, a maior ganha $30°$ de cada lado, e a menor perde:
>
> Maior: $240°$, ou $\frac{4\pi}{3}$. Menor: $120°$, ou $\frac{2\pi}{3}$.
>
> **Arco é raio vezes ângulo.** Some tudo:
>
> $$
> 2\sqrt{12} + 3 \cdot \frac{4\pi}{3} + 1 \cdot \frac{2\pi}{3}
> $$
>
> $$
> \approx 6,93 + 12,57 + 2,09 = 21,6
> $$
>
> Mede cerca de **21,6**.
>
> Confira o tamanho: com duas polias de raio 2, seria $2 \cdot 4 + 4\pi \approx 20,6$. Perto.

**20.** Que figura formam os meios de todas as cordas de $x^2 + y^2 = 25$ que passam por $(3, 0)$?

> [!resposta] Ver a resolução
>
> Chame de $O$ o centro, de $P$ o ponto $(3, 0)$ e de $M = (x, y)$ o meio de uma corda que passa por $P$.
>
> **O fato chave:** a linha do centro até o meio de uma corda é **perpendicular** a ela. E a corda passa por $M$ e por $P$. Então $\vec{OM}$ é perpendicular a $\vec{PM}$:
>
> $$
> (x, y) \cdot (x - 3,\ y) = 0
> $$
>
> $$
> x^2 - 3x + y^2 = 0
> $$
>
> **Complete o quadrado**, com metade de 3 ao quadrado, $2,25$:
>
> $$
> (x - 1,5)^2 + y^2 = 2,25
> $$
>
> É um **círculo** de centro $(1,5;\ 0)$ e raio $1,5$. O diâmetro dele é $OP$.
>
> Confira com duas cordas. A em pé por $P$ tem meio em $(3, 0)$, e está no círculo. A deitada, que é um diâmetro, tem meio em $(0, 0)$, e também está.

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
