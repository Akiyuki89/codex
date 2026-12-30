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

## Dois picos, dois grupos

As alturas de uma academia têm um pico em 163 e outro em 177. Por quê? São **mulheres e homens** juntos. A média, 170, cai no vale: é a altura de quase ninguém.

Sempre que o [histograma](/conceitos/histograma) tiver dois morros, pergunte que grupos estão misturados e analise **separado**. Tempos de resposta com dois picos, por exemplo, costumam ser “estava em cache” e “não estava”.

Na figura, repare: se os grupos ficam perto demais, os dois picos **se fundem** em um. Ver um morro só não prova que há um grupo só. Com desvios iguais, só aparecem dois picos se a distância passar de 2 desvios.

## Com dados contínuos

Alturas medidas em milímetros quase não se repetem. Aí a moda é a **classe modal**: a faixa mais cheia. Ela muda conforme a largura das faixas, e por isso é a medida mais frágil das três.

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
> 6.

**2.** Qual medida de centro usar para “marca de celular preferida”?

> [!resposta] Ver a resposta
>
> A moda: é a única que existe para categorias sem ordem.

**3.** Em 1, 1, 1, 50, 60, 70, a moda representa bem os dados?

> [!resposta] Ver a resposta
>
> Não: metade está muito longe dela.
