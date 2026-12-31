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

## Fácil

**1.** Uma curva de Bézier tem quatro pontos de controle. Por quais ela passa com certeza?

> [!resposta] Ver a resolução
>
> Pelo **primeiro** e pelo **último**. Os do meio só puxam.

**2.** Que ponto do plano é $(6, -3, 3)$, em coordenadas homogêneas?

> [!resposta] Ver a resolução
>
> Divida pelo último: $(2, -1)$.

**3.** Com $f = 2$, onde aparece na tela o ponto $(3, 1, 6)$?

> [!resposta] Ver a resolução
>
> $\left(\frac{2 \cdot 3}{6}, \frac{2 \cdot 1}{6}\right) = \left(1, \frac{1}{3}\right)$

**4.** A luz bate de frente em uma parede. Quanto vale o cosseno que dá a claridade?

> [!resposta] Ver a resolução
>
> Normal e luz na mesma direção: $\cos 0° = 1$. É o **máximo**.

**5.** Um raio sai de $(0, 0, 5)$ na direção $(0, 0, -1)$. Onde está em $t = 3$?

> [!resposta] Ver a resolução
>
> $(0, 0, 5 - 3) = (0, 0, 2)$

## Médio

**6.** Ache o meio ($t = \frac{1}{2}$) da Bézier $(0, 0)$, $(0, 4)$, $(4, 4)$, $(4, 0)$.

> [!resposta] Ver a resolução
>
> Pesos $\frac{1}{8}$, $\frac{3}{8}$, $\frac{3}{8}$, $\frac{1}{8}$.
>
> $x = \frac{0 + 0 + 12 + 4}{8} = 2$ e $y = \frac{0 + 12 + 12 + 0}{8} = 3$.

**7.** O triângulo $(0, 0, 0)$, $(2, 0, 0)$, $(0, 3, 0)$ recebe luz da direção $\left(0, \frac{3}{5}, \frac{4}{5}\right)$. Qual é a claridade?

> [!resposta] Ver a resolução
>
> Normal: $(2, 0, 0) \times (0, 3, 0) = (0, 0, 6)$, que vira $(0, 0, 1)$.
>
> Produto escalar com a luz: $0,8$. **80%**.

**8.** Gire $(2, 0)$ de $90°$ e depois mova por $(3, 1)$. E se mover antes de girar?

> [!resposta] Ver a resolução
>
> Girar e mover: $(0, 2) \to (3, 3)$.
>
> Mover e girar: $(5, 1) \to (-1, 5)$.
>
> A **ordem** importa, e a ordem das matrizes também.

**9.** Um raio sai de $(1, 0, -5)$ na direção $(0, 0, 1)$. Em que $t$ toca a esfera de raio 2 na origem?

> [!resposta] Ver a resolução
>
> $1 + (t - 5)^2 = 4$, então $t = 5 \pm \sqrt{3}$.
>
> O primeiro toque: $5 - \sqrt{3} \approx 3,27$.

**10.** Escreva o quatérnio do giro de $90°$ em torno do eixo $z$.

> [!resposta] Ver a resolução
>
> Metade do ângulo: $\cos 45° + \operatorname{sen} 45°\,k = \frac{\sqrt{2}}{2}(1 + k)$

## Difícil

**11.** Com que velocidade a curva do exercício 6 sai do primeiro ponto?

> [!resposta] Ver a resolução
>
> $3(P_1 - P_0) = 3(0, 4) = (0, 12)$.
>
> Sai na direção do segundo ponto, reto para cima.

**12.** Corte essa curva ao meio em duas Béziers. Quais são os pontos de controle da primeira?

> [!resposta] Ver a resolução
>
> Vá tirando meios (Casteljau): $(0, 2)$, $(2, 4)$, $(4, 2)$. Depois $(1, 3)$, $(3, 3)$. Depois $(2, 3)$.
>
> Pegue o primeiro de cada fila: $(0, 0)$, $(0, 2)$, $(1, 3)$, $(2, 3)$.

**13.** Dois trilhos paralelos seguem a direção $(1, 0, 2)$. Em que ponto da tela eles parecem se encontrar, com $f = 1$?

> [!resposta] Ver a resolução
>
> Um ponto do trilho: $(a + t, b, c + 2t)$. Na tela: $\left(\frac{a + t}{c + 2t}, \frac{b}{c + 2t}\right)$.
>
> Com $t \to \infty$: $\left(\frac{1}{2}, 0\right)$, sem importar $a$, $b$ e $c$.
>
> É o **ponto de fuga** daquela direção.

