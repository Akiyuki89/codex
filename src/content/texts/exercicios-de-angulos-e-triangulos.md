> [!analogia] O detetive e as pistas
>
> Um triângulo tem 6 informações: 3 lados e 3 ângulos. O exercício dá algumas, e você descobre as outras. Pergunte: **tem ângulo reto?** Se tem, use Pitágoras, seno, cosseno e tangente. Se não tem, use a lei dos senos ou a dos cossenos.

```figura
titulo: Os nomes usados na lista
plano: -0.6 5 -0.7 3.6
altura: 240
eixos: nenhum
poligono verde: 0 0 4 0 4 3
segmento neutro: 3.7 0 3.7 0.3
segmento neutro: 3.7 0.3 4 0.3
texto: 2 -0.4 | adjacente a θ
texto: 4.5 1.5 | oposto
texto: 1.5 1.75 | hipotenusa
texto: 0.75 0.22 | θ
```

## Um exercício feito do começo ao fim

Em triângulo sem ângulo reto, este é o roteiro: a lei dos cossenos acha o lado que falta, e depois ela mesma, ao contrário, acha um ângulo.

Dois lados medem 6 e 10, com $120°$ entre eles. Ache o terceiro lado e o ângulo de frente para o lado 6.

```conta
O terceiro lado, $c$
c^2 = 6^2 + 10^2 - 2 \cdot 6 \cdot 10 \cdot \cos 120° | lei dos cossenos: temos dois lados e o ângulo entre eles
c^2 = 36 + 100 - 120 \cdot \left(-\frac{1}{2}\right) | $\cos 120° = -\frac{1}{2}$, porque o ângulo passa de $90°$
c^2 = 136 + 60 = 196 | menos com menos dá mais: $-120 \cdot \left(-\frac{1}{2}\right) = 60$
c = \sqrt{196} = 14 | a raiz desfaz o quadrado, e medida é positiva
```

```conta
O ângulo $\theta$ de frente para o 6
6^2 = 10^2 + 14^2 - 2 \cdot 10 \cdot 14 \cdot \cos \theta | a mesma lei, agora com o 6 no lugar do lado de frente
36 = 296 - 280\cos \theta | $100 + 196 = 296$ e $2 \cdot 10 \cdot 14 = 280$
280\cos \theta = 260 | passe o cosseno para a esquerda e o 36 para a direita
\cos \theta = \frac{260}{280} \approx 0,9286 | divida os dois lados por 280
\theta \approx 21,8° | o arco cosseno diz que ângulo tem esse cosseno
```

Confira o desenho com a soma dos ângulos. O que sobra para o terceiro é $180 - 120 - 21,8 = 38,2°$. O maior ângulo, $120°$, está de frente para o maior lado, 14, e o menor, de frente para o 6. Tudo no lugar.

## Fácil

**1.** Dois ângulos de um triângulo medem $47°$ e $68°$. E o terceiro?

> [!resposta] Ver a resolução
>
> Em qualquer triângulo, os três ângulos somam $180°$. Some os dois que você tem:
>
> $$
> 47° + 68° = 115°
> $$
>
> O terceiro é o que falta para $180°$:
>
> $$
> 180° - 115° = 65°
> $$
>
> Confira: $47 + 68 + 65 = 180$.

**2.** Um retângulo tem 9 cm por 12 cm. Quanto mede a diagonal?

> [!resposta] Ver a resolução
>
> A diagonal corta o retângulo em dois triângulos com ângulo reto. Os lados 9 e 12 são os catetos, e a diagonal $d$ é a hipotenusa, o lado de frente para os $90°$.
>
> Pitágoras:
>
> $$
> d^2 = 9^2 + 12^2
> $$
>
> $$
> d^2 = 81 + 144 = 225
> $$
>
> Tire a raiz, porque queremos $d$ e não $d^2$:
>
> $$
> d = \sqrt{225} = 15 \text{ cm}
> $$
>
> Confira: $15 \cdot 15 = 225$. E 15 é maior que 12 e menor que $9 + 12$, como uma diagonal tem de ser.

**3.** Em um triângulo de lados 8, 15 e 17, quanto valem o seno, o cosseno e a tangente do ângulo de frente para o 8?

