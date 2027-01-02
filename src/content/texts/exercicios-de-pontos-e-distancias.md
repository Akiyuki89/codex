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

## Um exercício feito do começo ao fim

Com as coordenadas dos cantos, dá para saber tudo de um triângulo: os lados, o tipo e a área. A ferramenta é quase sempre a diferença entre coordenadas.

Que tipo de triângulo é $A = (1, 2)$, $B = (4, 6)$ e $C = (8, 3)$? Qual é a área?

```conta
Os lados e o tipo
B - A = (3, 4) | quanto se anda de $A$ até $B$: chegada menos saída
AB = \sqrt{3^2 + 4^2} = \sqrt{25} = 5 | Pitágoras: a distância é a hipotenusa
C - B = (4, -3) \;\Rightarrow\; BC = 5 | o mesmo para o segundo lado: $16 + 9 = 25$
C - A = (7, 1) \;\Rightarrow\; AC = \sqrt{50} | e para o terceiro: $49 + 1 = 50$
AB = BC | dois lados iguais: é **isósceles**
25 + 25 = 50 | os dois quadrados menores somam o maior: é também **retângulo**
```

```conta
A área
\frac{5 \cdot 5}{2} = 12,5 | os lados de 5 formam o ângulo reto: um é a base, e o outro, a altura
1 \cdot 6 - 4 \cdot 2 = -2 | agora pelo cadarço, de $A$ a $B$
4 \cdot 3 - 8 \cdot 6 = -36 | de $B$ a $C$
8 \cdot 2 - 1 \cdot 3 = 13 | de $C$ de volta a $A$
\frac{\lvert -2 - 36 + 13 \rvert}{2} = \frac{25}{2} = 12,5 | some, tire o sinal e divida por 2: a mesma área
```

O sinal negativo da soma só diz que os pontos foram percorridos no sentido do relógio.

## Fácil

**1.** Em que quadrante está $(-3, -8)$? E $(5, -2)$?

> [!resposta] Ver a resolução
>
> O primeiro número diz esquerda ou direita. O segundo diz em cima ou embaixo.
>
> **$(-3, -8)$:** $-3$ é esquerda, e $-8$ é embaixo. É o **3º** quadrante.
>
> **$(5, -2)$:** $5$ é direita, e $-2$ é embaixo. É o **4º**.
>
> Os quadrantes são contados no anti-horário, a partir do canto de cima à direita: 1º em cima à direita, 2º em cima à esquerda, 3º embaixo à esquerda e 4º embaixo à direita.

**2.** Qual é a distância entre $(1, 1)$ e $(6, 13)$?

> [!resposta] Ver a resolução
>
> Veja quanto se anda em cada direção:
>
> Para o lado: $6 - 1 = 5$. Para cima: $13 - 1 = 12$.
>
> Esses são os dois catetos de um triângulo retângulo. A distância é a hipotenusa:
>
> $$
> \sqrt{5^2 + 12^2} = \sqrt{25 + 144} = \sqrt{169} = 13
> $$
>
> A distância é **13**.
>
> Ela tem de ser maior que 12 e menor que $5 + 12 = 17$. Está.

**3.** Ache o ponto médio entre $(-4, 6)$ e $(10, 2)$.

> [!resposta] Ver a resolução
>
> O meio é a média, em cada coordenada separada:
>
> $$
> x = \frac{-4 + 10}{2} = \frac{6}{2} = 3
> $$
>
> $$
> y = \frac{6 + 2}{2} = \frac{8}{2} = 4
> $$
>
> O ponto médio é **$(3, 4)$**.
>
> Confira: de $-4$ a $3$ são 7, e de $3$ a $10$ também são 7.

**4.** Ache o baricentro do triângulo $(0, 0)$, $(9, 3)$, $(3, 6)$.

> [!resposta] Ver a resolução
>
> O baricentro é a média dos três cantos:
>
> $$
> x = \frac{0 + 9 + 3}{3} = \frac{12}{3} = 4
> $$
>
> $$
> y = \frac{0 + 3 + 6}{3} = \frac{9}{3} = 3
> $$
>
> É o ponto **$(4, 3)$**. Nele, um triângulo de papelão se equilibra na ponta de um lápis.
>
> Dividir por 2 é o engano mais comum. São três pontos, então divida por 3.

