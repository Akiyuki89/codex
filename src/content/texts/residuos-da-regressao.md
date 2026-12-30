> [!definicao]
>
> O **resíduo** de cada ponto é o que sobrou depois da previsão:

$$
e_i = y_i - \hat{y}_i
$$

> [!analogia] A borra do café
>
> O café passou, e ficou a borra no filtro. Se ela é fina e igual, tudo certo. Se há **grãos inteiros**, o moedor falhou. O resíduo é a borra do modelo: se nele ainda existe um desenho, sobrou informação que a reta deixou passar.

```figura
titulo: Olhe para o que sobrou
plano: -0.4 10.4 -3.6 3.6
altura: 260
eixos: x
marcas: 2 0
passo: Bom: pontos soltos em volta do zero.
ponto verde: 0.40 -0.18
ponto verde: 0.80 2.60
ponto verde: 1.20 -0.16
ponto verde: 1.60 0.75
ponto verde: 2.00 -0.40
ponto verde: 2.40 -1.23
ponto verde: 2.80 1.21
ponto verde: 3.20 1.00
ponto verde: 3.60 1.69
ponto verde: 4.00 0.94
ponto verde: 4.40 -0.63
ponto verde: 4.80 -1.83
ponto verde: 5.20 -0.72
ponto verde: 5.60 -0.74
ponto verde: 6.00 -0.90
ponto verde: 6.40 0.64
ponto verde: 6.80 0.36
ponto verde: 7.20 -0.30
ponto verde: 7.60 0.19
ponto verde: 8.00 -0.16
ponto verde: 8.40 0.23
ponto verde: 8.80 0.83
ponto verde: 9.20 1.06
ponto verde: 9.60 -0.75
passo: Curva: a relação não era uma reta.
ponto ambar: 0.40 1.72
ponto ambar: 0.80 2.15
ponto ambar: 1.20 1.14
ponto ambar: 1.60 1.00
ponto ambar: 2.00 -0.40
ponto ambar: 2.40 -0.32
ponto ambar: 2.80 -0.52
ponto ambar: 3.20 -1.30
ponto ambar: 3.60 -1.20
ponto ambar: 4.00 -0.93
ponto ambar: 4.40 -0.91
ponto ambar: 4.80 -0.79
ponto ambar: 5.20 -1.65
ponto ambar: 5.60 -1.78
ponto ambar: 6.00 -1.00
ponto ambar: 6.40 -0.69
ponto ambar: 6.80 -0.73
ponto ambar: 7.20 -0.98
ponto ambar: 7.60 0.07
ponto ambar: 8.00 0.46
ponto ambar: 8.40 0.81
ponto ambar: 8.80 0.93
ponto ambar: 9.20 1.76
ponto ambar: 9.60 2.52
passo: Funil: o erro cresce junto com x.
ponto erro: 0.40 -0.10
ponto erro: 0.80 -0.20
ponto erro: 1.20 0.14
ponto erro: 1.60 0.50
ponto erro: 2.00 0.63
ponto erro: 2.40 -0.29
ponto erro: 2.80 -0.36
ponto erro: 3.20 -1.01
ponto erro: 3.60 0.92
ponto erro: 4.00 0.58
ponto erro: 4.40 -1.03
ponto erro: 4.80 -0.71
ponto erro: 5.20 0.99
ponto erro: 5.60 -0.98
ponto erro: 6.00 1.48
ponto erro: 6.40 1.22
ponto erro: 6.80 -0.96
ponto erro: 7.20 0.59
ponto erro: 7.60 -2.26
ponto erro: 8.00 1.99
ponto erro: 8.40 2.38
ponto erro: 8.80 -2.14
ponto erro: 9.20 -1.74
ponto erro: 9.60 1.37
```

## Passo a passo

**A reta $\hat{y} = 0{,}9 + 1{,}7x$ nos cinco alunos.**

| $x$ | $y$ | $\hat{y}$ | $e$ |
| --- | --- | --- | --- |
| 1 | 3 | 2,6 | $+0{,}4$ |
| 2 | 5 | 4,3 | $+0{,}7$ |
| 3 | 4 | 6,0 | $-2{,}0$ |
| 4 | 8 | 7,7 | $+0{,}3$ |
| 5 | 10 | 9,4 | $+0{,}6$ |

### 1. Confira a soma

$0{,}4 + 0{,}7 - 2 + 0{,}3 + 0{,}6 = 0$ ✓

### 2. Some os quadrados

$0{,}16 + 0{,}49 + 4 + 0{,}09 + 0{,}36 = 5{,}1$

### 3. O erro típico

$\sqrt{\frac{5{,}1}{5 - 2}} \approx 1{,}30$

O número do passo 3 é o **erro padrão da regressão**: as notas ficam, em geral, a 1,3 ponto da reta. Divide-se por $n - 2$ porque a reta gastou **dois** [graus de liberdade](/conceitos/distribuicao-qui-quadrado), $a$ e $b$.

## O gráfico de resíduos

Ponha o previsto (ou $x$) na horizontal e o resíduo na vertical.

| Desenho | Problema | Saída |
| --- | --- | --- |
| nuvem sem forma | nenhum | ótimo |
| curva em U | não é reta | ponha $x^2$ ou use log |
| funil | erro crescente | log de $y$, ou pesos |
| ondas no tempo | dependência | [série temporal](/conceitos/series-temporais) |
| um ponto longe | atípico | investigue |

O funil tem nome feio: **heterocedasticidade**. É só “o erro não é igual em todo canto”. Exemplo: prever gastos pela renda. Entre os pobres, todos gastam parecido. Entre os ricos, varia muito.

> [!atencao] Todos os pontos com R² alto podem esconder uma curva
>
> O [R²](/conceitos/coeficiente-de-determinacao) diz **quanto** sobrou, e não **que forma** tem. Uma parábola suave tem R² de 0,97 com uma reta, e os resíduos mostram um U perfeito.

## Ponto influente

Um ponto muito à direita funciona como uma **alavanca**: puxa a reta para si, e com isso o próprio resíduo fica pequeno. Ele não aparece no gráfico de resíduos! O teste é tirar o ponto e refazer. Se a reta muda muito, avise quem vai ler.

> [!sim] O que precisa ser verdade
>
> Para a reta existir, nada. Para os [intervalos e testes](/conceitos/regressao-com-varias-variaveis) valerem: relação em forma de reta, erros independentes, espalhamento igual e, com poucos dados, erros quase normais. São os resíduos que contam se isso acontece.

## Treine

**1.** A reta prevê 20 e o valor real é 17. O resíduo?

> [!resposta] Ver a resposta
>
> $-3$.

**2.** O resíduo positivo está acima ou abaixo da reta?

> [!resposta] Ver a resposta
>
> Acima.

**3.** Os resíduos começam positivos, ficam negativos no meio e voltam a positivos. O que falta no modelo?

> [!resposta] Ver a resposta
>
> Uma curva, como um termo $x^2$.