> [!resposta] Ver a resolução
>
> Primeiro veja se há ângulo reto: $8^2 + 15^2 = 64 + 225 = 289$, e $17^2 = 289$. Há, e o 17 é a hipotenusa.
>
> Para o ângulo de frente para o 8: o **oposto** é 8, e o cateto encostado nele, o **adjacente**, é 15.
>
> $$
> \sen \theta = \frac{\text{oposto}}{\text{hipotenusa}} = \frac{8}{17}
> $$
>
> $$
> \cos \theta = \frac{\text{adjacente}}{\text{hipotenusa}} = \frac{15}{17}
> $$
>
> $$
> \tg \theta = \frac{\text{oposto}}{\text{adjacente}} = \frac{8}{15}
> $$
>
> Confira: a tangente é o seno dividido pelo cosseno, e $\frac{8}{17} \div \frac{15}{17} = \frac{8}{15}$.

**4.** Uma pessoa de 1,80 m faz sombra de 1,20 m. No mesmo instante, um poste faz sombra de 4 m. Qual é a altura do poste?

> [!resposta] Ver a resolução
>
> O sol bate com a mesma inclinação nos dois. A pessoa com a sombra dela e o poste com a sombra dele formam triângulos **semelhantes**: mesma forma, tamanhos diferentes. Então altura dividida por sombra dá o mesmo número nos dois.
>
> $$
> \frac{1,8}{1,2} = \frac{h}{4}
> $$
>
> Faça a divisão da esquerda:
>
> $$
> 1,5 = \frac{h}{4}
> $$
>
> O 4 divide o $h$. Multiplique os dois lados por 4:
>
> $$
> h = 1,5 \cdot 4 = 6 \text{ m}
> $$
>
> Confira: a altura é 1,5 vez a sombra nos dois. $1,2 \cdot 1,5 = 1,8$ e $4 \cdot 1,5 = 6$.

**5.** Uma escada de 6 m está encostada na parede e faz $60°$ com o chão. A que altura ela chega? Use $\operatorname{sen} 60° \approx 0,87$.

> [!resposta] Ver a resolução
>
> A parede, o chão e a escada formam um triângulo com ângulo reto no canto. A escada é a hipotenusa, 6 m. A altura está de **frente** para os $60°$: é o oposto.
>
> Quem junta oposto e hipotenusa é o seno:
>
> $$
> \sen 60° = \frac{h}{6}
> $$
>
> Multiplique os dois lados por 6:
>
> $$
> h = 6 \cdot \sen 60° \approx 6 \cdot 0,87 \approx 5,2 \text{ m}
> $$
>
> Confira com o bom senso: a altura tem de ser menor que a escada. $5,2 < 6$.

## Médio

**6.** Os lados 10, 24 e 26 formam um triângulo retângulo? E 9, 10 e 14?

> [!resposta] Ver a resolução
>
> Se há ângulo reto, o **maior** lado ao quadrado é igual à soma dos quadrados dos outros dois. Se não bate, não há.
>
> **10, 24 e 26:**
>
> $$
> 10^2 + 24^2 = 100 + 576 = 676
> $$
>
> $$
> 26^2 = 676
> $$
>
> Iguais: **é** retângulo.
>
> **9, 10 e 14:**
>
> $$
> 9^2 + 10^2 = 81 + 100 = 181
> $$
>
> $$
> 14^2 = 196
> $$
>
> Diferentes: **não é** retângulo. Como 196 passou de 181, o maior ângulo é um pouco mais aberto que $90°$.

**7.** Uma rampa sobe 1 m em 12 m de avanço horizontal. Qual é o ângulo dela, aproximadamente?

> [!resposta] Ver a resolução
>
> Subir 1 é o lado **oposto** ao ângulo. Avançar 12 é o **adjacente**. Quem junta os dois é a tangente:
>
> $$
> \tg \theta = \frac{1}{12} \approx 0,083
> $$
>
> Queremos o ângulo, e não a tangente. O arco tangente faz o caminho de volta:
>
> $$
> \theta = \arctg 0,083 \approx 4,8°
> $$
>
> Confira com um ângulo conhecido: com $45°$, subiria 12 em 12. Aqui sobe 1 em 12, então o ângulo tem de ser bem pequeno.

**8.** Um triângulo equilátero tem lado 8. Qual é a altura e qual é a área?

