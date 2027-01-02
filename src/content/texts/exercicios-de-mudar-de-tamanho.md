> [!analogia] O projetor
>
> Afaste o projetor da parede, e a imagem cresce, sem entortar. Homotetia é isso: tudo se afasta de um ponto na mesma proporção. Dobrou o lado? A área ficou **quatro** vezes maior, e é por isso que a pizza grande compensa.

## Um exercício feito do começo ao fim

Para ampliar com um centro que não é a origem, trabalhe com o **vetor que sai do centro**. Multiplique esse vetor pela razão e some de volta.

Amplie com razão 2 e centro $(1, 1)$ o triângulo $A = (2, 3)$, $B = (4, 3)$, $C = (2, 6)$. Compare as áreas.

```conta
Ampliar cada canto
A - (1, 1) = (1, 2) | o caminho do centro até $A$
2 \cdot (1, 2) = (2, 4) | o dobro do caminho, na mesma direção
A' = (1, 1) + (2, 4) = (3, 5) | some o centro de volta
B' = (1, 1) + 2(3, 2) = (7, 5) | o mesmo com $B$, cujo caminho é $(3, 2)$
C' = (1, 1) + 2(1, 5) = (3, 11) | e com $C$, cujo caminho é $(1, 5)$
```

```conta
Comparar
\frac{2 \cdot 3}{2} = 3 | área antiga: base de 2 a 4, altura de 3 a 6
\frac{4 \cdot 6}{2} = 12 | área nova: base de 3 a 7, altura de 5 a 11
\frac{12}{3} = 4 = 2^2 | os lados dobraram, e a área ficou **4 vezes** maior
```

O centro decide só **onde** a figura nova fica. O tamanho dela depende apenas da razão.

## Fácil

**1.** Amplie $(3, -2)$ com centro na origem e razão 4.

> [!resposta] Ver a resolução
>
> Com o centro na origem, multiplique cada coordenada pela razão:
>
> $$
> 4 \cdot (3, -2) = (12, -8)
> $$
>
> O ponto vai para **$(12, -8)$**: na mesma direção, 4 vezes mais longe.
>
> Confira: $\frac{-8}{12} = \frac{-2}{3}$. A direção não mudou.

**2.** Uma foto de 10 por 15 foi ampliada para 30 por 45. Quantas vezes a área cresceu?

> [!resposta] Ver a resolução
>
> Ache a razão entre os lados:
>
> $$
> \frac{30}{10} = 3 \qquad \frac{45}{15} = 3
> $$
>
> É a mesma nos dois, então a foto não entortou.
>
> A área cresce com o **quadrado** da razão:
>
> $$
> 3^2 = 9
> $$
>
> A área ficou **9 vezes** maior.
>
> Confira direto: $10 \cdot 15 = 150$ e $30 \cdot 45 = 1350$. E $\frac{1350}{150} = 9$.

**3.** Homotetia de razão $-1$ é que movimento?

> [!resposta] Ver a resolução
>
> Multiplicar por $-1$ leva cada ponto ao lado oposto do centro, na mesma distância. Com o centro na origem:
>
> $$
> (x, y) \to (-x, -y)
> $$
>
> É o **giro de $180°$**.
>
> O tamanho não muda, porque a razão sem o sinal é 1. O sinal negativo é que vira a figura para o outro lado.

**4.** Um mapa está em 1 : 50.000. Quanto vale 3 cm no terreno?

> [!resposta] Ver a resolução
>
> A escala diz que 1 cm no papel são 50.000 cm no terreno:
>
> $$
> 3 \cdot 50000 = 150000 \text{ cm}
> $$
>
> Passe para metros, dividindo por 100, e para quilômetros, dividindo por 1.000:
>
> $$
> 1500 \text{ m} = 1,5 \text{ km}
> $$
>
> São **1,5 km**.
>
> Um atalho: nessa escala, cada centímetro vale meio quilômetro.

**5.** Na inversão de raio 4, para onde vai um ponto a 2 do centro?