**5.** Qual é o simétrico de $(3, -5)$ em relação à origem?

> [!resposta] Ver a resolução
>
> O simétrico em relação à origem fica do outro lado dela, na mesma distância. É andar o mesmo tanto no sentido contrário: troque os dois sinais.
>
> $$
> (3, -5) \to (-3, 5)
> $$
>
> Confira: o ponto médio entre os dois é $\left(\frac{3 - 3}{2}, \frac{-5 + 5}{2}\right) = (0, 0)$, a própria origem.

## Médio

**6.** O triângulo $(0, 0)$, $(4, 0)$, $(2, 5)$ é isósceles?

> [!resposta] Ver a resolução
>
> Isósceles tem dois lados iguais. Meça os três.
>
> De $(0, 0)$ a $(4, 0)$: está deitado, mede **4**.
>
> De $(0, 0)$ a $(2, 5)$:
>
> $$
> \sqrt{2^2 + 5^2} = \sqrt{29}
> $$
>
> De $(4, 0)$ a $(2, 5)$, com diferenças $-2$ e $5$:
>
> $$
> \sqrt{(-2)^2 + 5^2} = \sqrt{29}
> $$
>
> Dois iguais: **sim**, é isósceles.
>
> Confira no desenho: a ponta de cima está em $x = 2$, bem no meio da base, que vai de 0 a 4.

**7.** Ache a área do triângulo $(1, 1)$, $(7, 2)$, $(3, 6)$.

> [!resposta] Ver a resolução
>
> Escolha um canto e ache os dois vetores que saem dele. De $(1, 1)$:
>
> Até $(7, 2)$: $(6, 1)$. Até $(3, 6)$: $(2, 5)$.
>
> Multiplique em cruz e subtraia. Isso dá a área do paralelogramo:
>
> $$
> 6 \cdot 5 - 1 \cdot 2 = 28
> $$
>
> O triângulo é a metade:
>
> $$
> \frac{28}{2} = 14
> $$
>
> A área é **14**.
>
> Confira pelo cadarço: $1 \cdot 2 - 7 \cdot 1 = -5$, $7 \cdot 6 - 3 \cdot 2 = 36$ e $3 \cdot 1 - 1 \cdot 6 = -3$. Somam 28, e a metade é 14.

**8.** $(1, 2)$, $(4, 8)$ e $(6, 12)$ estão alinhados?

> [!resposta] Ver a resolução
>
> Três pontos alinhados formam um “triângulo” sem área. Saindo de $(1, 2)$:
>
> Até $(4, 8)$: $(3, 6)$. Até $(6, 12)$: $(5, 10)$.
>
> $$
> 3 \cdot 10 - 6 \cdot 5 = 30 - 30 = 0
> $$
>
> Área zero: estão **alinhados**.
>
> Confira pela inclinação: $\frac{6}{3} = 2$ e $\frac{10}{5} = 2$. É a reta $y = 2x$.

**9.** Um ônibus vai de $(2, 1)$ a $(12, 21)$. Onde ele está depois de 30% do caminho?

> [!resposta] Ver a resolução
>
> O caminho todo é chegada menos saída:
>
> $$
> (12 - 2,\ 21 - 1) = (10, 20)
> $$
>
> Ele andou 30% disso:
>
> $$
> 0,3 \cdot (10, 20) = (3, 6)
> $$
>
> Some ao ponto de partida:
>
> $$
> (2 + 3,\ 1 + 6) = (5, 7)
> $$
>
> Ele está em **$(5, 7)$**.
>
> Cuidado: $0,3$ vezes a chegada não serve, porque o ônibus não saiu da origem.

**10.** Ache os pontos do eixo $x$ que estão a 5 de $(3, 4)$.

> [!resposta] Ver a resolução
>
> Um ponto do eixo $x$ tem altura zero: é $(x, 0)$. A distância até $(3, 4)$ é 5. Eleve ao quadrado, para sumir com a raiz:
>
> $$
> (x - 3)^2 + (0 - 4)^2 = 25
> $$
>
> $$
> (x - 3)^2 = 25 - 16 = 9
> $$
>
> Um quadrado igual a 9 tem duas saídas, $3$ e $-3$:
>
> $$
> x - 3 = 3 \;\Rightarrow\; x = 6
> $$
>
> $$
> x - 3 = -3 \;\Rightarrow\; x = 0
> $$
>
> São **$(0, 0)$** e **$(6, 0)$**.
>
> Confira: nos dois, as diferenças são 3 e 4, e a distância, 5.