> [!resposta] Ver a resolução
>
> A altura cai no meio da base e corta o triângulo em dois iguais. Cada metade tem ângulo reto, hipotenusa 8 e um cateto $\frac{8}{2} = 4$.
>
> Pitágoras na metade:
>
> $$
> h^2 + 4^2 = 8^2
> $$
>
> $$
> h^2 = 64 - 16 = 48
> $$
>
> Tire a raiz, lembrando que $48 = 16 \cdot 3$:
>
> $$
> h = \sqrt{16 \cdot 3} = 4\sqrt{3} \approx 6,93
> $$
>
> Área é base vezes altura, dividido por 2:
>
> $$
> \frac{8 \cdot 4\sqrt{3}}{2} = 16\sqrt{3} \approx 27,71
> $$
>
> Confira por outro caminho: $h = 8 \cdot \sen 60° \approx 8 \cdot 0,866 = 6,93$.

**9.** Em um triângulo, $A = 40°$, $B = 75°$ e $a = 12$. Quanto mede $b$? Use $\operatorname{sen} 40° \approx 0,643$ e $\operatorname{sen} 75° \approx 0,966$.

> [!resposta] Ver a resolução
>
> Não há ângulo reto. Temos um lado com o ângulo de frente para ele ($a$ e $A$) e queremos outro lado, com o ângulo $B$ conhecido. É a **lei dos senos**:
>
> $$
> \frac{a}{\sen A} = \frac{b}{\sen B}
> $$
>
> Troque pelos números:
>
> $$
> \frac{12}{0,643} = \frac{b}{0,966}
> $$
>
> Faça a divisão da esquerda:
>
> $$
> 18,66 \approx \frac{b}{0,966}
> $$
>
> Multiplique os dois lados por $0,966$:
>
> $$
> b \approx 18,66 \cdot 0,966 \approx 18,0
> $$
>
> Confira: $75°$ é maior que $40°$, então $b$ tem de ser maior que $a$. $18 > 12$.

**10.** Dois lados medem 5 e 8, com $60°$ entre eles. Quanto mede o terceiro?

> [!resposta] Ver a resolução
>
> Temos dois lados e o ângulo **entre** eles. É a lei dos cossenos:
>
> $$
> c^2 = a^2 + b^2 - 2ab\cos C
> $$
>
> Troque pelos números. $\cos 60° = 0,5$:
>
> $$
> c^2 = 5^2 + 8^2 - 2 \cdot 5 \cdot 8 \cdot 0,5
> $$
>
> $5^2 = 25$, $8^2 = 64$ e $2 \cdot 5 \cdot 8 \cdot 0,5 = 40$:
>
> $$
> c^2 = 25 + 64 - 40 = 49
> $$
>
> $$
> c = \sqrt{49} = 7
> $$
>
> Confira: 7 fica entre $8 - 5 = 3$ e $8 + 5 = 13$, como todo terceiro lado. Com $90°$ daria $\sqrt{89} \approx 9,4$, e com $60°$, mais fechado, dá menos.

## Difícil

**11.** De um ponto, você vê o topo de um prédio a $30°$. Andando 40 m na direção dele, vê a $60°$. Qual é a altura do prédio?

> [!resposta] Ver a resolução
>
> Chame de $P$ o primeiro ponto, de $Q$ o segundo e de $T$ o topo. Veja o triângulo $PQT$.
>
> Em $P$, o ângulo é $30°$. Em $Q$, o ângulo que olha para o prédio é $60°$. O de dentro do triângulo é o resto da meia volta:
>
> $$
> 180° - 60° = 120°
> $$
>
> Em $T$ sobra o que falta para $180°$:
>
> $$
> 180° - 30° - 120° = 30°
> $$
>
> Há dois ângulos de $30°$, então os lados de frente para eles são iguais. De frente para $T$ está $PQ = 40$. De frente para $P$ está $QT$. Logo, $QT = 40$ m.
>
> Agora use o triângulo retângulo com hipotenusa $QT$. A altura é o oposto aos $60°$:
>
> $$
> h = 40 \cdot \sen 60° = 40 \cdot \frac{\sqrt{3}}{2} = 20\sqrt{3} \approx 34,6 \text{ m}
> $$
>
> Confira pelas distâncias no chão. De $Q$ ao prédio: $40 \cdot \cos 60° = 20$ m. De $P$: $20 + 40 = 60$ m. Daí $\frac{34,6}{60} \approx 0,577$, que é a tangente de $30°$.

**12.** Os lados de um terreno medem 13, 14 e 15 m. Qual é a área?