**14.** Um raio desce de $(1, 1, 10)$. Ele atinge o triângulo $(0, 0, 0)$, $(4, 0, 0)$, $(0, 4, 8)$? Onde?

> [!resposta] Ver a resolução
>
> O plano do triângulo é $z = 2y$: em $(1, 1)$, altura 2.
>
> Pesos: $\beta = \frac{1}{4}$ e $\gamma = \frac{1}{4}$, então $\alpha = \frac{1}{2}$. Todos positivos: **dentro**.
>
> Atinge em $(1, 1, 2)$.

**15.** Uma câmera tem sensor de 36 mm de largura. Que ângulo ela enxerga com lente de 50 mm? E de 24 mm?

> [!resposta] Ver a resolução
>
> $2\arctg\frac{18}{50} \approx 39,6°$.
>
> $2\arctg\frac{18}{24} \approx 73,7°$.
>
> Lente curta, visão larga.

## Muito difícil

**16.** Uma Bézier cúbica quer imitar um quarto de círculo, com controles $(1, 0)$, $(1, k)$, $(k, 1)$, $(0, 1)$. Que $k$ faz o meio cair em cima do círculo?

> [!resposta] Ver a resolução
>
> $x\left(\frac{1}{2}\right) = \frac{1 + 3 + 3k}{8} = \frac{\sqrt{2}}{2}$
>
> $k = \frac{4\sqrt{2} - 4}{3} \approx 0,5523$.
>
> O resto erra menos de 0,03%. Exato, nunca: polinômio não faz círculo.

**17.** Gire $90°$ em torno do eixo $x$ e depois $90°$ em torno do $z$. Que giro único faz o mesmo?

> [!resposta] Ver a resolução
>
> O último vai à esquerda: $\frac{1}{2}(1 + k)(1 + i) = \frac{1}{2}(1 + i + k + ki) = \frac{1}{2}(1 + i + j + k)$.
>
> Metade do ângulo tem cosseno $\frac{1}{2}$: $60°$. O giro é de **$120°$**.
>
> Eixo: $(1, 1, 1)$, a diagonal do cubo.

**18.** Uma lâmpada está a 3 m do chão, bem em cima de uma bola de raio 1 m que está no chão. Qual é o raio da sombra?

> [!resposta] Ver a resolução
>
> Da lâmpada ao centro da bola: 2 m. O raio de luz que raspa a bola faz ângulo com $\operatorname{sen}\alpha = \frac{1}{2}$: $30°$.
>
> No chão: $3\tg 30° = \sqrt{3} \approx 1,73$ m.

**19.** Em uma foto, o ponto de fuga da estrada é a origem, e dois postes seguidos aparecem a 12 e 6 cm dela. Eles são igualmente espaçados e o primeiro está a uma distância da câmera igual ao espaço entre eles. Onde aparecem os próximos dois?

> [!resposta] Ver a resolução
>
> Na foto, a posição é $\frac{c}{z}$. Os $z$ estão em $1, 2, 3, 4$ (em espaços).
>
> $\frac{12}{1}, \frac{12}{2}, \frac{12}{3}, \frac{12}{4}$: **4 cm** e **3 cm**.
>
> Igual no mundo vira harmônico na foto: por isso o fundo parece amontoado.

**20.** Um jogo precisa da posição no meio entre “sem giro” ($q = 1$) e “giro de $90°$ em $z$”. Mostre que basta somar os dois quatérnios e acertar o tamanho.

> [!resposta] Ver a resolução
>
> Soma: $1 + \frac{\sqrt{2}}{2} + \frac{\sqrt{2}}{2}k$.
>
> Razão entre as partes: $\frac{0,7071}{1,7071} \approx 0,4142 = \tg 22,5°$.
>
> Metade do ângulo é $22,5°$: giro de **$45°$**. Dois quatérnios de tamanho 1 são lados de um losango, e a soma é a diagonal, que divide o ângulo ao meio.

## Errou algum? Volte aqui

- **1, 6, 11 e 16:** [Curvas de Bézier](/conceitos/curvas-de-bezier)
- **12:** [Splines: emendar curvas](/conceitos/splines)
- **2 e 8:** [Coordenadas homogêneas](/conceitos/coordenadas-homogeneas)
- **4 e 7:** [Normal de uma superfície em 3D](/conceitos/normal-de-uma-superficie)
- **5, 9, 14 e 18:** [Interseção de raio com objetos](/conceitos/intersecao-de-raio-com-objetos)
- **3, 13, 15 e 19:** [Projeção em perspectiva](/conceitos/projecao-em-perspectiva)
- **10, 17 e 20:** [Quatérnios: girar em 3D](/conceitos/quaternios)
