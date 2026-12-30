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

> [!sim] Teste do ângulo reto
>
> $(x, y) \cdot (-y, x) = -xy + xy = 0$. A seta é sempre perpendicular a quem vem do centro, e por isso o campo gira em círculos.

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

O campo é $(x, -y)$: estica na horizontal e aperta na vertical. A folha segue $x = 0,4e^t$, $y = 2,2e^{-t}$. Multiplique os dois: $xy = 0,88$, sempre. O caminho é uma [hipérbole](/conceitos/funcoes-racionais).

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
> $(5, 6)$.

**2.** Como é o campo $(-x, -y)$?

> [!resposta] Ver a resposta
>
> Todas as setas apontam para o centro. É um ralo.

**3.** Em que ponto $\vec{F} = (y - 1,\, x + 2)$ é zero?

> [!resposta] Ver a resposta
>
> $(-2, 1)$.
