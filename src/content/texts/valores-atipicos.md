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

```conta
As cercas do exemplo
\text{IQR} = 16 - 9 = 7 | o tamanho da caixa
1,5 \cdot 7 = 10,5 | o quanto se tolera além dela
9 - 10,5 = -1,5 | a cerca de baixo: ninguém passa
16 + 10,5 = 26,5 | a cerca de cima
32 > 26,5 \qquad 18 < 26,5 | só o 32 está fora
```

(Na figura, os quartis são 9 e 15, e as cercas ficam em 0 e 24.)

## Por que 1,5?

John Tukey, que inventou a regra, respondeu: “porque 1 é pouco e 2 é demais”. Em um sino, ela marca cerca de **0,7%** dos dados. Com 1000 valores perfeitamente normais, uns 7 serão acusados sem culpa.

```conta
De onde vem o $0,7\%$
Q_3 = 0,6745 \qquad \text{IQR} = 1,349 | na normal padrão
0,6745 + 1,5 \cdot 1,349 \approx 2,698 | a cerca de cima, em desvios
P(Z > 2,698) \approx 0,0035 | a área além dela
2 \cdot 0,0035 = 0,007 | os dois lados: 7 em cada 1000
```

> [!atencao] O extremo se esconde atrás de si mesmo
>
> Regra dos 3 desvios em $1, 2, 2, 3, 3, 100$: média $18{,}5$, desvio $39{,}9$. O 100 está a só $2{,}04$ desvios e **não** é marcado: ele próprio esticou a régua. Com $n$ dados, ninguém passa de $\frac{n-1}{\sqrt{n}}$ desvios. Para $n \le 10$, 3 desvios é impossível.

```conta
O máximo que um dado consegue se afastar
0, 0, \ldots, 0, c | o caso mais extremo: $n - 1$ iguais e um longe
\bar{x} = \frac{c}{n} \qquad c - \bar{x} = \frac{(n-1)c}{n} | a média, e a distância do extremo até ela
\sum x_i^2 - n\bar{x}^2 = c^2 - \frac{c^2}{n} = \frac{(n-1)c^2}{n} | a soma dos quadrados, pelo atalho
s = \sqrt{\frac{c^2}{n}} = \frac{c}{\sqrt{n}} | divida por $n - 1$ e tire a raiz
\frac{(n-1)c/n}{c/\sqrt{n}} = \frac{n - 1}{\sqrt{n}} | o $c$ cancela: não importa quão longe ele esteja
n = 10:\quad \frac{9}{3,16} \approx 2,85 < 3 | com 10 dados, ninguém chega a 3
```

Com a mediana e o [MAD](/conceitos/amplitude-e-desvio-medio), isso não acontece.

```conta
A mesma lista, com mediana e MAD
\text{mediana} = \frac{2 + 3}{2} = 2,5 | em $1, 2, 2, 3, 3, 100$
1,5; \ 0,5; \ 0,5; \ 0,5; \ 0,5; \ 97,5 | as distâncias até ela
\text{MAD} = 0,5 \Rightarrow 1,48 \cdot 0,5 = 0,74 | o “desvio” resistente
\frac{97,5}{0,74} \approx 132 | o 100 está a 132 desvios: agora aparece
```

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
> IQR: $30 - 20 = 10$, e $1{,}5 \cdot 10 = 15$.
>
> $20 - 15 = 5$ e $30 + 15 = 45$.
>
> **5 e 45.**

**2.** O valor 47 é atípico?

> [!resposta] Ver a resposta
>
> Sim: passa de 45.

**3.** Em uma pesquisa, uma idade é 250. O que fazer?

> [!resposta] Ver a resposta
>
> É erro: procure a ficha. Se não achar, retire e registre.