> [!resposta] Ver a resolução
>
> Na inversão, a distância antiga vezes a nova dá o raio ao quadrado:
>
> $$
> 2 \cdot d = 4^2 = 16
> $$
>
> $$
> d = 8
> $$
>
> Ele vai para **8** do centro, na mesma direção.
>
> Estava dentro do círculo, a metade do raio, e foi para fora, ao dobro do raio. Quanto mais perto do centro, mais longe vai parar.

## Médio

**6.** Reduza $(7, 9)$ à metade, com centro em $(1, 3)$.

> [!resposta] Ver a resolução
>
> O centro não é a origem. Use o caminho do centro até o ponto:
>
> $$
> (7, 9) - (1, 3) = (6, 6)
> $$
>
> Reduza à metade:
>
> $$
> \frac{1}{2}(6, 6) = (3, 3)
> $$
>
> Some o centro de volta:
>
> $$
> (1, 3) + (3, 3) = (4, 6)
> $$
>
> O ponto vai para **$(4, 6)$**.
>
> Confira: reduzir à metade é ir ao meio do caminho. O meio entre $(1, 3)$ e $(7, 9)$ é $(4, 6)$.

**7.** Uma pizza de 40 cm custa R\$ 60, e a de 30 cm, R\$ 40. Qual compensa?

> [!resposta] Ver a resolução
>
> As medidas são diâmetros, mas o que se come é **área**. Ela cresce com o quadrado da razão:
>
> $$
> \left(\frac{40}{30}\right)^2 = \left(\frac{4}{3}\right)^2 = \frac{16}{9} \approx 1,78
> $$
>
> A grande tem 1,78 vez mais pizza.
>
> **E o preço?**
>
> $$
> \frac{60}{40} = 1,5
> $$
>
> Custa 1,5 vez mais. Mais pizza do que preço: a **grande** compensa.
>
> Confira pelo preço de cada cm²: $\frac{60}{400\pi} \approx 0,048$ e $\frac{40}{225\pi} \approx 0,057$ reais.

**8.** Em que vira o círculo de centro $(2, 1)$ e raio 3, com homotetia de razão 2 e centro na origem?

> [!resposta] Ver a resolução
>
> A homotetia leva círculo em círculo.
>
> **O centro** é um ponto como os outros: $2 \cdot (2, 1) = (4, 2)$.
>
> **O raio** é um comprimento, e é multiplicado pela razão: $2 \cdot 3 = 6$.
>
> $$
> (x - 4)^2 + (y - 2)^2 = 36
> $$
>
> Confira com um ponto. $(5, 1)$ está no primeiro círculo e vai para $(10, 2)$: $(10 - 4)^2 + 0 = 36$.

**9.** $x' = x - y$, $y' = x + y$ é uma semelhança? De que razão e com que giro?

> [!resposta] Ver a resolução
>
> Veja o que acontece com os dois vetores dos eixos.
>
> **$(1, 0)$** vira $(1 - 0,\ 1 + 0) = (1, 1)$. Tamanho $\sqrt{2}$, a $45°$.
>
> **$(0, 1)$** vira $(0 - 1,\ 0 + 1) = (-1, 1)$. Tamanho $\sqrt{2}$.
>
> **Continuam perpendiculares?** $1 \cdot (-1) + 1 \cdot 1 = 0$. Sim.
>
> Os dois cresceram igual e mantiveram o ângulo reto. **É** uma semelhança: razão **$\sqrt{2}$** e giro de **$45°$**.
>
> Confira com a distância de um ponto qualquer: $(x - y)^2 + (x + y)^2 = 2x^2 + 2y^2$. É sempre $\sqrt{2}$ vezes a antiga.

**10.** Uma estátua de 2 m pesa 160 kg. Quanto pesa uma miniatura de 20 cm, do mesmo material?

> [!resposta] Ver a resolução
>
> Ponha tudo na mesma unidade: 2 m são 200 cm. A razão:
>
> $$
> \frac{20}{200} = \frac{1}{10}
> $$
>
> O peso acompanha o **volume**, que muda com o cubo:
>
> $$
> \left(\frac{1}{10}\right)^3 = \frac{1}{1000}
> $$
>
> $$
> \frac{160}{1000} = 0,16 \text{ kg} = 160 \text{ g}
> $$
>
> Pesa **160 g**.
>
> Dividir só por 10 daria 16 kg, para uma estatueta de um palmo. Não combina.

