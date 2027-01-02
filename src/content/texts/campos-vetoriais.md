> [!definicao]
>
> Um **campo vetorial** coloca uma **seta** em cada ponto. No plano, são duas funções juntas, uma para cada direção:

$$
\vec{F}(x, y) = \big(P(x, y),\; Q(x, y)\big)
$$

> [!analogia] O mapa do vento na previsão do tempo
>
> Na televisão, o mapa do vento é cheio de **setinhas**. Cada uma diz, naquele lugar, para onde o vento sopra e com que força. Um número só não bastaria: “20 km/h” sem direção não ajuda o piloto. Isso é um campo vetorial: em cada ponto do mapa, uma seta.

```figura
titulo: Três ventos bem diferentes
plano: -3 3 -2.4 2.4
altura: igual
passo: (1; 0,3): o vento é igual em todo lugar.
campo verde: 1 0.3 0.8
passo: (x, y): tudo foge do centro, e mais forte longe dele.
campo ambar: x y 0.8
ponto ambar: 0 0
passo: (−y, x): tudo gira em volta do centro.
campo lilas: -y x 0.8
ponto lilas: 0 0
```

## Desenhar à mão

**$\vec{F}(x, y) = (-y, x)$.** Escolha pontos, faça a conta e desenhe a seta **saindo** do ponto:

| Ponto | Seta |
| --- | --- |
| $(1, 0)$ | $(0, 1)$: para cima |
| $(0, 1)$ | $(-1, 0)$: esquerda |
| $(-1, 0)$ | $(0, -1)$: para baixo |
| $(0, 2)$ | $(-2, 0)$: esquerda, maior |

Quatro ou cinco pontos já contam a história: um **giro** no sentido anti-horário.

```conta
A última linha da tabela, devagar
\vec{F}(x, y) = (-y,\; x) | a regra: troque as letras de lugar e ponha menos na primeira
\vec{F}(0, 2) = (-2,\; 0) | $x = 0$ e $y = 2$
\lVert \vec{F}(0, 2) \rVert = \sqrt{(-2)^2 + 0^2} = 2 | o tamanho da seta
(0, 2) + (-2, 0) = (-2, 2) | onde fica a ponta: some a seta ao ponto de onde ela sai
```

```conta
Por que ele gira
(x, y) \cdot (-y, x) = x \cdot (-y) + y \cdot x | o raio multiplicado pela seta, casa por casa
= -xy + xy = 0 | produto escalar zero: a seta é **perpendicular** ao raio
\sqrt{(-y)^2 + x^2} = \sqrt{x^2 + y^2} | e o tamanho é a distância ao centro: longe, gira mais forte
```

A seta nunca puxa para dentro nem empurra para fora. Por isso o campo gira em círculos.

## Onde aparecem

| Campo | A seta diz |
| --- | --- |
| velocidade de um rio | para onde a água vai |
| gravidade | para onde puxa |
| campo elétrico | a força em uma carga |
| [gradiente](/conceitos/gradiente-de-uma-funcao) | a maior subida |

**Gravidade de um planeta na origem.** Aponta para o centro e enfraquece com o quadrado da distância:

$$
\vec{F} = -\frac{k}{r^2}\, \hat{r} = -\frac{k\,(x, y, z)}{r^3}
$$

> [!atencao] Por que r³ embaixo, se a força cai com r²?
>
> O vetor $(x, y, z)$ tem tamanho $r$. Um dos $r$ de baixo só serve para deixá-lo com tamanho 1. Sobra $r^2$.

```conta
Conferir em $(0, 3, 4)$, com $k = 50$
r = \sqrt{0 + 9 + 16} = 5 | a distância até o planeta
\vec{F} = -\frac{50\,(0, 3, 4)}{5^3} = -\frac{50\,(0, 3, 4)}{125} | ponha na fórmula com $r^3$
= -0,4 \cdot (0, 3, 4) = (0;\ -1,2;\ -1,6) | $\frac{50}{125} = 0,4$; o menos vira a seta para o centro
\sqrt{1,2^2 + 1,6^2} = \sqrt{4} = 2 | o tamanho da seta
\frac{k}{r^2} = \frac{50}{25} = 2 | bate com a lei do quadrado da distância
```

## Linhas de fluxo

