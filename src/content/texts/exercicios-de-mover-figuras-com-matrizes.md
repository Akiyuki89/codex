> [!analogia] O editor de fotos
>
> Girar, espelhar, esticar, inclinar: cada botão do editor de fotos é uma **matriz**. Apertar vários em seguida é multiplicar as matrizes, e o programa pode juntar tudo em uma só antes de mexer nos pixels. E a ordem importa: girar e depois esticar não dá a mesma foto que esticar e depois girar.

```figura
titulo: Incline a casinha
plano: -2 6 -0.6 4
altura: igual
controle: k -1 1.5 0.5 0.25
leitura: cisalhamento de {k}
poligono neutro: 0 0 2 0 2 2 1 3 0 2
poligono verde: 0 0 2 0 2+2*k 2 1+3*k 3 2*k 2
```

## Um exercício feito do começo ao fim

Um movimento que não está na lista: **dobre a largura e depois gire $90°$. Qual é a matriz única, e para onde vai $(1, 3)$?**

```conta
Juntar dois movimentos em uma matriz
E = \begin{pmatrix} 2 & 0 \\ 0 & 1 \end{pmatrix} | esticar: o $x$ dobra e o $y$ fica como está
G = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix} | girar $90°$: $(1, 0)$ vai para $(0, 1)$, e $(0, 1)$ para $(-1, 0)$
GE | o primeiro movimento fica à **direita**, encostado no vetor
GE = \begin{pmatrix} 0 & -1 \\ 2 & 0 \end{pmatrix} | linha vezes coluna: $0 \cdot 2 - 1 \cdot 0 = 0$, $\ 1 \cdot 2 = 2$
GE\,\begin{pmatrix} 1 \\ 3 \end{pmatrix} = \begin{pmatrix} -3 \\ 2 \end{pmatrix} | use a matriz única no ponto
(1, 3) \to (2, 3) \to (-3, 2) | prova real, um movimento de cada vez: o mesmo ponto
```

## Fácil

**1.** O que faz $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$ com uma figura?

> [!resposta] Ver a resolução
>
> Multiplique por um ponto qualquer: $(x, y) \to (2x, 2y)$. As duas casas dobram.
>
> A figura fica duas vezes maior em cada direção, com o centro na origem parado.
>
> A área é multiplicada pelo determinante: $2 \cdot 2 - 0 = 4$. Um quadrado de lado 1 vira um de lado 2, com área 4.

**2.** Gire $(0, 3)$ de $90°$.

> [!resposta] Ver a resolução
>
> O giro de $90°$ leva $(x, y)$ em $(-y, x)$. Com a matriz:
>
> $$
> \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 0 \\ 3 \end{pmatrix} = \begin{pmatrix} 0 - 3 \\ 0 + 0 \end{pmatrix} = \begin{pmatrix} -3 \\ 0 \end{pmatrix}
> $$
>
> O ponto estava no alto do eixo $y$, e foi parar no lado esquerdo do eixo $x$, à mesma distância 3.

**3.** Reflita $(5, -2)$ no eixo $x$. Qual é a matriz?

> [!resposta] Ver a resolução
>
> O eixo $x$ é o espelho. Quem está 2 abaixo aparece 2 acima: $(5, -2) \to (5, 2)$.
>
> Para a matriz, reflita a base. $(1, 0)$ está no espelho e fica. $(0, 1)$ vai para $(0, -1)$. Em colunas:
>
> $$
> \begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}
> $$
>
> Confira: $(1 \cdot 5,\ -1 \cdot (-2)) = (5, 2)$.

**4.** Onde $\begin{pmatrix} 1 & 3 \\ 0 & 1 \end{pmatrix}$ leva $(2, 1)$?

> [!resposta] Ver a resolução
>
> Multiplique linha por coluna:
>
> $$
> \begin{pmatrix} 1 & 3 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 2 \\ 1 \end{pmatrix} = \begin{pmatrix} 2 + 3 \cdot 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 5 \\ 1 \end{pmatrix}
> $$
>
> A altura não mudou, e o ponto escorregou para a direita 3 vezes a sua altura. É o **cisalhamento**.

**5.** Escreva a matriz que projeta no eixo $x$. Qual é o determinante?

> [!resposta] Ver a resolução
>
> Projetar no eixo $x$ é guardar o $x$ e zerar a altura: $(x, y) \to (x, 0)$.
>
> A base: $(1, 0) \to (1, 0)$ e $(0, 1) \to (0, 0)$. Em colunas:
>
> $$
> \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}
> $$
>
> Determinante: $1 \cdot 0 - 0 \cdot 0 = 0$. Tudo vira uma linha, que não tem área, e por isso não há como desfazer.

