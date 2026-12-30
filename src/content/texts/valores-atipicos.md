> [!definicao]
>
> Um **valor atípico** (outlier) é um dado muito distante dos outros. Pela regra mais usada, é o que fica fora de

$$
\big[\,Q_1 - 1{,}5\,\text{IQR}\,,\;\; Q_3 + 1{,}5\,\text{IQR}\,\big]
$$

> [!analogia] O estranho na foto da família
>
> Na foto do Natal há um homem que ninguém conhece. Pode ser um penetra, e você recorta. Pode ser o namorado novo da prima, e recortar daria briga. Primeiro se **pergunta** quem é. Só depois se pega a tesoura.

```figura
titulo: A cerca do 1,5 IQR
plano: -1 41 -2.2 3.4
altura: 230
eixos: x
marcas: 5 0
controle: v 14 40 32 1
leitura: cerca de cima: 15 + 1,5 × 6 = 24. O valor {v} passa {v-24} do limite
retangulo verde: 9 0.6 6 1.2 | IQR @ 11.3 1.2
segmento lilas: 0 0.3 0 2.1 | 0 @ 0 2.6
segmento lilas: 24 0.3 24 2.1 | 24 @ 24 2.6
ponto neutro: 7 1.2
ponto neutro: 8 1.2
ponto neutro: 16.5 1.2
ponto neutro: 18 1.2
ponto ambar: v 1.2
```

## Passo a passo

**Entregas em dias: 7, 8, 9, 10, 11, 12, 14, 15, 16, 18, 32.**

### 1. Quartis

$Q_1 = 9$, $Q_3 = 16$

### 2. IQR

$7$

### 3. Cercas

$9 - 10{,}5 = -1{,}5$ e $16 + 10{,}5 = 26{,}5$

### 4. Quem passou

o **32**

(Na figura, os quartis são 9 e 15, e as cercas ficam em 0 e 24.)

## Por que 1,5?

John Tukey, que inventou a regra, respondeu: “porque 1 é pouco e 2 é demais”. Em um sino, ela marca cerca de **0,7%** dos dados. Com 1000 valores perfeitamente normais, uns 7 serão acusados sem culpa.

> [!atencao] O extremo se esconde atrás de si mesmo
>
> Regra dos 3 desvios em $1, 2, 2, 3, 3, 100$: média $18{,}5$, desvio $39{,}9$. O 100 está a só $2{,}04$ desvios e **não** é marcado: ele próprio esticou a régua. Com $n$ dados, ninguém passa de $\frac{n-1}{\sqrt{n}}$ desvios. Para $n \le 10$, 3 desvios é impossível.

Com a mediana e o [MAD](/conceitos/amplitude-e-desvio-medio), isso não acontece.

## O que fazer

| Causa | Ação |
| --- | --- |
| erro de digitação (altura 17,5 m) | corrija ou retire |
| unidade trocada | converta |
| outra população | analise separado |
| valor real e raro | **fique com ele** |

Se ficar, use medidas resistentes (mediana, IQR) ou mostre os resultados **com e sem** ele.

> [!sim] Às vezes é a notícia
>
> Em 1985, medidas de ozônio muito baixas sobre a Antártida pareciam erro. Eram o buraco na camada de ozônio. Fraudes em cartão, falhas de máquina e doenças raras são, todas, valores atípicos.

> [!nao] Atípico para quê?
>
> 30 °C é comum em janeiro no Rio e atípico em julho em Curitiba. E uma pessoa de 1,95 m e 60 kg não é estranha na altura nem no peso, só na **combinação**.

## Treine

**1.** $Q_1 = 20$, $Q_3 = 30$. Quais as cercas?

> [!resposta] Ver a resposta
>
> 5 e 45.

**2.** O valor 47 é atípico?

> [!resposta] Ver a resposta
>
> Sim: passa de 45.

**3.** Em uma pesquisa, uma idade é 250. O que fazer?

> [!resposta] Ver a resposta
>
> É erro: procure a ficha. Se não achar, retire e registre.
