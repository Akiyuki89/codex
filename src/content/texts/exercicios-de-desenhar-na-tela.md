> [!analogia] A janela e a caneta
>
> Feche um olho e desenhe no vidro da janela o que vê lá fora. O prédio longe fica pequeno e o carro perto, grande: é a **perspectiva**, feita com uma caneta. A tela do celular é esse vidro. Cada exercício aqui é um pedaço do trabalho que ele faz 60 vezes por segundo.

```figura
titulo: Puxe o controle da curva de Bézier
plano: -1 7 -0.6 5
altura: igual
controle: a 0 6 1 0.5
leitura: segundo ponto em ({a}, 4)
tracejado neutro: 0 0 a 4
tracejado neutro: a 4 5 4
tracejado neutro: 5 4 6 0
parametrica verde: 3*(1-t)^2*t*a+3*(1-t)*t^2*5+t^3*6 3*(1-t)^2*t*4+3*(1-t)*t^2*4 0 1
ponto lilas: a 4
ponto lilas: 5 4
ponto ambar: 0 0
ponto ambar: 6 0
```

## Um exercício feito do começo ao fim

Para pintar um ponto da tela, o computador lança um raio, acha onde ele bate, calcula a normal ali e compara com a luz. Um exemplo passa por tudo isso.

Um raio sai da origem na direção $(0, 0, 1)$. A esfera tem centro $(1, 2, 10)$ e raio 3. A luz vem da direção $\left(0, -\frac{3}{5}, -\frac{4}{5}\right)$. Onde o raio bate, e qual é a claridade ali?

```conta
Do raio até a cor
(0, 0, t) | onde o raio está no instante $t$
(0 - 1)^2 + (0 - 2)^2 + (t - 10)^2 = 9 | a distância ao centro tem de ser 3
(t - 10)^2 = 4 | $9 - 1 - 4$
t = 8 \;\text{ ou }\; t = 12 | entra em 8 e sai em 12; o olho vê o primeiro
\text{batida} = (0, 0, 8) | volte com $t = 8$
\vec{n} = \frac{(0, 0, 8) - (1, 2, 10)}{3} = \frac{(-1, -2, -2)}{3} | do centro até a batida, com tamanho 1
\vec{n} \cdot \vec{\ell} = \frac{1}{3}\left(\frac{6}{5} + \frac{8}{5}\right) = \frac{14}{15} \approx 0,93 | o cosseno entre a normal e a luz
```

O ponto fica com **93%** da luz. Confira o tamanho da normal: $\frac{\sqrt{1 + 4 + 4}}{3} = 1$. E o da luz: $\sqrt{\frac{9}{25} + \frac{16}{25}} = 1$. Sem os dois iguais a 1, o produto escalar não seria o cosseno.

## Fácil

**1.** Uma curva de Bézier tem quatro pontos de controle. Por quais ela passa com certeza?

> [!resposta] Ver a resolução
>
> Cada ponto de controle tem um peso, que muda com o $t$:
>
> $$
> (1 - t)^3 \quad 3(1 - t)^2t \quad 3(1 - t)t^2 \quad t^3
> $$
>
> **No começo**, $t = 0$: os pesos são 1, 0, 0, 0. Só o primeiro ponto conta.
>
> **No fim**, $t = 1$: são 0, 0, 0, 1. Só o último.
>
> Ela passa pelo **primeiro** e pelo **último**. No meio do caminho, todos os pesos são positivos, e os outros dois pontos só puxam a curva.

**2.** Que ponto do plano é $(6, -3, 3)$, em coordenadas homogêneas?

> [!resposta] Ver a resolução
>
> Em coordenadas homogêneas, o último número é por quanto se divide:
>
> $$
> \left(\frac{6}{3}, \frac{-3}{3}\right) = (2, -1)
> $$
>
> É o ponto **$(2, -1)$**.
>
> Confira: $(2, -1, 1)$ vezes 3 dá $(6, -3, 3)$. Os dois trios são o mesmo ponto.