## Médio

**6.** Gire $(\sqrt{2}, 0)$ de $45°$.

> [!resposta] Ver a resolução
>
> A primeira coluna do giro é $(\cos\theta, \operatorname{sen}\theta)$, e o ponto só tem a primeira casa.
>
> Os dois valores em $45°$ são $\frac{\sqrt{2}}{2}$:
>
> $$
> \sqrt{2} \cdot \frac{\sqrt{2}}{2} = \frac{2}{2} = 1
> $$
>
> O ponto novo é $(1, 1)$. Confira a distância: $\sqrt{1 + 1} = \sqrt{2}$, a mesma de antes.

**7.** Reflita no eixo $x$ e **depois** gire $90°$. Que movimento único é esse?

> [!resposta] Ver a resolução
>
> O primeiro movimento fica à direita: giro vezes reflexão.
>
> $$
> \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}
> $$
>
> Linha 1: $0 \cdot 1 - 1 \cdot 0 = 0$ e $0 \cdot 0 + (-1)(-1) = 1$. Linha 2: $1$ e $0$.
>
> O resultado leva $(x, y)$ em $(y, x)$: é o **espelho** na reta $y = x$.
>
> Confira com $(3, 1)$: refletido, $(3, -1)$. Girado, $(1, 3)$.

**8.** Ache a matriz da projeção na reta de $(3, 4)$.

> [!resposta] Ver a resolução
>
> A projeção de $\vec{v}$ na reta de $\vec{u}$ é $\frac{\vec{u} \cdot \vec{v}}{\vec{u} \cdot \vec{u}}\vec{u}$, e em matriz isso é $\frac{\vec{u}\vec{u}^{\,T}}{\vec{u} \cdot \vec{u}}$.
>
> Embaixo: $3^2 + 4^2 = 25$. Em cima, coluna vezes linha: $3 \cdot 3$, $3 \cdot 4$, $4 \cdot 3$ e $4 \cdot 4$.
>
> $$
> P = \frac{1}{25}\begin{pmatrix} 9 & 12 \\ 12 & 16 \end{pmatrix}
> $$
>
> Prova real: $(3, 4)$ já está na reta e não pode mudar. $\frac{9 \cdot 3 + 12 \cdot 4}{25} = \frac{75}{25} = 3$.

**9.** E a do espelho nessa mesma reta?

> [!resposta] Ver a resolução
>
> Para refletir $\vec{v}$, vá até a projeção $P\vec{v}$ e ande outra vez a mesma distância. O caminho é $P\vec{v} - \vec{v}$:
>
> $$
> \vec{v} + 2(P\vec{v} - \vec{v}) = 2P\vec{v} - \vec{v}
> $$
>
> A matriz é $2P - I$. Com denominador 25, $I$ tem 25 na diagonal: $18 - 25 = -7$, $\ 24$, $\ 24$ e $32 - 25 = 7$.
>
> $$
> \frac{1}{25}\begin{pmatrix} -7 & 24 \\ 24 & 7 \end{pmatrix}
> $$
>
> Prova real: $(3, 4)$ está no espelho e fica. $\frac{-21 + 96}{25} = 3$ e $\frac{72 + 28}{25} = 4$.

**10.** Dobre o tamanho com centro em $(3, 1)$. Escreva a transformação.

> [!resposta] Ver a resolução
>
> A matriz só sabe dobrar com centro na origem. Então leve o centro até lá, dobre e volte.
>
> Leve: $x - 3$ e $y - 1$. Dobre: $2(x - 3)$ e $2(y - 1)$. Volte: some 3 e 1.
>
> $$
> x' = 2(x - 3) + 3 = 2x - 3
> $$
>
> $$
> y' = 2(y - 1) + 1 = 2y - 1
> $$
>
> Prova real: o centro tem de ficar parado. $2 \cdot 3 - 3 = 3$ e $2 \cdot 1 - 1 = 1$.
>
> É uma transformação **afim**: uma matriz mais uma translação.

## Difícil

**11.** Que movimento é $\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> As colunas dizem para onde vai a base. $(1, 0) \to (0, -1)$: o da direita desceu. $(0, 1) \to (1, 0)$: o de cima foi para a direita.
>
> Os dois andaram no sentido do relógio, um quarto de volta: giro de **$-90°$**.
>
> Confira pela fórmula: $\cos(-90°) = 0$ e $\operatorname{sen}(-90°) = -1$. No giro, $-\operatorname{sen}$ fica em cima, à direita: $1$. Bateu.

**12.** Gire $(1, 2, 3)$ de $90°$ em torno do eixo $x$ (de $y$ para $z$).