## Difícil

**11.** Ache a área do polígono $(0, 0)$, $(5, 0)$, $(6, 4)$, $(2, 6)$, $(-1, 3)$ pelo cadarço.

> [!resposta] Ver a resolução
>
> No cadarço, percorra os cantos em ordem e, em cada lado, faça a cruz: $x_1y_2 - x_2y_1$.
>
> De $(0, 0)$ a $(5, 0)$: $0 - 0 = 0$.
>
> De $(5, 0)$ a $(6, 4)$: $5 \cdot 4 - 6 \cdot 0 = 20$.
>
> De $(6, 4)$ a $(2, 6)$: $6 \cdot 6 - 2 \cdot 4 = 28$.
>
> De $(2, 6)$ a $(-1, 3)$: $2 \cdot 3 - (-1) \cdot 6 = 12$.
>
> De $(-1, 3)$ de volta a $(0, 0)$: $0 - 0 = 0$.
>
> Some e divida por 2:
>
> $$
> \frac{0 + 20 + 28 + 12 + 0}{2} = \frac{60}{2} = 30
> $$
>
> A área é **30**.
>
> Confira o tamanho: a figura cabe em um retângulo de 7 por 6, com área 42.

**12.** Que figura formam os pontos com distância até $(0, 0)$ igual ao dobro da distância até $(3, 0)$?

> [!resposta] Ver a resolução
>
> Escreva a regra. A distância até a origem é o dobro da distância até $(3, 0)$:
>
> $$
> \sqrt{x^2 + y^2} = 2\sqrt{(x - 3)^2 + y^2}
> $$
>
> Eleve ao quadrado. O 2 vira 4:
>
> $$
> x^2 + y^2 = 4(x^2 - 6x + 9 + y^2)
> $$
>
> Passe tudo para um lado:
>
> $$
> 3x^2 + 3y^2 - 24x + 36 = 0
> $$
>
> Divida por 3 e complete o quadrado, com $x^2 - 8x + 16 = (x - 4)^2$:
>
> $$
> x^2 - 8x + y^2 = -12
> $$
>
> $$
> (x - 4)^2 + y^2 = 4
> $$
>
> É uma **circunferência** de centro $(4, 0)$ e raio 2.
>
> Confira com o ponto $(2, 0)$, que está nela: até a origem, 2. Até $(3, 0)$, 1. O dobro.

**13.** Prove que o ponto médio da hipotenusa fica à mesma distância dos três vértices.

> [!resposta] Ver a resolução
>
> Escolha bem os eixos: ponha o ângulo reto na origem e os catetos em cima deles. Os cantos ficam $(0, 0)$, $(a, 0)$ e $(0, b)$.
>
> **O meio da hipotenusa:**
>
> $$
> M = \left(\frac{a}{2}, \frac{b}{2}\right)
> $$
>
> **Até a origem:**
>
> $$
> \sqrt{\frac{a^2}{4} + \frac{b^2}{4}} = \frac{\sqrt{a^2 + b^2}}{2}
> $$
>
> **Até $(a, 0)$:** as diferenças são $\frac{a}{2}$ e $\frac{b}{2}$. Dá o mesmo.
>
> **Até $(0, b)$:** também $\frac{a}{2}$ e $\frac{b}{2}$. O mesmo.
>
> As três são iguais, e valem **metade da hipotenusa**. Está provado.
>
> Confira com catetos 6 e 8: $M = (3, 4)$, a 5 dos três cantos. A hipotenusa é 10.
>
> Por isso todo triângulo retângulo cabe em meio círculo.

**14.** Um formigueiro está em $(0, 3)$ e o açúcar, em $(8, 3)$. A formiga precisa passar pelo eixo $x$ para beber água. Qual é o menor caminho?