**3.** Com $f = 2$, onde aparece na tela o ponto $(3, 1, 6)$?

> [!resposta] Ver a resolução
>
> Na perspectiva, multiplique por $f$ e divida pela distância $z$:
>
> $$
> x: \; \frac{2 \cdot 3}{6} = 1 \qquad y: \; \frac{2 \cdot 1}{6} = \frac{1}{3}
> $$
>
> Aparece em **$\left(1, \frac{1}{3}\right)$**.
>
> Confira a ideia: com o dobro da distância, $z = 12$, sairia $\left(\frac{1}{2}, \frac{1}{6}\right)$. Metade do tamanho.

**4.** A luz bate de frente em uma parede. Quanto vale o cosseno que dá a claridade?

> [!resposta] Ver a resolução
>
> A claridade é o cosseno do ângulo entre a **normal** da parede e a direção da luz.
>
> De frente, a luz chega na direção da própria normal. O ângulo é $0°$:
>
> $$
> \cos 0° = 1
> $$
>
> É o **máximo**.
>
> De raspão, a $90°$ da normal, seria $\cos 90° = 0$: escuro.

**5.** Um raio sai de $(0, 0, 5)$ na direção $(0, 0, -1)$. Onde está em $t = 3$?

> [!resposta] Ver a resolução
>
> Um raio é a saída mais $t$ vezes a direção:
>
> $$
> (0, 0, 5) + 3(0, 0, -1) = (0, 0, 5 - 3)
> $$
>
> Está em **$(0, 0, 2)$**.
>
> Ele anda 1 por unidade de $t$, porque a direção tem tamanho 1. De 5 a 2 foram 3.

## Médio

**6.** Ache o meio ($t = \frac{1}{2}$) da Bézier $(0, 0)$, $(0, 4)$, $(4, 4)$, $(4, 0)$.

> [!resposta] Ver a resolução
>
> Com $t = \frac{1}{2}$, os pesos da cúbica são:
>
> $$
> \frac{1}{8} \quad \frac{3}{8} \quad \frac{3}{8} \quad \frac{1}{8}
> $$
>
> **No $x$**, com 0, 0, 4, 4:
>
> $$
> \frac{1 \cdot 0 + 3 \cdot 0 + 3 \cdot 4 + 1 \cdot 4}{8} = \frac{16}{8} = 2
> $$
>
> **No $y$**, com 0, 4, 4, 0:
>
> $$
> \frac{1 \cdot 0 + 3 \cdot 4 + 3 \cdot 4 + 1 \cdot 0}{8} = \frac{24}{8} = 3
> $$
>
> O meio é **$(2, 3)$**.
>
> Confira: os pesos somam $\frac{8}{8} = 1$. E a figura é simétrica em torno de $x = 2$, como o resultado.

**7.** O triângulo $(0, 0, 0)$, $(2, 0, 0)$, $(0, 3, 0)$ recebe luz da direção $\left(0, \frac{3}{5}, \frac{4}{5}\right)$. Qual é a claridade?

> [!resposta] Ver a resolução
>
> **A normal** é o produto vetorial de dois lados. Os dois saem da origem:
>
> $$
> (2, 0, 0) \times (0, 3, 0) = (0, 0, 6)
> $$
>
> **Tamanho 1.** Divida por 6: $(0, 0, 1)$.
>
> **A claridade** é o produto escalar com a luz, que já tem tamanho 1:
>
> $$
> 0 \cdot 0 + 0 \cdot \frac{3}{5} + 1 \cdot \frac{4}{5} = 0,8
> $$
>
> O triângulo recebe **80%** da luz.
>
> Confira o tamanho da luz: $\frac{9}{25} + \frac{16}{25} = 1$.

**8.** Gire $(2, 0)$ de $90°$ e depois mova por $(3, 1)$. E se mover antes de girar?

