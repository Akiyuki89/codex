> [!definicao]
>
> A **moda** é o valor que aparece mais vezes. Os dados podem ser **bimodais** (duas modas), **multimodais** ou **amodais** (nenhum valor se repete mais que os outros).

> [!analogia] A loja de sapatos
>
> O tamanho **médio** vendido foi 38,4. Você vai encomendar sapatos 38,4? Vai encomendar o que mais **sai**: 39. Para o dono da loja, a moda é a única que importa. O nome já diz: está na moda.

```figura
titulo: Um pico ou dois?
plano: 148 192 -0.012 0.075
altura: 260
eixos: x
marcas: 10 0
controle: d 0 20 14 1
leitura: dois grupos com médias {170-d/2} e {170+d/2}
curva neutro: 0.0399*exp(-(x-170+d/2)^2/50) 148 192
curva neutro: 0.0399*exp(-(x-170-d/2)^2/50) 148 192
curva verde: 0.0399*exp(-(x-170+d/2)^2/50)+0.0399*exp(-(x-170-d/2)^2/50) 148 192
```

## Passo a passo

**Pedidos: café, suco, café, água, café, suco.**

### 1. Conte

café 3, suco 2, água 1

### 2. O maior

café

A moda é **café**, e não “3”. O 3 é a frequência.

```conta
Com números: 38, 39, 39, 37, 39, 40, 36
36 \to 1 \quad 37 \to 1 \quad 38 \to 1 \quad 39 \to 3 \quad 40 \to 1 | conte cada tamanho de sapato
1 + 1 + 1 + 3 + 1 = 7 | conferência: são 7 pares
\text{moda} = 39 | o de maior contagem
\frac{268}{7} \approx 38,3 | a média: um tamanho que não existe
```

## Dois picos, dois grupos

As alturas de uma academia têm um pico em 163 e outro em 177. Por quê? São **mulheres e homens** juntos. A média, 170, cai no vale: é a altura de quase ninguém.

Sempre que o [histograma](/conceitos/histograma) tiver dois morros, pergunte que grupos estão misturados e analise **separado**. Tempos de resposta com dois picos, por exemplo, costumam ser “estava em cache” e “não estava”.

Na figura, repare: se os grupos ficam perto demais, os dois picos **se fundem** em um. Ver um morro só não prova que há um grupo só. Com desvios iguais, só aparecem dois picos se a distância passar de 2 desvios.

```conta
Por que 2 desvios
f(x) = e^{-\frac{(x-d)^2}{2}} + e^{-\frac{(x+d)^2}{2}} | dois sinos iguais, de desvio 1, centrados em $d$ e $-d$
f''(0) = 2(d^2 - 1)\,e^{-d^2/2} | derive duas vezes e ponha $x = 0$, o ponto do meio
d < 1 \Rightarrow f''(0) < 0 | curva para baixo: o meio é um topo, e há um pico só
d > 1 \Rightarrow f''(0) > 0 | curva para cima: o meio é um vale, entre dois picos
2d > 2 | a distância entre os centros é $2d$: precisa passar de 2 desvios
```

## Com dados contínuos

Alturas medidas em milímetros quase não se repetem. Aí a moda é a **classe modal**: a faixa mais cheia. Ela muda conforme a largura das faixas, e por isso é a medida mais frágil das três.

```conta
A classe modal com duas larguras
152, 158, 159, 161, 163, 164, 171 | sete alturas
150\text{–}160 \to 3 \qquad 160\text{–}170 \to 3 | faixas de 10: empate
155\text{–}165 \to 5 | começando em 155, só uma faixa ganha
```

> [!atencao] Nem sempre existe
>
> Em 3, 5, 8, 12, ninguém se repete: não há moda. E em 2, 2, 7, 7, 9 há **duas**, 2 e 7. Não tire a média delas.

> [!sim] Votação
>
> Eleição em turno único escolhe a **moda** dos votos. Com cinco candidatos, a moda pode ter só 25%, e 75% não a queriam. O segundo turno existe para isso.

## Treine

**1.** Moda de 4, 6, 6, 7, 4, 6?

> [!resposta] Ver a resposta
>
> O 4 aparece 2 vezes, o 6 aparece 3, e o 7, 1.
>
> A moda é **6** (e não 3, que é a frequência).

**2.** Qual medida de centro usar para “marca de celular preferida”?

> [!resposta] Ver a resposta
>
> A moda: é a única que existe para categorias sem ordem.

**3.** Em 1, 1, 1, 50, 60, 70, a moda representa bem os dados?

> [!resposta] Ver a resposta
>
> Não: metade está muito longe dela.
>
> A moda é 1, e a média, $\frac{183}{6} = 30{,}5$. Os dados são dois grupos: nenhum número só resolve.