> [!resposta] Ver a resolução
>
> O caminho tem um bico na água. O truque é esticá-lo.
>
> **Reflita o açúcar** no eixo $x$, como em um espelho: $(8, 3)$ vira $(8, -3)$.
>
> Da água até o açúcar e da água até o reflexo é a mesma distância. Então todo caminho “formigueiro, água, açúcar” mede o mesmo que “formigueiro, água, reflexo”.
>
> Esse segundo não precisa de bico. O menor é a **linha reta** de $(0, 3)$ a $(8, -3)$:
>
> $$
> \sqrt{8^2 + 6^2} = \sqrt{100} = 10
> $$
>
> **Onde ela bebe?** A reta desce 6 em 8. Para descer os 3 primeiros, anda 4: o ponto é $(4, 0)$.
>
> Confira: de $(0, 3)$ a $(4, 0)$ são 5, e de $(4, 0)$ a $(8, 3)$, mais 5. Bebendo em $(0, 0)$, seriam $3 + \sqrt{73} \approx 11,5$.

**15.** Três vértices de um quadrado são $(1, 0)$, $(4, 1)$ e $(3, 4)$. Ache o quarto e a área.

> [!resposta] Ver a resolução
>
> Veja os lados que os três pontos já formam.
>
> De $(1, 0)$ a $(4, 1)$: $(3, 1)$.
>
> De $(4, 1)$ a $(3, 4)$: $(-1, 3)$.
>
> **São lados do quadrado?** O produto escalar é $-3 + 3 = 0$, então são perpendiculares. E os dois medem $\sqrt{10}$. Sim, e o canto entre eles é $(4, 1)$.
>
> **O quarto canto.** O lado que sai de $(1, 0)$ é igual e paralelo ao que sai de $(4, 1)$:
>
> $$
> (1, 0) + (-1, 3) = (0, 3)
> $$
>
> **A área** é o lado ao quadrado:
>
> $$
> 3^2 + 1^2 = 10
> $$
>
> O canto é **$(0, 3)$**, e a área, **10**.
>
> Confira: as diagonais têm o mesmo meio. De $(1, 0)$ a $(3, 4)$: $(2, 2)$. De $(4, 1)$ a $(0, 3)$: $(2, 2)$.

## Muito difícil

**16.** Prove que as três medianas de um triângulo se cruzam em um ponto só.

> [!resposta] Ver a resolução
>
> A **mediana** liga um canto ao meio do lado oposto. Use os pontos como vetores.
>
> **O meio de $BC$:**
>
> $$
> M = \frac{B + C}{2}
> $$
>
> **Ande $\frac{2}{3}$ do caminho** de $A$ até $M$. Sobra $\frac{1}{3}$ de $A$ na mistura:
>
> $$
> \frac{1}{3}A + \frac{2}{3} \cdot \frac{B + C}{2} = \frac{A + B + C}{3}
> $$
>
> **Repita a partir de $B$**, indo ao meio de $AC$. É a mesma conta com as letras trocadas:
>
> $$
> \frac{1}{3}B + \frac{2}{3} \cdot \frac{A + C}{2} = \frac{A + B + C}{3}
> $$
>
> E a partir de $C$, igual. O resultado não muda, porque a soma não depende da ordem das letras.
>
> As três medianas passam por esse mesmo ponto. Está provado: é o **baricentro**.
>
> De brinde, ele divide cada mediana em 2 para 1, contando do canto.
>
> Confira com $(0, 0)$, $(6, 0)$ e $(0, 6)$: o baricentro é $(2, 2)$. O meio do lado oposto à origem é $(3, 3)$, e $\frac{2}{3}$ dele é $(2, 2)$.

**17.** Um triângulo equilátero pode ter os três vértices em pontos de coordenadas **inteiras**?

> [!resposta] Ver a resolução
>
> Suponha que sim, e veja se algo dá errado. Calcule a área de dois jeitos.
>
> **Pelo cadarço.** Com coordenadas inteiras, só há multiplicação e subtração de inteiros, e uma divisão por 2. A área é um inteiro ou metade de um inteiro: um número **racional**.
>
> **Pela fórmula do equilátero**, de lado $L$:
>
> $$
> \frac{\sqrt{3}}{4}L^2
> $$
>
> $L^2$ é a soma dos quadrados de dois inteiros: é um inteiro positivo. Mas $\sqrt{3}$ é irracional, e irracional vezes um racional diferente de zero continua **irracional**.
>
> A mesma área não pode ser as duas coisas. É uma contradição: **não pode**.
>
> Dá para chegar perto. $(0, 0)$, $(8, 0)$ e $(4, 7)$ tem lados 8, $8,06$ e $8,06$. Exato, nunca.