> [!resposta] Ver a resolução
>
> Girar de $90°$ leva $(x, y)$ a $(-y, x)$.
>
> **Girar e depois mover:**
>
> $$
> (2, 0) \to (0, 2) \to (0 + 3,\ 2 + 1) = (3, 3)
> $$
>
> **Mover e depois girar:**
>
> $$
> (2, 0) \to (5, 1) \to (-1, 5)
> $$
>
> Dá **$(3, 3)$** em um caso e **$(-1, 5)$** no outro.
>
> A **ordem** importa. O giro é em torno da origem, e no segundo caso ele gira também o deslocamento. Com matrizes é igual: $AB$ e $BA$ são diferentes.

**9.** Um raio sai de $(1, 0, -5)$ na direção $(0, 0, 1)$. Em que $t$ toca a esfera de raio 2 na origem?

> [!resposta] Ver a resolução
>
> **O raio:** $(1,\ 0,\ -5 + t)$.
>
> **Na esfera**, a distância à origem é 2. Ao quadrado:
>
> $$
> 1^2 + 0^2 + (t - 5)^2 = 4
> $$
>
> $$
> (t - 5)^2 = 3 \quad \Rightarrow \quad t = 5 \pm \sqrt{3}
> $$
>
> São dois toques: um na entrada e outro na saída. O primeiro é o **menor**:
>
> $$
> t = 5 - \sqrt{3} \approx 3,27
> $$
>
> Confira: o ponto é $(1, 0, -\sqrt{3})$, e $1 + 3 = 4$.

**10.** Escreva o quatérnio do giro de $90°$ em torno do eixo $z$.

> [!resposta] Ver a resolução
>
> No quatérnio entra a **metade** do ângulo. O eixo $z$ é representado por $k$:
>
> $$
> q = \cos\frac{90°}{2} + \sen\frac{90°}{2}\,k
> $$
>
> $$
> = \frac{\sqrt{2}}{2} + \frac{\sqrt{2}}{2}k = \frac{\sqrt{2}}{2}(1 + k)
> $$
>
> **Confira** fazendo o giro duas vezes. Como $k^2 = -1$:
>
> $$
> q^2 = \frac{1}{2}(1 + 2k + k^2) = \frac{1}{2} \cdot 2k = k
> $$
>
> O $k$ sozinho tem cosseno 0: metade do ângulo é $90°$, e o giro é de $180°$. Certo: duas vezes $90°$.

## Difícil

**11.** Com que velocidade a curva do exercício 6 sai do primeiro ponto?

> [!resposta] Ver a resolução
>
> A velocidade é a derivada em $t = 0$. Bem perto do começo, com $t$ minúsculo, os pesos são quase $1 - 3t$ no primeiro ponto e $3t$ no segundo. Os outros têm $t^2$ e $t^3$, e não contam:
>
> $$
> B(t) \approx P_0 + 3t(P_1 - P_0)
> $$
>
> A velocidade é o que multiplica o $t$:
>
> $$
> 3(P_1 - P_0) = 3\left[(0, 4) - (0, 0)\right] = (0, 12)
> $$
>
> Sai com velocidade **$(0, 12)$**, reto para cima, na direção do segundo ponto.
>
> **Confira** com a curva inteira. Abrindo os pesos, ela é $(12t^2 - 8t^3,\ 12t - 12t^2)$. A derivada é $(24t - 24t^2,\ 12 - 24t)$, e em $t = 0$ dá $(0, 12)$.

**12.** Corte essa curva ao meio em duas Béziers. Quais são os pontos de controle da primeira?

> [!resposta] Ver a resolução
>
> O método de Casteljau tira **meios**, fila por fila.
>
> **Primeira fila**, entre os pontos dados $(0, 0)$, $(0, 4)$, $(4, 4)$, $(4, 0)$:
>
> $$
> (0, 2) \quad (2, 4) \quad (4, 2)
> $$
>
> **Segunda fila**, entre esses:
>
> $$
> (1, 3) \quad (3, 3)
> $$
>
> **Terceira fila:**
>
> $$
> (2, 3)
> $$
>
> É o meio da curva, o mesmo do exercício 6.
>
> **A primeira metade** usa o primeiro ponto de cada fila, começando pelo dado:
>
> $$
> (0, 0) \quad (0, 2) \quad (1, 3) \quad (2, 3)
> $$
>
> **Confira** com o meio dessa metade, que é o ponto de $t = \frac{1}{4}$ da curva toda. Pelos pontos novos: $\left(\frac{0 + 0 + 3 + 2}{8}, \frac{0 + 6 + 9 + 3}{8}\right) = (0,625;\ 2,25)$. Pela curva: $12 \cdot \frac{1}{16} - 8 \cdot \frac{1}{64} = 0,625$ e $3 - 0,75 = 2,25$.

