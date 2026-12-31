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

## Fácil

**1.** O que faz $\begin{pmatrix} 2 & 0 \\ 0 & 2 \end{pmatrix}$ com uma figura?

> [!resposta] Ver a resolução
>
> Dobra tudo, com centro na origem. A área fica 4 vezes maior.

**2.** Gire $(0, 3)$ de $90°$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 0 \\ 3 \end{pmatrix} = (-3, 0)$

**3.** Reflita $(5, -2)$ no eixo $x$. Qual é a matriz?

> [!resposta] Ver a resolução
>
> $(5, 2)$, com $\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix}$.

**4.** Onde $\begin{pmatrix} 1 & 3 \\ 0 & 1 \end{pmatrix}$ leva $(2, 1)$?

> [!resposta] Ver a resolução
>
> $(2 + 3, 1) = (5, 1)$. O ponto escorregou 3 vezes a sua altura.

**5.** Escreva a matriz que projeta no eixo $x$. Qual é o determinante?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$, com determinante **0**: tudo vira uma linha.

## Médio

**6.** Gire $(\sqrt{2}, 0)$ de $45°$.

> [!resposta] Ver a resolução
>
> $(\sqrt{2}\cos 45°, \sqrt{2}\operatorname{sen} 45°) = (1, 1)$

**7.** Reflita no eixo $x$ e **depois** gire $90°$. Que movimento único é esse?

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 0 & -1 \end{pmatrix} = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$.
>
> Troca $x$ com $y$: o espelho na reta $y = x$.

**8.** Ache a matriz da projeção na reta de $(3, 4)$.

> [!resposta] Ver a resolução
>
> $\frac{\vec{u}\vec{u}^{\,T}}{\vec{u} \cdot \vec{u}} = \frac{1}{25}\begin{pmatrix} 9 & 12 \\ 12 & 16 \end{pmatrix}$

**9.** E a do espelho nessa mesma reta?

> [!resposta] Ver a resolução
>
> Refletir é ir até a projeção e andar outra vez: $2P - I$.
>
> $\frac{1}{25}\begin{pmatrix} -7 & 24 \\ 24 & 7 \end{pmatrix}$. Confira: $(3, 4)$ fica no lugar.

**10.** Dobre o tamanho com centro em $(3, 1)$. Escreva a transformação.

> [!resposta] Ver a resolução
>
> Leve o centro à origem, dobre e volte: $2(x - 3) + 3$ e $2(y - 1) + 1$.
>
> $x' = 2x - 3$ e $y' = 2y - 1$. É **afim**: uma matriz mais uma translação.

## Difícil

**11.** Que movimento é $\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> $(1, 0) \to (0, -1)$ e $(0, 1) \to (1, 0)$.
>
> Giro de $-90°$, no sentido do relógio.

**12.** Gire $(1, 2, 3)$ de $90°$ em torno do eixo $x$ (de $y$ para $z$).

> [!resposta] Ver a resolução
>
> O $x$ fica. No plano $yz$: $(2, 3) \to (-3, 2)$.
>
> $(1, -3, 2)$

**13.** Primeiro cisalhe com $k = 2$ (na horizontal), depois dobre a altura. Ache a matriz e a que desfaz.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 2 \end{pmatrix}\begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 0 & 2 \end{pmatrix}$.
>
> Inversa: $\begin{pmatrix} 1 & -1 \\ 0 & \frac{1}{2} \end{pmatrix}$. Ela corta a altura ao meio e depois desinclina.

**14.** Que matriz leva o quadrado unitário no paralelogramo $(0, 0)$, $(3, 1)$, $(4, 4)$, $(1, 3)$? Qual é a área?

> [!resposta] Ver a resolução
>
> As colunas são os vizinhos da origem: $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$.
>
> Área: $9 - 1 = 8$.

**15.** Reflita no eixo $x$ e depois na reta a $30°$ dele. O que dá?

> [!resposta] Ver a resolução
>
> Dois espelhos com $30°$ entre eles fazem um giro do **dobro**: $60°$.
>
> No sentido do primeiro para o segundo.