> [!resposta] Ver a resolução
>
> Só há lados, nenhum ângulo nem altura. A fórmula de Heron foi feita para isso. Comece pela metade do perímetro:
>
> $$
> s = \frac{13 + 14 + 15}{2} = \frac{42}{2} = 21
> $$
>
> Tire cada lado de $s$: $21 - 13 = 8$, $21 - 14 = 7$ e $21 - 15 = 6$.
>
> Multiplique tudo e tire a raiz:
>
> $$
> \sqrt{21 \cdot 8 \cdot 7 \cdot 6} = \sqrt{7056} = 84 \text{ m}^2
> $$
>
> Para achar a raiz sem calculadora, separe em fatores: $21 \cdot 7 = 3 \cdot 7^2$ e $8 \cdot 6 = 3 \cdot 4^2$. Juntos: $3^2 \cdot 7^2 \cdot 4^2$, com raiz $3 \cdot 7 \cdot 4 = 84$.
>
> Confira por outro caminho. Com base 14, a altura seria $\frac{2 \cdot 84}{14} = 12$. Ela parte a base em 5 e 9, e de fato $5^2 + 12^2 = 13^2$ e $9^2 + 12^2 = 15^2$.

**13.** Um triângulo tem lados 7, 5 e 3. Qual é o maior ângulo?

> [!resposta] Ver a resolução
>
> O maior ângulo fica de frente para o maior lado, que é 7. Escreva a lei dos cossenos com o 7 sozinho:
>
> $$
> 7^2 = 5^2 + 3^2 - 2 \cdot 5 \cdot 3 \cdot \cos \theta
> $$
>
> $$
> 49 = 34 - 30\cos \theta
> $$
>
> Isole o cosseno. Passe o 34:
>
> $$
> 15 = -30\cos \theta
> $$
>
> Divida por $-30$:
>
> $$
> \cos \theta = -\frac{15}{30} = -\frac{1}{2}
> $$
>
> O ângulo entre $0°$ e $180°$ com esse cosseno é $120°$.
>
> O sinal negativo já avisava que o ângulo passava de $90°$. Confira: $5^2 + 3^2 = 34$ é menor que $49$, o que só acontece com ângulo obtuso.

**14.** Um barco vai 10 km para o leste e depois 10 km em uma direção que faz $60°$ para a esquerda da primeira. A que distância está do começo?

> [!resposta] Ver a resolução
>
> Cuidado com o ângulo. Os $60°$ são o quanto o barco **virou**, medido a partir da direção em que ele já ia. Dentro do triângulo fica o resto da meia volta:
>
> $$
> 180° - 60° = 120°
> $$
>
> Agora há dois lados, 10 e 10, e o ângulo entre eles. Lei dos cossenos, com $\cos 120° = -\frac{1}{2}$:
>
> $$
> d^2 = 10^2 + 10^2 - 2 \cdot 10 \cdot 10 \cdot \left(-\frac{1}{2}\right)
> $$
>
> Menos com menos dá mais:
>
> $$
> d^2 = 100 + 100 + 100 = 300
> $$
>
> $$
> d = \sqrt{100 \cdot 3} = 10\sqrt{3} \approx 17,3 \text{ km}
> $$
>
> Confira somando os avanços. Para o leste: $10 + 10 \cdot 0,5 = 15$. Para o norte: $10 \cdot 0,866 = 8,66$. Pitágoras: $\sqrt{225 + 75} = \sqrt{300}$. Bateu.
>
> Quem usa os $60°$ direto acha 10 km, que é o erro mais comum aqui.

**15.** Em um triângulo retângulo, $\tg \theta = 2$. Sem achar o ângulo, calcule $\operatorname{sen} \theta$.

> [!resposta] Ver a resolução
>
> A tangente é o oposto dividido pelo adjacente. Para dar 2, desenhe o triângulo com oposto 2 e adjacente 1. Qualquer outro com essa tangente é uma cópia maior ou menor, com os mesmos ângulos.
>
> Falta a hipotenusa. Pitágoras:
>
> $$
> \sqrt{2^2 + 1^2} = \sqrt{5}
> $$
>
> Seno é o oposto dividido pela hipotenusa:
>
> $$
> \sen \theta = \frac{2}{\sqrt{5}}
> $$
>
> Para tirar a raiz de baixo, multiplique em cima e embaixo por $\sqrt{5}$:
>
> $$
> \frac{2 \cdot \sqrt{5}}{\sqrt{5} \cdot \sqrt{5}} = \frac{2\sqrt{5}}{5} \approx 0,894
> $$
>
> Confira: $\cos \theta = \frac{1}{\sqrt{5}}$, e $\sen^2 \theta + \cos^2 \theta = \frac{4}{5} + \frac{1}{5} = 1$.