**13.** Dois trilhos paralelos seguem a direção $(1, 0, 2)$. Em que ponto da tela eles parecem se encontrar, com $f = 1$?

> [!resposta] Ver a resolução
>
> Um trilho sai de um ponto qualquer $(a, b, c)$ e segue a direção $(1, 0, 2)$:
>
> $$
> (a + t,\ b,\ c + 2t)
> $$
>
> **Na tela**, com $f = 1$, divida pela distância:
>
> $$
> \left(\frac{a + t}{c + 2t}, \frac{b}{c + 2t}\right)
> $$
>
> **Bem longe**, $t \to \infty$. Divida tudo por $t$, em cima e embaixo:
>
> $$
> \frac{\frac{a}{t} + 1}{\frac{c}{t} + 2} \to \frac{1}{2} \qquad \frac{b}{c + 2t} \to 0
> $$
>
> $$
> \left(\frac{1}{2}, 0\right)
> $$
>
> O $a$, o $b$ e o $c$ sumiram: todos os trilhos dessa direção vão para o **mesmo** ponto. É o **ponto de fuga**.
>
> Confira com $a = 5$, $b = -1$, $c = 1$ e $t = 1000$: $\frac{1005}{2001} \approx 0,502$ e $\frac{-1}{2001} \approx 0$.

**14.** Um raio desce de $(1, 1, 10)$. Ele atinge o triângulo $(0, 0, 0)$, $(4, 0, 0)$, $(0, 4, 8)$? Onde?

> [!resposta] Ver a resolução
>
> **O plano do triângulo.** Os três pontos têm a altura igual ao dobro do $y$: $0 = 0$, $0 = 0$ e $8 = 2 \cdot 4$. É o plano $z = 2y$.
>
> **Onde o raio o encontra.** Ele desce em $x = 1$ e $y = 1$:
>
> $$
> z = 2 \cdot 1 = 2
> $$
>
> **Está dentro?** Escreva $(1, 1)$ como mistura dos cantos vistos de cima, com pesos $\alpha$, $\beta$ e $\gamma$:
>
> $$
> \alpha(0, 0) + \beta(4, 0) + \gamma(0, 4) = (1, 1)
> $$
>
> No $x$: $4\beta = 1$, então $\beta = \frac{1}{4}$. No $y$: $4\gamma = 1$, então $\gamma = \frac{1}{4}$.
>
> Os pesos somam 1:
>
> $$
> \alpha = 1 - \frac{1}{4} - \frac{1}{4} = \frac{1}{2}
> $$
>
> Todos são positivos: **dentro**. Ele atinge em **$(1, 1, 2)$**.
>
> Confira a altura pelos pesos: $\frac{1}{4} \cdot 8 = 2$.

**15.** Uma câmera tem sensor de 36 mm de largura. Que ângulo ela enxerga com lente de 50 mm? E de 24 mm?

> [!resposta] Ver a resolução
>
> Vista de cima, a lente e o sensor formam um triângulo isósceles. Corte-o ao meio: um cateto é metade do sensor, 18 mm, e o outro é a distância da lente.
>
> $$
> \tg\frac{\theta}{2} = \frac{18}{f}
> $$
>
> **Com 50 mm:**
>
> $$
> \frac{18}{50} = 0,36 \quad \Rightarrow \quad \frac{\theta}{2} \approx 19,8° \quad \Rightarrow \quad \theta \approx 39,6°
> $$
>
> **Com 24 mm:**
>
> $$
> \frac{18}{24} = 0,75 \quad \Rightarrow \quad \frac{\theta}{2} \approx 36,9° \quad \Rightarrow \quad \theta \approx 73,7°
> $$
>
> Lente curta, visão larga.
>
> Não esqueça de dobrar: o arco tangente dá a **metade** do ângulo.

