> [!definicao]
>
> O **coeficiente de variação** é o desvio padrão como fração da média:

$$
CV = \frac{s}{\bar{x}} \cdot 100\%
$$

> [!analogia] Um quilo a mais
>
> Um elefante engorda 1 kg: ninguém nota. Um gato engorda 1 kg: vai para o veterinário. O quilo é o mesmo, o **bicho** é outro. O CV divide a variação pelo tamanho do bicho.

```figura
titulo: O mesmo desvio, duas médias
plano: -3 63 -0.01 0.15
altura: 240
eixos: x
marcas: 10 0
controle: s 3 8 4 1
leitura: desvio {s} nos dois: CV de {100*s/10}% (média 10) e de {100*s/50}% (média 50)
curva ambar: 0.3989/s*exp(-((x-10)/s)^2/2) -3 63
curva verde: 0.3989/s*exp(-((x-50)/s)^2/2) -3 63
```

## Passo a passo

**Pacotes de café: média 500 g, desvio 10 g. Sachês de açúcar: média 5 g, desvio 0,5 g. Qual máquina é mais precisa?**

### 1. CV do café

$\frac{10}{500} = 2\%$

### 2. CV do açúcar

$\frac{0{,}5}{5} = 10\%$

### 3. Compare

a do café, apesar do desvio 20 vezes maior

## Coisas de unidades diferentes

**O que varia mais entre adultos: a altura ou o peso?**

| | Média | Desvio | CV |
| --- | --- | --- | --- |
| altura | 170 cm | 8 cm | 4,7% |
| peso | 72 kg | 14 kg | 19% |

Cm e kg não se comparam. As porcentagens, sim: o peso varia umas quatro vezes mais.

## Uma régua aproximada

| CV | Costuma-se dizer |
| --- | --- |
| até 15% | dados homogêneos |
| 15% a 30% | variação média |
| acima de 30% | muito espalhados |

É só costume, e depende da área: em um laboratório de química, 5% já é ruim. No preço de imóveis de uma cidade, 80% é normal.

> [!atencao] Média perto de zero
>
> Lucros de $-3, 2, -1, 4$: média $0{,}5$, desvio $3{,}1$, CV de 620%. O número não quer dizer nada. Se a variável pode ser negativa, não use CV.

> [!nao] E temperatura?
>
> Em °C, 20 com desvio de 5 dá 25%. Em °F, 68 com desvio de 9, dá 13%. O mesmo clima com dois CVs: sem **zero verdadeiro**, a conta não vale.

> [!sim] Valores de referência
>
> Na [exponencial](/conceitos/distribuicao-exponencial), o CV é exatamente 100%. Se os intervalos entre eventos têm CV bem **menor**, há regularidade (um metrô). Se bem **maior**, os eventos vêm em rajadas.

## Treine

**1.** Média 80, desvio 12. CV?

> [!resposta] Ver a resposta
>
> 15%.

**2.** Ação A: retorno médio 10%, desvio 15%. Ação B: 4%, desvio 5%. Qual tem mais risco por ponto de retorno?

> [!resposta] Ver a resposta
>
> A: CV 150%, contra 125% da B.

**3.** Se todos os dados dobrarem, o CV muda?

> [!resposta] Ver a resposta
>
> Não: média e desvio dobram juntos.