## Muito difícil

**16.** Programas antigos giravam fotos só com **cisalhamentos**. Mostre, com $\theta = 90°$, que três bastam: horizontal, vertical, horizontal.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix}\begin{pmatrix} 1 & -1 \\ 0 & 1 \end{pmatrix}$.
>
> Os dois primeiros: $\begin{pmatrix} 0 & -1 \\ 1 & 1 \end{pmatrix}$. Vezes o terceiro: $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$. É o giro!
>
> Em geral, os números são $-\tg\frac{\theta}{2}$, $\operatorname{sen}\theta$ e $-\tg\frac{\theta}{2}$. Nenhum pixel se perde, porque cisalhar só escorrega linhas.

**17.** $\begin{pmatrix} 0 & 0 & 1 \\ 1 & 0 & 0 \\ 0 & 1 & 0 \end{pmatrix}$ leva o eixo $x$ no $y$, o $y$ no $z$ e o $z$ no $x$. Que giro é?

> [!resposta] Ver a resolução
>
> O vetor que não se mexe é $(1, 1, 1)$: é o eixo.
>
> O traço é $1 + 2\cos\theta = 0$, então $\cos\theta = -\frac{1}{2}$.
>
> $120°$. Repetindo 3 vezes, volta ao começo.

**18.** Ache a transformação afim que leva $(0, 0) \to (1, 1)$, $(1, 0) \to (3, 2)$ e $(0, 1) \to (0, 4)$. Por quanto multiplica as áreas?

> [!resposta] Ver a resolução
>
> $\vec{b} = (1, 1)$. As colunas são as diferenças: $(2, 1)$ e $(-1, 3)$.
>
> $\begin{pmatrix} 2 & -1 \\ 1 & 3 \end{pmatrix}\vec{x} + (1, 1)$
>
> Áreas: $6 + 1 = 7$ vezes. Três pontos e três imagens bastam: é como se encaixa uma textura em um triângulo.

**19.** Olhe um cubo bem na direção da diagonal $(1, 1, 1)$. Mostre que as três arestas do canto aparecem do mesmo tamanho e a $120°$.

> [!resposta] Ver a resolução
>
> Projete $(1, 0, 0)$ no plano perpendicular a $(1, 1, 1)$: $(1, 0, 0) - \frac{1}{3}(1, 1, 1) = \left(\frac{2}{3}, -\frac{1}{3}, -\frac{1}{3}\right)$. As outras são iguais, com as casas trocadas.
>
> Tamanho: $\sqrt{\frac{6}{9}} \approx 0,816$, nas três.
>
> Produto escalar entre duas: $-\frac{3}{9} = -\frac{1}{3}$. Cosseno: $-\frac{1}{3} \div \frac{2}{3} = -\frac{1}{2}$, $120°$. É a vista **isométrica** dos jogos.

**20.** Gire $(3, 0, 0)$ de $180°$ em torno do eixo $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> Meia volta mantém a parte no eixo e inverte o resto: $2\vec{p} - \vec{v}$, com $\vec{p}$ a projeção no eixo.
>
> $\vec{p} = \frac{3}{3}(1, 1, 1) = (1, 1, 1)$.
>
> $(2, 2, 2) - (3, 0, 0) = (-1, 2, 2)$. O tamanho continua 3.

## Errou algum? Volte aqui

- **1 e 3:** [Escala e reflexão](/conceitos/escala-e-reflexao)
- **2, 6 e 11:** [Rotação com matrizes](/conceitos/rotacao-com-matrizes)
- **4 e 16:** [Cisalhamento](/conceitos/cisalhamento)
- **5, 8, 9 e 19:** [Projeção como matriz](/conceitos/projecao-como-matriz)
- **7, 13, 14 e 15:** [Compor e desfazer transformações](/conceitos/compor-e-desfazer-transformacoes)
- **10 e 18:** [Transformações afins](/conceitos/transformacoes-afins)
- **12, 17 e 20:** [Girar em torno de um eixo qualquer](/conceitos/girar-em-torno-de-um-eixo)
