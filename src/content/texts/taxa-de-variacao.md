> [!definicao]
>
> A **taxa de variação média** diz quanto a saída mudou, em média, para cada unidade da entrada. A **taxa instantânea** é a mesma conta com um intervalo que **encolhe até zero**.

$$
\text{média} = \frac{f(b) - f(a)}{b - a} \qquad\qquad \text{instantânea} = \lim_{h \to 0} \frac{f(a + h) - f(a)}{h}
$$

> [!analogia] O radar e o pedágio
>
> O **pedágio** sabe que você fez 200 km em 2 horas: média de 100 km/h. O **radar** pega a velocidade **naquele** instante: 118. Os dois dizem a verdade. A média esconde tudo o que aconteceu no caminho. E o radar faz o quê? Mede em um intervalo **minúsculo** de tempo e divide.

```figura
titulo: Encolha o h: a média vira instantânea
plano: -0.5 5 -1 14
altura: 280
controle: h 0.05 3 3 0.05
leitura: taxa média = {2+0.5*h}
curva verde: 0.5*x^2+x
curva lilas: 1.5+(2+0.5*h)*(x-1)
ponto ambar: 1 1.5
ponto ambar: 1+h 0.5*(1+h)^2+1+h
tracejado neutro: 1 1.5 1+h 1.5
tracejado neutro: 1+h 1.5 1+h 0.5*(1+h)^2+1+h
```

Quando o $h$ fica perto de zero, a taxa chega em **2**.

## A média

É a [inclinação](/conceitos/funcao-linear) de sempre: **quanto subiu** dividido por **quanto andou**.

**A planta tinha 12 cm no dia 5 e 27 cm no dia 15.**

```conta
Quanto subiu, dividido por quanto andou
27 - 12 = 15\ \text{cm} | a saída: final menos inicial
15 - 5 = 10\ \text{dias} | a entrada, na mesma ordem
\frac{15}{10} = 1,5\ \text{cm por dia} | divida, e leve as unidades junto
```

A **unidade** conta a história: a da saída por uma da entrada. Metros por segundo, reais por peça, graus por hora.

| Taxa | O que quer dizer |
| --- | --- |
| positiva | está subindo |
| negativa | está descendo |
| zero | voltou ao mesmo valor |

> [!nao] Taxa média zero não é parado
>
> Se você sai de casa e volta em 1 hora, a posição final é igual à inicial, e a velocidade média é **zero**. Mas você andou.

## A instantânea

**Uma bola sobe com altura $s(t) = 20t - 5t^2$ metros. A que velocidade está em $t = 1$?**

```conta
Do instante 1 ao instante $1 + h$
s(1) = 20 \cdot 1 - 5 \cdot 1^2 = 15 | a altura em $t = 1$
s(1 + h) = 20(1 + h) - 5(1 + h)^2 | a altura um tempinho depois: troque $t$ por $1 + h$
= 20 + 20h - 5(1 + 2h + h^2) | abra o quadrado, com o dobro do produto
= 20 + 20h - 5 - 10h - 5h^2 = 15 + 10h - 5h^2 | distribua o $-5$ e junte os parecidos
s(1 + h) - s(1) = 10h - 5h^2 | quanto subiu: o 15 cancela
\frac{10h - 5h^2}{h} = 10 - 5h | divida pelo tempo que passou, $h$
h \to 0 \Rightarrow 10\ \text{m/s} | encolha: no instante 1, ela **sobe** a 10 metros por segundo
```

Repare na chegada: com $h = 0,1$, a média é $9,5$; com $h = 0,01$, $9,95$.

> [!atencao] Só faça h virar zero no fim
>
> Antes de cortar o $h$, a conta dá $\frac{0}{0}$. A ordem é: abrir, cortar, **depois** encolher.

## Dois nomes para a mesma coisa

Alguns livros usam $h$, outros usam o segundo ponto, $x$:

$$
\lim_{h \to 0} \frac{f(a + h) - f(a)}{h} = \lim_{x \to a} \frac{f(x) - f(a)}{x - a}
$$

Troque $x = a + h$: então $h = x - a$, e $h \to 0$ quer dizer $x \to a$. E $\Delta$ (delta) quer dizer “variação de”: $\frac{\Delta y}{\Delta x}$ é a taxa média.

## Em outras áreas

| Quantidade | Taxa instantânea |
| --- | --- |
| posição | velocidade |
| velocidade | aceleração |
| custo de $x$ peças | custo de fazer mais uma |
| água no tanque | vazão |
| infectados | casos novos por dia |

Um só cálculo, muitos nomes. É por isso que a derivada aparece em toda parte.

## Indo mais fundo: a notícia de jornal

“A inflação caiu” **não** quer dizer que os preços caíram. O preço é uma função do tempo. A inflação é a **taxa** com que ele muda. Se ela foi de 8% para 5%, os preços continuam **subindo**, só que mais devagar.

```figura
titulo: O preço sobe o tempo todo; a subida é que perde força
plano: 0 10 0 10
altura: 240
marcas: 0 0
curva verde: 9*(1-exp(-0.35*x))
segmento ambar: 0.2 0.88 1.8 4.44
segmento ambar: 5 7.68 9 8.77
texto ambar: 2.7 2 | sobe depressa
texto ambar: 7.2 6.6 | sobe devagar
```

A frase “a taxa caiu” fala da taxa **da taxa**. Quem confunde os dois níveis entende o contrário do que foi dito. No Cálculo, eles têm nomes separados: [primeira e segunda derivada](/conceitos/derivadas-de-ordem-superior).

## Treine

**1.** $f(x) = x^2$. Qual é a taxa média de 1 a 4?

> [!resposta] Ver a resposta
>
> $f(4) - f(1) = 16 - 1 = 15$. Andou $4 - 1 = 3$.
>
> $\frac{15}{3}$ = **5**.

**2.** E a instantânea em $x = 3$?

> [!resposta] Ver a resposta
>
> $(3 + h)^2 = 9 + 6h + h^2$. Tire o 9 e divida por $h$:
>
> $$
> \frac{6h + h^2}{h} = 6 + h \to 6
> $$

**3.** Um tanque tinha 500 litros às 8 h e 320 às 11 h. Qual é a taxa média, com unidade?

> [!resposta] Ver a resposta
>
> Mudou $320 - 500 = -180$ litros, em $11 - 8 = 3$ horas.
>
> $\frac{-180}{3}$ = **−60 litros por hora**. O sinal diz que esvaziou.