**18.** Ache o ponto $P$ do eixo $x$ que deixa $PA + PB$ o menor possível, com $A = (1, 2)$ e $B = (7, 4)$.

> [!resposta] Ver a resolução
>
> **Reflita $A$** no eixo $x$: $A' = (1, -2)$. De qualquer ponto $P$ do eixo, a distância até $A$ é igual à distância até $A'$. Então:
>
> $$
> PA + PB = PA' + PB
> $$
>
> $A'$ e $B$ estão em lados opostos do eixo. O menor caminho entre eles é a **reta**.
>
> **A inclinação**, de $(1, -2)$ a $(7, 4)$:
>
> $$
> \frac{4 - (-2)}{7 - 1} = \frac{6}{6} = 1
> $$
>
> **Onde ela corta o eixo?** Subindo 2 a partir de $-2$, com inclinação 1, anda 2: $x = 3$.
>
> $$
> P = (3, 0)
> $$
>
> A soma é a distância de $A'$ a $B$: $\sqrt{36 + 36} = \sqrt{72} \approx 8,49$.
>
> Confira: $PA = \sqrt{4 + 4} \approx 2,83$ e $PB = \sqrt{16 + 16} \approx 5,66$. Somam $8,49$.

**19.** Quatro casas ficam nos cantos de um quadrado de lado 1 km. Qual é a menor rede de estradas que liga todas? As diagonais somam 2,83 km. Dá para melhorar?

> [!resposta] Ver a resolução
>
> As diagonais se cruzam no centro, em um cruzamento de 4 ruas a $90°$. Dá para economizar com **dois** cruzamentos de 3 ruas, a $120°$ cada.
>
> **O desenho.** Um trecho central deitado. De cada ponta dele saem duas ruas para as duas casas daquele lado.
>
> **As ruas das casas.** Cada casa está $0,5$ km acima ou abaixo do trecho central. A rua faz $60°$ com a horizontal:
>
> $$
> \frac{0,5}{\sen 60°} \approx \frac{0,5}{0,866} \approx 0,577 \text{ km}
> $$
>
> **O trecho central.** Na horizontal, cada rua ocupa $\frac{0,5}{\tg 60°} \approx 0,289$. Tire os dois lados:
>
> $$
> 1 - 2 \cdot 0,289 \approx 0,423 \text{ km}
> $$
>
> **O total:**
>
> $$
> 4 \cdot 0,577 + 0,423 \approx 2,73 \text{ km}
> $$
>
> O valor exato é $1 + \sqrt{3}$. São 100 metros a menos que as diagonais, com $2,83$.
>
> Bolhas de sabão entre quatro pinos formam esse mesmo desenho.

**20.** De todos os pontos do plano, qual tem a menor soma dos **quadrados** das distâncias aos vértices de um triângulo?

> [!resposta] Ver a resolução
>
> Chame de $a$, $b$ e $c$ as coordenadas $x$ dos três cantos, e olhe primeiro a parte do $x$. Distância ao quadrado soma a parte do $x$ com a do $y$, e as duas podem ser tratadas separadas.
>
> $$
> (x - a)^2 + (x - b)^2 + (x - c)^2
> $$
>
> Abra e junte:
>
> $$
> 3x^2 - 2(a + b + c)x + (a^2 + b^2 + c^2)
> $$
>
> É uma parábola para cima. O menor valor está no vértice:
>
> $$
> x = \frac{2(a + b + c)}{2 \cdot 3} = \frac{a + b + c}{3}
> $$
>
> É a **média** dos três. Com o $y$ a conta é a mesma.
>
> O ponto é o **baricentro**.
>
> Confira em uma linha só, com $1$, $2$ e $6$. A média é 3, e a soma dos quadrados é $4 + 1 + 9 = 14$. Com $x = 2$, seria $1 + 0 + 16 = 17$.
>
> Por isso a média é tão usada: ela deixa a soma dos erros ao quadrado no mínimo.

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