> [!resposta] Ver a resolução
>
> Girar em torno do eixo $x$ deixa o $x$ parado: continua 1.
>
> No plano $yz$, é o giro de $90°$ comum, $(a, b) \to (-b, a)$. Com $(2, 3)$: $(-3, 2)$.
>
> Junte: $(1, -3, 2)$. Confira o tamanho ao quadrado: $1 + 4 + 9 = 14$ antes, e $1 + 9 + 4 = 14$ depois.

**13.** Primeiro cisalhe com $k = 2$ (na horizontal), depois dobre a altura. Ache a matriz e a que desfaz.

> [!resposta] Ver a resolução
>
> O cisalhamento é o primeiro, então fica à direita:
>
> $$
> \begin{pmatrix} 1 & 0 \\ 0 & 2 \end{pmatrix}\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 0 & 2 \end{pmatrix}
> $$
>
> Para desfazer, inverta. Determinante: $1 \cdot 2 - 2 \cdot 0 = 2$. Troque a diagonal, mude o sinal do 2 e divida por 2:
>
> $$
> \frac{1}{2}\begin{pmatrix} 2 & -2 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & -1 \\ 0 & \frac{1}{2} \end{pmatrix}
> $$
>
> Ela corta a altura ao meio e depois desinclina, na ordem contrária.
>
> Teste com $(1, 1)$: vai para $(3, 2)$, e volta em $(3 - 2,\ 1) = (1, 1)$.

**14.** Que matriz leva o quadrado unitário no paralelogramo $(0, 0)$, $(3, 1)$, $(4, 4)$, $(1, 3)$? Qual é a área?

> [!resposta] Ver a resolução
>
> O quadrado unitário tem cantos $(1, 0)$ e $(0, 1)$ ao lado da origem. Eles vão para os vizinhos da origem no paralelogramo: $(3, 1)$ e $(1, 3)$.
>
> Essas imagens são as colunas: $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$.
>
> Confira o canto oposto: $(1, 1) \to (3 + 1,\ 1 + 3) = (4, 4)$, como pedido.
>
> Área: o quadrado tem área 1, multiplicada pelo determinante, $3 \cdot 3 - 1 \cdot 1 = 8$.

**15.** Reflita no eixo $x$ e depois na reta a $30°$ dele. O que dá?

> [!resposta] Ver a resolução
>
> Siga um ponto pelo ângulo que ele faz com o eixo $x$. Refletir em uma reta de ângulo $\alpha$ leva o ângulo $t$ em $2\alpha - t$.
>
> No eixo $x$, $\alpha = 0$: $t \to -t$.
>
> Na reta a $30°$: $-t \to 60° - (-t) = t + 60°$.
>
> Todo ponto ganhou $60°$, e a distância à origem não mudou: é um **giro de $60°$**.
>
> Dois espelhos dão um giro do dobro do ângulo entre eles, no sentido do primeiro para o segundo.

## Muito difícil

**16.** Programas antigos giravam fotos só com **cisalhamentos**. Mostre, com $\theta = 90°$, que três bastam: horizontal, vertical, horizontal.

> [!resposta] Ver a resolução
>
> O primeiro movimento fica à direita, mas aqui os de fora são iguais. Multiplique os dois primeiros da esquerda:
>
> $$
> \begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ 1 & 1 \end{pmatrix}
> $$
>
> Linha 1: $1 \cdot 1 - 1 \cdot 1 = 0$ e $1 \cdot 0 - 1 \cdot 1 = -1$. Agora vezes o terceiro:
>
> $$
> \begin{pmatrix} 0 & -1 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}
> $$
>
> Linha 2: $1 \cdot 1 + 1 \cdot 0 = 1$ e $1 \cdot (-1) + 1 \cdot 1 = 0$. É o giro de $90°$.
>
> Em geral, os números são $-\tg\frac{\theta}{2}$, $\operatorname{sen}\theta$ e $-\tg\frac{\theta}{2}$. Em $90°$, $\tg 45° = 1$ e $\operatorname{sen} 90° = 1$, como usamos.
>
> Nenhum pixel se perde, porque cisalhar só escorrega linhas.

**17.** $\begin{pmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}$ leva o eixo $x$ no $y$, o $y$ no $z$ e o $z$ no $x$. Que giro é?

