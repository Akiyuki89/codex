> [!analogia] O mapa do tesouro
>
> “Ande 3 passos para o leste e 4 para o norte.” Com um ponto de partida e dois números, você acha qualquer lugar. Todo exercício daqui é um mapa: marque os pontos no papel quadriculado **antes** da conta, e metade dos erros some.

```figura
titulo: Distância é Pitágoras
plano: -1.4 6.4 -1.4 5
altura: 250
controle: a 1 6 4 1
controle: b 1 4 3 1
leitura: distância = {raiz(a^2+b^2)}
segmento ambar: 0 0 a 0
segmento lilas: a 0 a b
segmento verde: 0 0 a b
ponto verde: 0 0
ponto verde: a b
```

## Fácil

**1.** Em que quadrante está $(-3, -8)$? E $(5, -2)$?

> [!resposta] Ver a resolução
>
> $(-3, -8)$: esquerda e embaixo, **3º**.
>
> $(5, -2)$: direita e embaixo, **4º**.

**2.** Qual é a distância entre $(1, 1)$ e $(6, 13)$?

> [!resposta] Ver a resolução
>
> Diferenças: 5 e 12.
>
> $\sqrt{25 + 144} = 13$

**3.** Ache o ponto médio entre $(-4, 6)$ e $(10, 2)$.

> [!resposta] Ver a resolução
>
> Média de cada coordenada: $(3, 4)$.

**4.** Ache o baricentro do triângulo $(0, 0)$, $(9, 3)$, $(3, 6)$.

> [!resposta] Ver a resolução
>
> Média dos três: $\left(\frac{12}{3}, \frac{9}{3}\right) = (4, 3)$.

**5.** Qual é o simétrico de $(3, -5)$ em relação à origem?

> [!resposta] Ver a resolução
>
> Do outro lado, à mesma distância: troque os dois sinais. $(-3, 5)$

## Médio

**6.** O triângulo $(0, 0)$, $(4, 0)$, $(2, 5)$ é isósceles?

> [!resposta] Ver a resolução
>
> Lados: $4$, $\sqrt{4 + 25} = \sqrt{29}$ e $\sqrt{4 + 25} = \sqrt{29}$.
>
> Dois iguais: **sim**.

**7.** Ache a área do triângulo $(1, 1)$, $(7, 2)$, $(3, 6)$.

> [!resposta] Ver a resolução
>
> A partir do primeiro: vetores $(6, 1)$ e $(2, 5)$.
>
> $\frac{\lvert 6 \cdot 5 - 1 \cdot 2 \rvert}{2} = 14$

**8.** $(1, 2)$, $(4, 8)$ e $(6, 12)$ estão alinhados?

> [!resposta] Ver a resolução
>
> Vetores $(3, 6)$ e $(5, 10)$: $3 \cdot 10 - 6 \cdot 5 = 0$.
>
> Área zero: **alinhados**.

**9.** Um ônibus vai de $(2, 1)$ a $(12, 21)$. Onde ele está depois de 30% do caminho?

> [!resposta] Ver a resolução
>
> $(2, 1) + 0,3 \cdot (10, 20) = (5, 7)$

**10.** Ache os pontos do eixo $x$ que estão a 5 de $(3, 4)$.

> [!resposta] Ver a resolução
>
> O ponto é $(x, 0)$: $(x - 3)^2 + 16 = 25$.
>
> $x - 3 = \pm 3$: $(0, 0)$ e $(6, 0)$.

## Difícil

**11.** Ache a área do polígono $(0, 0)$, $(5, 0)$, $(6, 4)$, $(2, 6)$, $(-1, 3)$ pelo cadarço.

> [!resposta] Ver a resolução
>
> Some $x_i y_{i+1} - x_{i+1}y_i$: $0 + 20 + 28 + 12 + 0 = 60$.
>
> Metade: **30**.

**12.** Que figura formam os pontos com distância até $(0, 0)$ igual ao dobro da distância até $(3, 0)$?

> [!resposta] Ver a resolução
>
> $x^2 + y^2 = 4\big((x - 3)^2 + y^2\big)$
>
> $3x^2 + 3y^2 - 24x + 36 = 0$, ou $(x - 4)^2 + y^2 = 4$.
>
> Uma **circunferência** de centro $(4, 0)$ e raio 2.

**13.** Prove que o ponto médio da hipotenusa fica à mesma distância dos três vértices.

> [!resposta] Ver a resolução
>
> Ponha o ângulo reto na origem: $(0, 0)$, $(a, 0)$, $(0, b)$.
>
> Meio da hipotenusa: $\left(\frac{a}{2}, \frac{b}{2}\right)$.
>
> Até a origem: $\frac{\sqrt{a^2 + b^2}}{2}$, que é **metade da hipotenusa**, a mesma distância até as outras duas pontas.