## Difícil

**11.** Ache o centro e a razão da homotetia que leva $(1, 1)$ em $(4, 2)$ e $(3, 1)$ em $(10, 2)$.

> [!resposta] Ver a resolução
>
> **A razão.** Compare o vetor entre os dois pontos, antes e depois:
>
> $$
> (3, 1) - (1, 1) = (2, 0) \qquad (10, 2) - (4, 2) = (6, 0)
> $$
>
> Triplicou: razão **3**.
>
> **O centro $C$.** A regra é $P' = C + 3(P - C)$. Abra e isole o $C$:
>
> $$
> P' = 3P - 2C \quad \Rightarrow \quad C = \frac{3P - P'}{2}
> $$
>
> Use o primeiro par:
>
> $$
> C = \frac{(3, 3) - (4, 2)}{2} = \frac{(-1, 1)}{2} = (-0,5;\ 0,5)
> $$
>
> Confira com o segundo par. De $C$ a $(3, 1)$: $(3,5;\ 0,5)$. Vezes 3: $(10,5;\ 1,5)$. Somado a $C$: $(10, 2)$.

**12.** Em que vira a reta $x = 2$, com a inversão de raio 2 e centro na origem?

> [!resposta] Ver a resolução
>
> A inversão de raio 2 leva $(x, y)$ a $\frac{4(x, y)}{x^2 + y^2}$. Siga alguns pontos da reta $x = 2$.
>
> $(2, 0)$: distância 2, igual ao raio. **Fica parado.**
>
> $(2, 2)$: $\frac{4(2, 2)}{8} = (1, 1)$.
>
> $(2, 1000)$, muito longe: vai para bem perto da origem.
>
> A imagem passa por $(2, 0)$ e por $(1, 1)$ e chega perto de $(0, 0)$. Parece um **círculo**. Confira com todos os pontos $(2, y)$. Chame a imagem de $(X, Y)$:
>
> $$
> X = \frac{8}{4 + y^2} \qquad X^2 + Y^2 = \frac{16}{4 + y^2}
> $$
>
> O segundo é o dobro do primeiro:
>
> $$
> X^2 + Y^2 = 2X \quad \Rightarrow \quad (X - 1)^2 + Y^2 = 1
> $$
>
> É o círculo de centro $(1, 0)$ e raio 1. (A origem fica de fora: seria a imagem do infinito.)

**13.** Uma folha A4, cortada ao meio, dá duas folhas do mesmo formato. Qual é a razão entre os lados?

> [!resposta] Ver a resolução
>
> Chame o lado menor de 1 e o maior de $r$.
>
> **Corte ao meio** o lado maior. A metade tem lados $\frac{r}{2}$ e 1. Agora o maior é o 1.
>
> **Mesmo formato:** a razão “maior sobre menor” é a mesma.
>
> $$
> \frac{r}{1} = \frac{1}{r/2} = \frac{2}{r}
> $$
>
> Multiplique por $r$:
>
> $$
> r^2 = 2 \quad \Rightarrow \quad r = \sqrt{2} \approx 1,414
> $$
>
> A razão é **$\sqrt{2}$**.
>
> Confira com a folha real, de 210 por 297 mm: $\frac{297}{210} \approx 1,414$.
>
> Por isso duas páginas A4 cabem certinho em uma A4 quando a copiadora reduz para 71%, que é $\frac{1}{\sqrt{2}}$.

**14.** Por que não existe formiga de 2 metros?

> [!resposta] Ver a resolução
>
> Imagine uma formiga de 5 mm ampliada até 2 m. A razão é:
>
> $$
> k = \frac{2000}{5} = 400
> $$
>
> **O peso** acompanha o volume: cresce $k^3$.
>
> **A força das pernas** depende da grossura delas, que é uma **área**: cresce $k^2$.
>
> Quanto cada pedaço de perna tem de aguentar:
>
> $$
> \frac{k^3}{k^2} = k = 400
> $$
>
> Seriam **400 vezes** mais peso por área de perna. Ela desabaria.
>
> Pelo mesmo motivo, o elefante tem pernas tão grossas em relação ao corpo, e a formiga carrega várias vezes o próprio peso: em coisas pequenas, a área ganha do volume.