> [!resposta] Ver a resolução
>
> **O eixo** é quem não se mexe. A matriz leva $(x, y, z)$ em $(z, x, y)$. Ficar igual pede $z = x$, $x = y$ e $y = z$: a direção $(1, 1, 1)$.
>
> **O ângulo** sai do traço. Todo giro no espaço tem traço $1 + 2\cos\theta$: o 1 é do eixo, e os dois cossenos são do plano que gira.
>
> Aqui a diagonal é toda zero:
>
> $$
> 1 + 2\cos\theta = 0 \Rightarrow \cos\theta = -\frac{1}{2}
> $$
>
> Então $\theta = 120°$. Confira: três giros de $120°$ dão $360°$, e $x \to y \to z \to x$ volta ao começo em 3 passos.

**18.** Ache a transformação afim que leva $(0, 0) \to (1, 1)$, $(1, 0) \to (3, 2)$ e $(0, 1) \to (0, 4)$. Por quanto multiplica as áreas?

> [!resposta] Ver a resolução
>
> A afim é $\vec{x} \to A\vec{x} + \vec{b}$. Na origem, $A\vec{0} = \vec{0}$ e sobra $\vec{b}$: então $\vec{b} = (1, 1)$.
>
> $(1, 0)$ dá a primeira coluna mais $\vec{b}$. Logo a coluna é $(3, 2) - (1, 1) = (2, 1)$.
>
> $(0, 1)$ dá a segunda: $(0, 4) - (1, 1) = (-1, 3)$.
>
> $$
> \begin{pmatrix} 2 & -1 \\ 1 & 3 \end{pmatrix}\vec{x} + \begin{pmatrix} 1 \\ 1 \end{pmatrix}
> $$
>
> As áreas são multiplicadas pelo determinante: $2 \cdot 3 - (-1) \cdot 1 = 7$ vezes. A translação não muda área.
>
> Três pontos determinam tudo: é como se encaixa uma textura em um triângulo.

**19.** Olhe um cubo bem na direção da diagonal $(1, 1, 1)$. Mostre que as três arestas do canto aparecem do mesmo tamanho e a $120°$.

> [!resposta] Ver a resolução
>
> Olhar na direção $(1, 1, 1)$ é projetar no plano perpendicular a ela: tire de cada aresta a parte que está nessa direção.
>
> Para $(1, 0, 0)$, a parte é $\frac{1}{3}(1, 1, 1)$, porque o produto escalar é 1 e $1 + 1 + 1 = 3$:
>
> $$
> (1, 0, 0) - \frac{1}{3}(1, 1, 1) = \left(\frac{2}{3}, -\frac{1}{3}, -\frac{1}{3}\right)
> $$
>
> As outras duas dão os mesmos números em outra ordem, então têm o mesmo **tamanho**: $\sqrt{\frac{4 + 1 + 1}{9}} = \sqrt{\frac{2}{3}} \approx 0,816$.
>
> **Ângulo.** Produto escalar das duas primeiras: $-\frac{2}{9} - \frac{2}{9} + \frac{1}{9} = -\frac{1}{3}$. Divida pelos dois tamanhos, cujo produto é $\frac{2}{3}$:
>
> $$
> \cos\theta = \frac{-1/3}{2/3} = -\frac{1}{2}
> $$
>
> $\theta = 120°$. É a vista **isométrica** dos jogos.

**20.** Gire $(3, 0, 0)$ de $180°$ em torno do eixo $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> Meia volta em torno de um eixo mantém a parte que está no eixo e inverte a que está de lado.
>
> Escreva $\vec{v} = \vec{p} + \vec{r}$, com $\vec{p}$ no eixo. O resultado é $\vec{p} - \vec{r} = \vec{p} - (\vec{v} - \vec{p}) = 2\vec{p} - \vec{v}$.
>
> Projeção no eixo: $\frac{(3, 0, 0) \cdot (1, 1, 1)}{3} = \frac{3}{3} = 1$, então $\vec{p} = (1, 1, 1)$.
>
> $$
> 2(1, 1, 1) - (3, 0, 0) = (-1, 2, 2)
> $$
>
> Prova real: o tamanho é $\sqrt{1 + 4 + 4} = 3$, como antes. E a projeção no eixo também: $-1 + 2 + 2 = 3$.

## Errou algum? Volte aqui

- **1 e 3:** [Escala e reflexão](/conceitos/escala-e-reflexao)
- **2, 6 e 11:** [Rotação com matrizes](/conceitos/rotacao-com-matrizes)
- **4 e 16:** [Cisalhamento](/conceitos/cisalhamento)
- **5, 8, 9 e 19:** [Projeção como matriz](/conceitos/projecao-como-matriz)
- **7, 13, 14 e 15:** [Compor e desfazer transformações](/conceitos/compor-e-desfazer-transformacoes)
- **10 e 18:** [Transformações afins](/conceitos/transformacoes-afins)
- **12, 17 e 20:** [Girar em torno de um eixo qualquer](/conceitos/girar-em-torno-de-um-eixo)