## Muito difícil

**16.** Uma Bézier cúbica quer imitar um quarto de círculo, com controles $(1, 0)$, $(1, k)$, $(k, 1)$, $(0, 1)$. Que $k$ faz o meio cair em cima do círculo?

> [!resposta] Ver a resolução
>
> **O meio da curva**, com pesos $\frac{1}{8}, \frac{3}{8}, \frac{3}{8}, \frac{1}{8}$. No $x$, os controles são 1, 1, $k$ e 0:
>
> $$
> x = \frac{1 + 3 + 3k + 0}{8} = \frac{4 + 3k}{8}
> $$
>
> No $y$ são 0, $k$, 1 e 1: dá a mesma coisa. O meio está na diagonal.
>
> **No círculo**, o ponto da diagonal é $\left(\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2}\right)$. Iguale:
>
> $$
> \frac{4 + 3k}{8} = \frac{\sqrt{2}}{2}
> $$
>
> Multiplique por 8:
>
> $$
> 4 + 3k = 4\sqrt{2}
> $$
>
> $$
> k = \frac{4\sqrt{2} - 4}{3} \approx 0,5523
> $$
>
> **E o resto da curva?** O erro fica abaixo de 0,03%, e o olho não vê. Exato nunca fica, porque um polinômio não faz um círculo.
>
> Confira: $\frac{4 + 3 \cdot 0,5523}{8} \approx 0,7071$.

**17.** Gire $90°$ em torno do eixo $x$ e depois $90°$ em torno do $z$. Que giro único faz o mesmo?

> [!resposta] Ver a resolução
>
> **Os dois giros.** Metade de $90°$ é $45°$:
>
> $$
> q_x = \frac{\sqrt{2}}{2}(1 + i) \qquad q_z = \frac{\sqrt{2}}{2}(1 + k)
> $$
>
> **A ordem.** O último giro vai à esquerda:
>
> $$
> q_z\, q_x = \frac{1}{2}(1 + k)(1 + i) = \frac{1}{2}(1 + i + k + ki)
> $$
>
> Na tabela dos quatérnios, $ki = j$:
>
> $$
> = \frac{1}{2}(1 + i + j + k)
> $$
>
> **Leia o giro.** O número sozinho é o cosseno da metade do ângulo:
>
> $$
> \cos\frac{\theta}{2} = \frac{1}{2} \quad \Rightarrow \quad \frac{\theta}{2} = 60° \quad \Rightarrow \quad \theta = 120°
> $$
>
> O eixo está em $i$, $j$ e $k$: **$(1, 1, 1)$**, a diagonal do cubo.
>
> **Confira** seguindo os eixos pelos dois giros. O $x$ fica no $x$ e depois vai ao $y$. O $y$ vai ao $z$ e fica. O $z$ vai ao $-y$ e depois ao $x$. É o rodízio $x \to y \to z \to x$, um terço de volta em torno da diagonal.

**18.** Uma lâmpada está a 3 m do chão, bem em cima de uma bola de raio 1 m que está no chão. Qual é o raio da sombra?

> [!resposta] Ver a resolução
>
> Olhe de lado. O raio de luz que **raspa** a bola marca a borda da sombra.
>
> **O triângulo de cima.** O centro da bola está a 1 m do chão, e a lâmpada, a 3 m: 2 m entre eles. No ponto em que o raio raspa, o raio da bola é perpendicular a ele:
>
> $$
> \sen\alpha = \frac{1}{2} \quad \Rightarrow \quad \alpha = 30°
> $$
>
> **O triângulo grande** vai da lâmpada ao chão, com altura 3 e o mesmo ângulo:
>
> $$
> \text{sombra} = 3\tg 30° = 3 \cdot \frac{\sqrt{3}}{3} = \sqrt{3} \approx 1,73 \text{ m}
> $$
>
> Confira sem ângulo. Da lâmpada ao ponto de raspão são $\sqrt{4 - 1} = \sqrt{3}$. Pela semelhança, $\frac{1}{\sqrt{3}} = \frac{\text{sombra}}{3}$, e a sombra é $\frac{3}{\sqrt{3}} = \sqrt{3}$.