**15.** Mostre que a homotetia de razão $k$ leva retas em retas paralelas.

> [!resposta] Ver a resolução
>
> Chame o centro de $C$. A homotetia leva cada ponto $P$ a $C + k(P - C)$.
>
> **Tome dois pontos** da reta, $A$ e $B$:
>
> $$
> A' = C + k(A - C) \qquad B' = C + k(B - C)
> $$
>
> **Subtraia.** O $C$ cancela:
>
> $$
> B' - A' = k(B - C) - k(A - C) = k(B - A)
> $$
>
> O vetor entre as imagens é múltiplo do vetor entre os pontos. Tem a **mesma direção**.
>
> Isso vale para quaisquer dois pontos da reta. Então todas as imagens estão alinhadas, na mesma direção da antiga: é uma reta **paralela**. Está mostrado.
>
> Se a reta passa pelo centro, ela vai para ela mesma.
>
> De brinde: o tamanho de todo segmento é multiplicado por $\lvert k \rvert$.

## Muito difícil

**16.** Dois círculos, de raio 2 com centro $(0, 0)$ e de raio 6 com centro $(8, 0)$. Ache os centros das duas homotetias que levam um no outro.

> [!resposta] Ver a resolução
>
> **A razão.** Os raios são 2 e 6: razão **3** em tamanho. O sinal pode ser mais ou menos, e por isso há duas.
>
> **O centro $P = (p, 0)$** fica na linha dos centros. A homotetia leva $(0, 0)$ a $(8, 0)$:
>
> $$
> 8 - p = k(0 - p)
> $$
>
> **Com $k = 3$:**
>
> $$
> 8 - p = -3p \quad \Rightarrow \quad 2p = -8 \quad \Rightarrow \quad p = -4
> $$
>
> **Com $k = -3$:**
>
> $$
> 8 - p = 3p \quad \Rightarrow \quad 4p = 8 \quad \Rightarrow \quad p = 2
> $$
>
> Os centros são **$(-4, 0)$** e **$(2, 0)$**.
>
> Neles se cruzam as tangentes comuns aos dois círculos: as de fora em $(-4, 0)$ e as cruzadas em $(2, 0)$.
>
> Confira as distâncias: de $-4$, são 4 e 12. De $2$, são 2 e 6. Nos dois casos, 3 vezes.

**17.** Em um triângulo qualquer, mostre com homotetia que o triângulo dos meios dos lados tem $\frac{1}{4}$ da área.

> [!resposta] Ver a resolução
>
> **O fato de partida.** O baricentro $G$ divide cada mediana em 2 para 1: do canto até $G$ há o dobro do que há de $G$ até o meio do lado.
>
> **A homotetia.** Centro em $G$ e razão $-\frac{1}{2}$. O sinal leva para o outro lado de $G$, e o $\frac{1}{2}$ reduz à metade a distância. Então cada **canto** vai exatamente para o **meio do lado oposto**.
>
> O triângulo grande vira o triângulo dos meios.
>
> **A área** muda com o quadrado da razão:
>
> $$
> \left(-\frac{1}{2}\right)^2 = \frac{1}{4}
> $$
>
> Está mostrado: tem **$\frac{1}{4}$** da área.
>
> Confira com $(0, 0)$, $(4, 0)$ e $(0, 4)$, de área 8. Os meios são $(2, 0)$, $(2, 2)$ e $(0, 2)$, e a área é $\frac{2 \cdot 2}{2} = 2$.

**18.** Um copo em forma de cone está cheio até **metade da altura**. Que fração do copo está cheia? Até que altura encher para ter metade do volume?

