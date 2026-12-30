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

## Aquecimento

**1.** Dois ângulos de um triângulo medem $47°$ e $68°$. E o terceiro?

> [!resposta] Ver a resolução
>
> Os três somam $180°$.
>
> $180 - 47 - 68 = 65°$

**2.** Um retângulo tem 9 cm por 12 cm. Quanto mede a diagonal?

> [!resposta] Ver a resolução
>
> A diagonal é a hipotenusa.
>
> $$
> \sqrt{81 + 144} = \sqrt{225} = 15 \text{ cm}
> $$

**3.** Em um triângulo de lados 8, 15 e 17, quanto valem o seno, o cosseno e a tangente do ângulo de frente para o 8?

> [!resposta] Ver a resolução
>
> Oposto 8, adjacente 15, hipotenusa 17.
>
> $\operatorname{sen} = \frac{8}{17}$, $\ \cos = \frac{15}{17}$, $\ \tg = \frac{8}{15}$

**4.** Uma pessoa de 1,80 m faz sombra de 1,20 m. No mesmo instante, um poste faz sombra de 4 m. Qual é a altura do poste?

> [!resposta] Ver a resolução
>
> O sol é o mesmo, então os triângulos são semelhantes.
>
> $$
> \frac{1,8}{1,2} = \frac{h}{4} \quad \Rightarrow \quad h = 6 \text{ m}
> $$

**5.** Uma escada de 6 m está encostada na parede e faz $60°$ com o chão. A que altura ela chega? Use $\operatorname{sen} 60° \approx 0,87$.

> [!resposta] Ver a resolução
>
> A escada é a hipotenusa. A altura é o lado **oposto**. Oposto com hipotenusa: seno.
>
> $6 \cdot 0,87 \approx 5,2$ m

## Para firmar

**6.** Os lados 10, 24 e 26 formam um triângulo retângulo? E 9, 10 e 14?

> [!resposta] Ver a resolução
>
> O maior lado ao quadrado precisa ser a soma dos outros dois.
>
> $100 + 576 = 676 = 26^2$: **sim**.
>
> $81 + 100 = 181$, e $14^2 = 196$: **não**.

**7.** Uma rampa sobe 1 m em 12 m de avanço horizontal. Qual é o ângulo dela, aproximadamente?

> [!resposta] Ver a resolução
>
> Oposto e adjacente: tangente. $\tg \theta = \frac{1}{12} \approx 0,083$.
>
> $\theta = \arctg 0,083 \approx 4,8°$
>
> É pouco mesmo: rampas confortáveis são bem deitadas.

**8.** Um triângulo equilátero tem lado 8. Qual é a altura e qual é a área?

> [!resposta] Ver a resolução
>
> A altura corta a base ao meio e forma um triângulo com $30°$, $60°$ e $90°$.
>
> $h = 8 \cdot \operatorname{sen} 60° = 4\sqrt{3} \approx 6,93$
>
> Área: $\frac{8 \cdot 4\sqrt{3}}{2} = 16\sqrt{3} \approx 27,71$

**9.** Em um triângulo, $A = 40°$, $B = 75°$ e $a = 12$. Quanto mede $b$? Use $\operatorname{sen} 40° \approx 0,643$ e $\operatorname{sen} 75° \approx 0,966$.

> [!resposta] Ver a resolução
>
> Cada lado combina com o seno do ângulo **de frente**.
>
> $$
> \frac{12}{0,643} = \frac{b}{0,966} \quad \Rightarrow \quad b \approx 18,0
> $$

**10.** Dois lados medem 5 e 8, com $60°$ entre eles. Quanto mede o terceiro?

> [!resposta] Ver a resolução
>
> Dois lados e o ângulo **entre** eles: lei dos cossenos.
>
> $$
> c^2 = 25 + 64 - 2 \cdot 5 \cdot 8 \cdot 0,5 = 49
> $$
>
> $c = 7$

## Desafio

**11.** De um ponto, você vê o topo de um prédio a $30°$. Andando 40 m na direção dele, vê a $60°$. Qual é a altura do prédio?

> [!resposta] Ver a resolução
>
> O ângulo novo é $60°$, e o antigo, $30°$. O triângulo entre os dois pontos e o topo tem ângulos de $30°$, $120°$ e $30°$: é **isósceles**.
>
> Então a distância do segundo ponto até o topo também é 40 m.
>
> $h = 40 \cdot \operatorname{sen} 60° = 20\sqrt{3} \approx 34,6$ m

**12.** Os lados de um terreno medem 13, 14 e 15 m. Qual é a área?

> [!resposta] Ver a resolução
>
> Só há lados: use Heron. Metade do perímetro: $s = 21$.
>
> $$
> \sqrt{21 \cdot 8 \cdot 7 \cdot 6} = \sqrt{7056} = 84 \text{ m}^2
> $$

**13.** Um triângulo tem lados 7, 5 e 3. Qual é o maior ângulo?

> [!resposta] Ver a resolução
>
> O maior ângulo fica de frente para o maior lado, 7.
>
> $$
> \cos \theta = \frac{25 + 9 - 49}{2 \cdot 5 \cdot 3} = -\frac{1}{2}
> $$
>
> $\theta = 120°$. O cosseno negativo já avisava: o ângulo é obtuso.

**14.** Um barco vai 10 km para o leste e depois 10 km em uma direção que faz $60°$ para a esquerda da primeira. A que distância está do começo?

> [!resposta] Ver a resolução
>
> Dentro do triângulo, o ângulo no ponto da curva é $180° - 60° = 120°$.
>
> $$
> d^2 = 100 + 100 - 2 \cdot 100 \cdot \left(-\frac{1}{2}\right) = 300
> $$
>
> $d = 10\sqrt{3} \approx 17,3$ km. O erro comum é usar os $60°$ e achar 10 km.

**15.** Em um triângulo retângulo, $\tg \theta = 2$. Sem achar o ângulo, calcule $\operatorname{sen} \theta$.

> [!resposta] Ver a resolução
>
> Desenhe o triângulo mais simples com essa tangente: oposto 2 e adjacente 1.
>
> A hipotenusa é $\sqrt{4 + 1} = \sqrt{5}$.
>
> $$
> \operatorname{sen} \theta = \frac{2}{\sqrt{5}} = \frac{2\sqrt{5}}{5} \approx 0,894
> $$

## Errou algum? Volte aqui

- **1:** [Ângulos e graus](/conceitos/angulos-e-graus)
- **4:** [Triângulos e semelhança](/conceitos/triangulos-e-semelhanca)
- **2 e 6:** [Teorema de Pitágoras](/conceitos/teorema-de-pitagoras)
- **3:** [Catetos e hipotenusa](/conceitos/catetos-e-hipotenusa)
- **5, 7 e 15:** [Seno, cosseno ou tangente](/conceitos/qual-usar-seno-cosseno-ou-tangente)
- **8:** [Ângulos notáveis](/conceitos/angulos-notaveis)
- **11:** [Alturas e distâncias](/conceitos/alturas-e-distancias-com-trigonometria)
- **9:** [Lei dos senos](/conceitos/lei-dos-senos)
- **10, 13 e 14:** [Lei dos cossenos](/conceitos/lei-dos-cossenos)
- **12:** [Área de um triângulo](/conceitos/area-de-um-triangulo)