Solte uma folha na correnteza. O caminho dela é uma **linha de fluxo**: em cada ponto, a curva segue a seta.

$$
x'(t) = P(x, y) \qquad\qquad y'(t) = Q(x, y)
$$

```figura
titulo: Solte a folha e veja o caminho
plano: -3 3 -2.4 2.4
altura: igual
controle: tempo 0 1.9 0.6 0.1
leitura: tempo {tempo}: folha em x = {0.4*exp(tempo)}
campo neutro: x -y 0.75
parametrica verde: 0.4*exp(t) 2.2*exp(-t) 0 2
parametrica lilas: -0.4*exp(t) 2.2*exp(-t) 0 2
parametrica lilas: 0.4*exp(t) -2.2*exp(-t) 0 2
ponto ambar: 0.4*exp(tempo) 2.2*exp(-tempo)
```

O campo é $(x, -y)$: estica na horizontal e aperta na vertical. A folha sai de $(0,4;\ 2,2)$.

```conta
O caminho da folha
x' = x \qquad y' = -y | a velocidade da folha é a seta do lugar em que ela está
x = 0,4e^t | a função que é igual à própria derivada, começando em 0,4
y = 2,2e^{-t} | a derivada dela é menos ela mesma; começa em 2,2
x \cdot y = 0,4 \cdot 2,2 \cdot e^t \cdot e^{-t} | multiplique para eliminar o tempo
xy = 0,88 \cdot e^0 = 0,88 | os expoentes se cancelam: o produto nunca muda
y = \frac{0,88}{x} | o desenho do caminho: uma hipérbole
```

Confira em $t = 1$: $x = 1,087$ e $y = 0,809$. O produto é $0,88$, um ponto da mesma [hipérbole](/conceitos/funcoes-racionais).

Achar essas curvas é resolver uma [equação diferencial](/conceitos/o-que-e-uma-equacao-diferencial).

## Todo gradiente é um campo

Se $f = x^2 y$, então $\nabla f = (2xy, x^2)$: uma seta por ponto. A pergunta que vale ouro é a contrária: dado um campo, existe uma função $f$ da qual ele é o gradiente? Quando existe, o campo é [conservativo](/conceitos/campos-conservativos), e tudo fica mais fácil.

> [!nao] Desenhar a seta partindo da origem
>
> O vetor $(0, 1)$ calculado em $(1, 0)$ é desenhado **a partir de** $(1, 0)$. É o vento daquele lugar.

## Indo mais fundo: ninguém penteia um coco

Tente pentear um coco peludo, com os fios sempre deitados e sem falha. Não dá: sobra sempre pelo menos um **redemoinho**. É um teorema: todo campo vetorial contínuo, tangente a uma esfera, tem de zerar em algum ponto.

Consequência imediata, se tratarmos o vento horizontal como um campo contínuo: neste exato instante, há pelo menos um ponto da Terra em que ele é **zero**. Não importa o tamanho das tempestades. E se o planeta tivesse a forma de uma **rosquinha**? Aí daria para pentear, com todos os fios dando a volta no mesmo sentido. É o motivo de os reatores de fusão nuclear terem forma de rosquinha: o campo magnético precisa abraçar o plasma sem nenhum ponto falho, e em uma esfera isso é impossível.

## Treine

**1.** Calcule $\vec{F} = (x + y,\, xy)$ no ponto $(2, 3)$.

> [!resposta] Ver a resposta
>
> Primeira casa: $x + y = 2 + 3 = 5$.
>
> Segunda casa: $xy = 2 \cdot 3 = 6$.
>
> **$(5, 6)$**, desenhado a partir de $(2, 3)$.

**2.** Como é o campo $(-x, -y)$?

> [!resposta] Ver a resposta
>
> Em $(2, 0)$, a seta é $(-2, 0)$: para a esquerda, para o centro. Em $(0, 3)$, é $(0, -3)$: para baixo, para o centro.
>
> **Todas as setas apontam para o centro**, e são maiores longe dele. É um ralo.

**3.** Em que ponto $\vec{F} = (y - 1,\, x + 2)$ é zero?

> [!resposta] Ver a resposta
>
> As duas casas têm de zerar.
>
> $y - 1 = 0$ dá $y = 1$. $x + 2 = 0$ dá $x = -2$.
>
> No ponto **$(-2, 1)$**.