> [!resposta] Ver a resolução
>
> **O copo pela metade da altura.** A água tem a forma do copo, só que menor: um cone com a ponta no mesmo lugar. Todas as medidas são metade. A razão é $\frac{1}{2}$, e o volume muda com o cubo:
>
> $$
> \left(\frac{1}{2}\right)^3 = \frac{1}{8} = 12,5\%
> $$
>
> Só **$\frac{1}{8}$** do copo está cheio.
>
> **Metade do volume.** Agora a razão é a incógnita:
>
> $$
> k^3 = \frac{1}{2} \quad \Rightarrow \quad k = \sqrt[3]{0,5} \approx 0,794
> $$
>
> Encha até cerca de **79%** da altura.
>
> Confira: $0,794^3 \approx 0,5$.
>
> Uma taça desse formato, cheia até quatro quintos, parece cheia e está pela metade.

**19.** Na inversão de raio $R$, a distância entre as imagens é $\dfrac{R^2 \cdot AB}{OA \cdot OB}$. Mostre.

> [!resposta] Ver a resolução
>
> **Onde as imagens estão.** A inversão mantém a direção e muda a distância:
>
> $$
> OA' = \frac{R^2}{OA} \qquad OB' = \frac{R^2}{OB}
> $$
>
> **Compare dois triângulos:** $OAB$ e $OB'A'$. Eles têm o mesmo ângulo em $O$. Veja os lados, cruzados:
>
> $$
> \frac{OA'}{OB} = \frac{R^2}{OA \cdot OB} \qquad \frac{OB'}{OA} = \frac{R^2}{OA \cdot OB}
> $$
>
> As razões são iguais. Mesmo ângulo entre lados proporcionais: os triângulos são **semelhantes**.
>
> **O terceiro lado** segue a mesma razão:
>
> $$
> \frac{A'B'}{AB} = \frac{R^2}{OA \cdot OB}
> $$
>
> $$
> A'B' = \frac{R^2 \cdot AB}{OA \cdot OB}
> $$
>
> Está mostrado.
>
> Confira em uma linha, com $R = 2$, $OA = 1$ e $OB = 2$. As imagens estão a 4 e a 2, e a distância é 2. A fórmula: $\frac{4 \cdot 1}{1 \cdot 2} = 2$.

**20.** Uma escada de tapetes: um quadrado de lado 1, ao lado um de lado $\frac{1}{2}$, depois $\frac{1}{4}$… todos apoiados no chão. Por que os cantos de cima à direita estão em uma reta? Onde ela toca o chão?

> [!resposta] Ver a resolução
>
> **Onde estão os cantos.** O primeiro quadrado vai de 0 a 1. O segundo começa em 1, com lado $\frac{1}{2}$. O terceiro começa em $\frac{3}{2}$, com lado $\frac{1}{4}$. Os cantos de cima à direita:
>
> $$
> (1, 1) \qquad \left(\frac{3}{2}, \frac{1}{2}\right) \qquad \left(\frac{7}{4}, \frac{1}{4}\right)
> $$
>
> **Estão em uma reta?** Some as coordenadas: $1 + 1 = 2$, $\frac{3}{2} + \frac{1}{2} = 2$ e $\frac{7}{4} + \frac{1}{4} = 2$. Todos em $x + y = 2$.
>
> **Por quê.** Cada quadrado é o anterior reduzido à metade, sempre com o mesmo centro de homotetia. Um ponto e as suas imagens ficam alinhados com o centro.
>
> **O centro** é onde tudo acaba, no chão:
>
> $$
> x = 1 + \frac{1}{2} + \frac{1}{4} + \cdots = \frac{1}{1 - \frac{1}{2}} = 2
> $$
>
> A reta toca o chão em **$(2, 0)$**.
>
> Confira: em $x + y = 2$, com $y = 0$, $x = 2$.

## Errou algum? Volte aqui

- **1, 2, 3, 6, 8, 10, 11, 14, 15, 16, 17, 18 e 20:** [Homotetia](/conceitos/homotetia)
- **4, 7, 9 e 13:** [Semelhanças do plano](/conceitos/semelhancas-do-plano)
- **5, 12 e 19:** [Inversão em uma circunferência](/conceitos/inversao-em-uma-circunferencia)
