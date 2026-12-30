> [!definicao]
>
> O **gráfico** de uma função é o desenho de todos os pares $(x, f(x))$ no plano. A entrada diz quanto andar na **horizontal**, e a saída, quanto subir na **vertical**.

> [!analogia] O mapa da caminhada
>
> Um aplicativo mostra a altitude da trilha: na horizontal, os quilômetros andados; na vertical, a altura. Olhando de longe, você já sabe onde sobe, onde desce, qual é o ponto mais alto e em que trecho vai sofrer. Ninguém precisou ler uma tabela com mil números.

```figura
titulo: Do ponto à curva, com f(x) = x² − 2x − 3
plano: -3 5 -5 6
altura: 270
passo: Escolha entradas e calcule. f(0) = −3: marque o ponto (0, −3).
ponto ambar: 0 -3 | (0, −3) @ 1.4 -2.6
passo: Repita para outras entradas, dos dois lados.
ponto ambar: -2 5
ponto ambar: -1 0
ponto ambar: 0 -3
ponto ambar: 1 -4
ponto ambar: 2 -3
ponto ambar: 3 0
ponto ambar: 4 5
passo: Ligue com uma linha suave, sem quinas.
curva verde: x^2-2*x-3
ponto ambar: -2 5
ponto ambar: -1 0
ponto ambar: 0 -3
ponto ambar: 1 -4
ponto ambar: 2 -3
ponto ambar: 3 0
ponto ambar: 4 5
```

## O endereço de um ponto

O **plano cartesiano** são duas retas numéricas em cruz. Todo ponto tem um endereço com dois números, sempre na mesma ordem:

$$
(\verde{x}, \lilas{y}) = (\verde{\text{quanto andar}}, \lilas{\text{quanto subir}})
$$

O ponto $(3, 2)$ e o $(2, 3)$ são lugares diferentes. O cruzamento, $(0, 0)$, é a **origem**.

## O que procurar em um gráfico

```figura
titulo: Um passeio pela curva
plano: -3.4 3.6 -4 4.6
altura: 270
curva neutro: (x^3-4*x)/1.2
passo: Raízes: onde a curva cruza o chão. A saída é zero ali.
ponto ambar: -2 0 | −2 @ -2.4 0.6
ponto ambar: 0 0 | 0 @ 0.4 0.6
ponto ambar: 2 0 | 2 @ 1.7 0.6
passo: Crescente: da esquerda para a direita, ela sobe.
curva verde: (x^3-4*x)/1.2 -2.6 -1.15
curva verde: (x^3-4*x)/1.2 1.15 2.6
passo: Decrescente: neste trecho, ela desce.
curva erro: (x^3-4*x)/1.2 -1.15 1.15
passo: Máximo e mínimo locais: o topo do morro e o fundo do vale.
ponto lilas: -1.15 2.57 | máximo @ -1.15 3.3
ponto lilas: 1.15 -2.57 | mínimo @ 1.15 -3.3
```

| O que é | Onde olhar | Como calcular |
| --- | --- | --- |
| raízes | cruza o eixo $x$ | resolver $f(x) = 0$ |
| intercepto | cruza o eixo $y$ | calcular $f(0)$ |
| crescente | sobe para a direita | se $a < b$, então $f(a) < f(b)$ |
| decrescente | desce para a direita | se $a < b$, então $f(a) > f(b)$ |
| positiva | acima do eixo $x$ | $f(x) > 0$ |

> [!nao] Positiva e crescente são coisas diferentes
>
> Um saldo de R\$ 500 que está **caindo** é positivo e decrescente. Uma dívida que está **diminuindo** é negativa e crescente. “Positiva” fala da altura. “Crescente” fala da direção.

## Quanto sobe a cada passo

A **taxa de variação média** entre dois pontos é a subida dividida pela caminhada:

$$
\frac{\lilas{\Delta y}}{\verde{\Delta x}} = \frac{f(b) - f(a)}{b - a}
$$

O $\Delta$ (delta) quer dizer “variação”: o valor do fim menos o do começo.

**Exemplo.** Um carro estava no quilômetro 40 às 13 h e no quilômetro 220 às 15 h:

$$
\frac{220 - 40}{15 - 13} = \frac{180}{2} = 90 \text{ km/h}
$$

A unidade vem junto: quilômetros **por** hora. Isso é uma média. O velocímetro mostra a velocidade em um **instante**, e chegar nela é a missão da derivada, no Cálculo. A ponte entre as duas é [a ideia de limite](/conceitos/a-ideia-de-limite).

## Como esboçar o seu

1. Descubra o domínio: onde a curva pode existir.
2. Calcule $f(0)$ e, se der, as raízes.
3. Monte uma tabela com cinco ou seis valores, dos dois lados do zero.
4. Marque os pontos e ligue com uma linha suave, da esquerda para a direita.
5. Pergunte o que acontece bem longe, com $x$ enorme e com $x$ muito negativo.

> [!atencao] Poucos pontos enganam
>
> Com $x = 0$, $1$ e $-1$, a função $x^3 - x$ dá sempre zero. Quem parar aí desenha uma reta deitada. Se os pontos parecem simples demais, calcule valores no meio: $f(0,5) = -0,375$.

## Indo mais fundo: gráfico que mente

O mesmo dado conta histórias opostas conforme o eixo.

```figura
titulo: As vendas foram de 100 para 104
plano: 0 6 0 6
altura: 230
eixos: nenhum
passo: Com o eixo começando em 100, parece que explodiram.
retangulo erro: 1 0.8 1.4 0.4
retangulo erro: 3.6 0.8 1.4 4.4
texto neutro: 1.7 0.3 | 100
texto neutro: 4.3 0.3 | 104
passo: Com o eixo começando em zero, dá para ver o tamanho real: 4%.
retangulo verde: 1 0.8 1.4 4.2
retangulo verde: 3.6 0.8 1.4 4.37
texto neutro: 1.7 0.3 | 100
texto neutro: 4.3 0.3 | 104
```

Antes de concluir qualquer coisa, leia três itens: **onde o eixo começa**, **de quanto em quanto ele anda** e **que período foi escolhido**. Uma escala logarítmica, em que cada passo multiplica por 10, também muda tudo: nela, um crescimento explosivo vira uma reta tranquila.

## Treine

**1.** Ache as raízes e o intercepto de $f(x) = 2x - 8$.

> [!resposta] Ver a resposta
>
> $2x - 8 = 0$ dá $x = 4$: cruza o eixo $x$ em $(4, 0)$. $f(0) = -8$: cruza o eixo $y$ em $(0, -8)$.

**2.** Qual é a taxa de variação média de $f(x) = x^2$ entre $x = 1$ e $x = 4$?

> [!resposta] Ver a resposta
>
> $\frac{16 - 1}{4 - 1} = 5$. Em média, sobe 5 para cada passo.

**3.** Uma curva passa por $(1, 3)$ e por $(1, 7)$. É gráfico de função?

> [!resposta] Ver a resposta
>
> Não. A entrada 1 teria duas saídas, 3 e 7.