## Muito difícil

**16.** Um avião a 3 km de altura vê uma pista com ângulo de depressão de $10°$. Quanto falta na horizontal? Quanto ele precisa voar, descendo reto? Use $\tg 10° \approx 0,176$ e $\operatorname{sen} 10° \approx 0,174$.

> [!resposta] Ver a resolução
>
> Depressão é o ângulo contado da horizontal para **baixo**. Desenhe: a altura, 3 km, fica de frente para os $10°$, e a distância no chão fica ao lado deles.
>
> **Horizontal, $x$.** Oposto e adjacente pedem a tangente:
>
> $$
> \tg 10° = \frac{3}{x}
> $$
>
> O $x$ está embaixo. Multiplique por $x$ e divida por $\tg 10°$:
>
> $$
> x = \frac{3}{0,176} \approx 17,0 \text{ km}
> $$
>
> **Caminho no ar, $d$.** É a hipotenusa. Oposto e hipotenusa pedem o seno:
>
> $$
> \sen 10° = \frac{3}{d} \quad \Rightarrow \quad d = \frac{3}{0,174} \approx 17,2 \text{ km}
> $$
>
> Com o seno mais preciso, $0,1736$, dá $17,3$ km.
>
> Confira com Pitágoras: $\sqrt{17^2 + 3^2} = \sqrt{298} \approx 17,3$. Quase igual ao chão: com ângulo pequeno, a hipotenusa cola no cateto.

**17.** $A = 30°$, $a = 5$ e $b = 8$. Quantos triângulos existem com essas medidas?

> [!resposta] Ver a resolução
>
> Temos um lado com seu ângulo de frente e mais um lado. Lei dos senos para achar $B$:
>
> $$
> \frac{5}{\sen 30°} = \frac{8}{\sen B}
> $$
>
> Isole o seno de $B$, com $\sen 30° = 0,5$:
>
> $$
> \sen B = \frac{8 \cdot 0,5}{5} = 0,8
> $$
>
> Aqui mora a armadilha. **Dois** ângulos entre $0°$ e $180°$ têm seno $0,8$: um agudo e o que falta para $180°$.
>
> $$
> B \approx 53,1° \quad \text{ou} \quad B \approx 180° - 53,1° = 126,9°
> $$
>
> Veja se cada um cabe, ou seja, se sobra ângulo para $C$.
>
> Com $53,1°$: $C = 180 - 30 - 53,1 = 96,9°$. Cabe.
>
> Com $126,9°$: $C = 180 - 30 - 126,9 = 23,1°$. Cabe também.
>
> Existem **dois** triângulos. É o chamado caso ambíguo.
>
> Confira com o desenho: o lado 5 é maior que a altura $8 \cdot 0,5 = 4$ e menor que 8. Por isso ele balança e toca a base em dois lugares.

**18.** Um retângulo está dentro de um triângulo de base 12 e altura 8, com um lado na base. Qual é o maior que cabe?

> [!resposta] Ver a resolução
>
> Chame de $h$ a altura do retângulo. Acima dele sobra um triângulo menor, com altura $8 - h$ e base igual à largura $b$ do retângulo.
>
> Esse triângulo menor tem os mesmos ângulos do grande. São semelhantes, então base e altura diminuem na mesma proporção:
>
> $$
> \frac{b}{12} = \frac{8 - h}{8} \quad \Rightarrow \quad b = 1,5(8 - h)
> $$
>
> Área do retângulo:
>
> $$
> A(h) = b \cdot h = 1,5h(8 - h)
> $$
>
> É uma parábola para baixo. Ela vale zero em $h = 0$ e em $h = 8$, e o topo fica no meio dos dois: $h = 4$.
>
> A largura correspondente é $b = 1,5 \cdot (8 - 4) = 6$.
>
> $$
> A = 6 \cdot 4 = 24
> $$
>
> O maior retângulo é **6 por 4**. Confira com os vizinhos: $h = 3$ dá $1,5 \cdot 3 \cdot 5 = 22,5$, e $h = 5$ dá o mesmo. O triângulo todo tem área $\frac{12 \cdot 8}{2} = 48$: o retângulo ocupa a metade.