**19.** Em uma foto, o ponto de fuga da estrada é a origem, e dois postes seguidos aparecem a 12 e 6 cm dela. Eles são igualmente espaçados e o primeiro está a uma distância da câmera igual ao espaço entre eles. Onde aparecem os próximos dois?

> [!resposta] Ver a resolução
>
> Na perspectiva, a posição na foto é um número fixo dividido pela distância:
>
> $$
> \text{posição} = \frac{c}{z}
> $$
>
> **As distâncias.** Conte em espaços entre postes. O primeiro está a 1, e os outros a 2, 3 e 4.
>
> **O $c$.** O primeiro aparece a 12 cm:
>
> $$
> \frac{c}{1} = 12 \quad \Rightarrow \quad c = 12
> $$
>
> Teste no segundo: $\frac{12}{2} = 6$. Bate com o dado.
>
> **Os próximos:**
>
> $$
> \frac{12}{3} = 4 \text{ cm} \qquad \frac{12}{4} = 3 \text{ cm}
> $$
>
> Aparecem a **4 cm** e **3 cm** do ponto de fuga.
>
> Os saltos são 6, 2 e 1: cada vez menores. O que é igual no mundo se amontoa no fundo da foto.

**20.** Um jogo precisa da posição no meio entre “sem giro” ($q = 1$) e “giro de $90°$ em $z$”. Mostre que basta somar os dois quatérnios e acertar o tamanho.

> [!resposta] Ver a resolução
>
> **O giro de $90°$ em $z$**, com metade do ângulo:
>
> $$
> q = \frac{\sqrt{2}}{2} + \frac{\sqrt{2}}{2}k
> $$
>
> **Some com “sem giro”**, que é 1:
>
> $$
> 1 + \frac{\sqrt{2}}{2} + \frac{\sqrt{2}}{2}k \approx 1,7071 + 0,7071k
> $$
>
> **Acertar o tamanho** divide as duas partes pelo mesmo número. A razão entre elas não muda, e ela é a tangente da metade do ângulo:
>
> $$
> \tg\frac{\theta}{2} = \frac{0,7071}{1,7071} \approx 0,4142
> $$
>
> $$
> \frac{\theta}{2} = 22,5° \quad \Rightarrow \quad \theta = 45°
> $$
>
> É a metade de $90°$, como se queria.
>
> **Por que funciona sempre?** Dois quatérnios de tamanho 1 são dois lados de um losango. A soma é a diagonal, e a diagonal de um losango divide o ângulo ao meio.
>
> Confira dividindo pelo tamanho, $\sqrt{1,7071^2 + 0,7071^2} \approx 1,8478$: a primeira parte vira $0,9239$, que é $\cos 22,5°$.

## Errou algum? Volte aqui

- **1, 6, 11 e 16:** [Curvas de Bézier](/conceitos/curvas-de-bezier)
- **12:** [Splines: emendar curvas](/conceitos/splines)
- **2 e 8:** [Coordenadas homogêneas](/conceitos/coordenadas-homogeneas)
- **4 e 7:** [Normal de uma superfície em 3D](/conceitos/normal-de-uma-superficie)
- **5, 9, 14 e 18:** [Interseção de raio com objetos](/conceitos/intersecao-de-raio-com-objetos)
- **3, 13, 15 e 19:** [Projeção em perspectiva](/conceitos/projecao-em-perspectiva)
- **10, 17 e 20:** [Quatérnios: girar em 3D](/conceitos/quaternios)