**14.** Um formigueiro está em $(0, 3)$ e o açúcar, em $(8, 3)$. A formiga precisa passar pelo eixo $x$ para beber água. Qual é o menor caminho?

> [!resposta] Ver a resolução
>
> Reflita o açúcar no eixo: $(8, -3)$.
>
> Toda ida até a água e depois ao açúcar mede o mesmo que ir até o reflexo. A linha reta é a menor.
>
> $\sqrt{64 + 36} = 10$, bebendo em $(4, 0)$.

**15.** Três vértices de um quadrado são $(1, 0)$, $(4, 1)$ e $(3, 4)$. Ache o quarto e a área.

> [!resposta] Ver a resolução
>
> De $(1, 0)$ a $(4, 1)$: $(3, 1)$. De $(4, 1)$ a $(3, 4)$: $(-1, 3)$. São perpendiculares e iguais.
>
> O quarto: $(1, 0) + (-1, 3) = (0, 3)$.
>
> Área: lado ao quadrado, $9 + 1 = 10$.

## Muito difícil

**16.** Prove que as três medianas de um triângulo se cruzam em um ponto só.

> [!resposta] Ver a resolução
>
> O meio de $BC$ é $\frac{B + C}{2}$. Ande $\frac{2}{3}$ do caminho de $A$ até lá: $\frac{1}{3}A + \frac{2}{3} \cdot \frac{B + C}{2} = \frac{A + B + C}{3}$.
>
> O resultado não muda se você trocar as letras.
>
> Então as três medianas passam por esse mesmo ponto: o baricentro.

**17.** Um triângulo equilátero pode ter os três vértices em pontos de coordenadas **inteiras**?

> [!resposta] Ver a resolução
>
> Pelo cadarço, a área com coordenadas inteiras é sempre inteiro ou metade de inteiro: **racional**.
>
> Mas a área do equilátero é $\frac{\sqrt{3}}{4}L^2$, e $L^2$ seria inteiro: **irracional**.
>
> Contradição: não pode.

**18.** Ache o ponto $P$ do eixo $x$ que deixa $PA + PB$ o menor possível, com $A = (1, 2)$ e $B = (7, 4)$.

> [!resposta] Ver a resolução
>
> Reflita $A$ no eixo: $A' = (1, -2)$. Agora $PA = PA'$.
>
> O caminho mais curto de $A'$ a $B$ é a reta: inclinação $\frac{6}{6} = 1$.
>
> Ela corta o eixo em $x = 3$. $P = (3, 0)$, com soma $\sqrt{72} \approx 8,49$.

**19.** Quatro casas ficam nos cantos de um quadrado de lado 1 km. Qual é a menor rede de estradas que liga todas? As diagonais somam 2,83 km. Dá para melhorar?

> [!resposta] Ver a resolução
>
> Ponha **dois** cruzamentos no meio, com ruas se encontrando a $120°$.
>
> Cada casa fica a $\frac{0,5}{\operatorname{sen} 60°} \approx 0,577$ do cruzamento, e o trecho central mede $1 - 2 \cdot 0,289 = 0,423$.
>
> Total: $4 \cdot 0,577 + 0,423 = 1 + \sqrt{3} \approx 2,73$ km.

**20.** De todos os pontos do plano, qual tem a menor soma dos **quadrados** das distâncias aos vértices de um triângulo?

> [!resposta] Ver a resolução
>
> Olhe só o $x$: $(x - a)^2 + (x - b)^2 + (x - c)^2 = 3x^2 - 2(a + b + c)x + \cdots$
>
> É uma parábola, com vértice em $x = \frac{a + b + c}{3}$. Com $y$ é igual.
>
> É o **baricentro**. Por isso a média é tão usada: ela deixa a soma dos erros ao quadrado no mínimo.

## Errou algum? Volte aqui

- **1:** [Pontos e coordenadas](/conceitos/pontos-e-coordenadas)
- **2, 6, 10, 15 e 19:** [Distância entre dois pontos](/conceitos/distancia-entre-dois-pontos)
- **3:** [Ponto médio](/conceitos/ponto-medio)
- **4, 16 e 20:** [Baricentro de um triângulo](/conceitos/baricentro-de-um-triangulo)
- **5, 14 e 18:** [Simétrico de um ponto](/conceitos/simetrico-de-um-ponto)
- **7 e 17:** [Área de triângulo por coordenadas](/conceitos/area-de-triangulo-por-coordenadas)
- **8:** [Três pontos alinhados](/conceitos/tres-pontos-alinhados)
- **9:** [Dividir um segmento em partes](/conceitos/dividir-um-segmento)
- **11:** [Área de um polígono por coordenadas](/conceitos/area-de-um-poligono-por-coordenadas)
- **12:** [Lugar geométrico](/conceitos/lugar-geometrico)
- **13:** [Provar teoremas com coordenadas](/conceitos/provar-teoremas-com-coordenadas)