**19.** O raio do círculo que passa pelos três vértices de um triângulo é $R$. Mostre que $\frac{a}{\operatorname{sen} A} = 2R$.

> [!resposta] Ver a resolução
>
> O lado $a$ é uma corda do círculo, e o ângulo $A$ olha para ela de um ponto da borda. Há um fato que ajuda: andando com esse ponto pela borda, do mesmo lado da corda, o ângulo **não muda**, porque continua olhando para o mesmo arco.
>
> Comece com $A$ agudo. Chame as pontas da corda de $B$ e $C$. Leve o vértice $A$ até o ponto $D$, bem de frente para $B$, de modo que $BD$ passe pelo centro. Então $BD$ é um diâmetro:
>
> $$
> BD = 2R
> $$
>
> Todo ângulo que enxerga um diâmetro a partir da borda é reto. Então o triângulo $BCD$ tem $90°$ em $C$, e a hipotenusa é $BD = 2R$.
>
> O ângulo em $D$ é igual a $A$, e de frente para ele está $BC = a$. Seno é oposto sobre hipotenusa:
>
> $$
> \sen A = \frac{a}{2R}
> $$
>
> Multiplique os dois lados por $2R$ e divida por $\sen A$:
>
> $$
> \frac{a}{\sen A} = 2R
> $$
>
> Se $A$ passa de $90°$, o ponto $D$ fica do outro lado da corda, com ângulo $180° - A$. O seno é o mesmo, e a conta não muda. Com $A = 90°$, $a$ já é o diâmetro e $\sen A = 1$.
>
> O mesmo vale para $b$ e $c$. Os três dão $2R$, e isso é a **lei dos senos**.
>
> Confira no triângulo 3, 4 e 5, que cabe em um círculo de diâmetro 5: $\frac{3}{\sen A} = \frac{3}{3/5} = 5$.

**20.** Do alto de uma montanha de altura $h$, até onde se vê o horizonte? Calcule para 1 km, com o raio da Terra de 6.371 km.

> [!resposta] Ver a resolução
>
> Desenhe o centro da Terra, você no alto e o ponto do horizonte. A linha de visão só encosta na Terra. Uma reta que só encosta no círculo forma **ângulo reto** com o raio.
>
> Então há um triângulo retângulo. Os catetos são $R$ e a distância $d$. A hipotenusa vai do centro até você: $R + h$.
>
> $$
> d^2 + R^2 = (R + h)^2
> $$
>
> Abra o quadrado da soma:
>
> $$
> d^2 + R^2 = R^2 + 2Rh + h^2
> $$
>
> O $R^2$ aparece dos dois lados. Tire-o:
>
> $$
> d = \sqrt{2Rh + h^2}
> $$
>
> Com $R = 6371$ e $h = 1$:
>
> $$
> d = \sqrt{2 \cdot 6371 \cdot 1 + 1} = \sqrt{12743} \approx 113 \text{ km}
> $$
>
> Confira: $113^2 = 12769$, bem perto de 12743. Repare que o $h^2$ quase não conta: o que manda é o $2Rh$.

## Errou algum? Volte aqui

- **1:** [Ângulos: o que são e como medir](/conceitos/angulos-e-graus)
- **4 e 18:** [Triângulos e semelhança](/conceitos/triangulos-e-semelhanca)
- **2, 6 e 20:** [Teorema de Pitágoras](/conceitos/teorema-de-pitagoras)
- **3:** [Triângulo retângulo: cateto oposto, adjacente e hipotenusa](/conceitos/catetos-e-hipotenusa)
- **5, 7 e 15:** [Qual usar, seno, cosseno ou tangente?](/conceitos/qual-usar-seno-cosseno-ou-tangente)
- **8:** [Ângulos notáveis: 30°, 45° e 60°](/conceitos/angulos-notaveis)
- **11 e 16:** [Medir alturas e distâncias](/conceitos/alturas-e-distancias-com-trigonometria)
- **9, 17 e 19:** [Lei dos senos](/conceitos/lei-dos-senos)
- **10, 13 e 14:** [Lei dos cossenos](/conceitos/lei-dos-cossenos)
- **12:** [Área de um triângulo](/conceitos/area-de-um-triangulo)
