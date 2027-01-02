> [!definicao]
>
> A **variância** é a média dos quadrados dos desvios. Para a população inteira e para uma amostra:

$$
\sigma^2 = \frac{\sum(x_i - \mu)^2}{N} \qquad s^2 = \frac{\sum(x_i - \bar{x})^2}{n - 1}
$$

> [!analogia] A multa por distância
>
> Imagine uma multa por ficar longe do centro. A 1 metro, R\$ 1. A 2 metros, R\$ 4. A 10 metros, R\$ **100**. A variância é a multa média. Ela perdoa pequenas distrações e castiga quem foi longe demais.

```figura
titulo: Cada desvio vira um quadrado
plano: -1 11 -1.6 6.4
altura: igual
eixos: x
marcas: 1 0
controle: x4 6 10 8 1
leitura: dados 2, 4, 4 e {x4}: média {(10+x4)/4}, soma dos quadrados {4+16+16+x4^2-(10+x4)^2/4}
retangulo verde: 2 0 (10+x4)/4-2 (10+x4)/4-2
retangulo lilas: 4 0 (10+x4)/4-4 (10+x4)/4-4
retangulo ambar: (10+x4)/4 0 x4-(10+x4)/4 x4-(10+x4)/4
segmento neutro: (10+x4)/4 0 (10+x4)/4 -0.9 | média @ (10+x4)/4 -1.3
ponto verde: 2 0
ponto lilas: 4 0
ponto ambar: x4 0
```

Cada distância até a média vira o lado de um quadrado. Afaste o último dado e veja o quadrado dele engolir os outros.

## Passo a passo

**Amostra: 2, 4, 4, 8, 7.**

### 1. Média

$\frac{25}{5} = 5$

### 2. Desvios

$-3, -1, -1, +3, +2$

### 3. Ao quadrado

$9, 1, 1, 9, 4$

### 4. Some

$24$

### 5. Divida por $n - 1$

$s^2 = \frac{24}{4} = 6$

Se esses cinco valores fossem a **população toda**, a divisão seria por 5: $4{,}8$.

```conta
A conta em uma olhada
\bar{x} = \frac{2 + 4 + 4 + 8 + 7}{5} = 5 | o centro
(2-5)^2 = 9 \qquad (4-5)^2 = 1 | o 4 aparece duas vezes
(8-5)^2 = 9 \qquad (7-5)^2 = 4 | quadrado apaga o sinal
9 + 1 + 1 + 9 + 4 = 24 | a soma dos quadrados
\frac{24}{4} = 6 \qquad \frac{24}{5} = 4,8 | amostra, e população
```

> [!nao] Por que n − 1?
>
> A média da amostra está sempre no meio dos dados dela, mais perto deles do que a média verdadeira. Os quadrados saem um pouco pequenos, e dividir por $n - 1$ corrige. A prova está em [por que dividir por n − 1](/conceitos/por-que-dividir-por-n-menos-1).

## O atalho

$$
\sigma^2 = \overline{x^2} - \bar{x}^{\,2}
$$

```conta
Por que o atalho funciona
\sum(x_i - \bar{x})^2 = \sum\left(x_i^2 - 2\bar{x}x_i + \bar{x}^2\right) | abra cada quadrado
= \sum x_i^2 - 2\bar{x}\sum x_i + n\bar{x}^2 | separe as somas; $\bar{x}$ é um número fixo
= \sum x_i^2 - 2\bar{x} \cdot n\bar{x} + n\bar{x}^2 | a soma dos dados é $n\bar{x}$
= \sum x_i^2 - n\bar{x}^2 | $-2 + 1 = -1$
\sigma^2 = \frac{\sum x_i^2}{n} - \bar{x}^2 | divida por $n$
```

“Média dos quadrados menos quadrado da média.” No exemplo: $\frac{4 + 16 + 16 + 64 + 49}{5} - 25 = 29{,}8 - 25 = 4{,}8$ ✓

## Por que ao quadrado

**1. Some o sinal:** desvio para cima e para baixo contam igual.

**2. Combina com a média:** é ela que deixa a soma dos quadrados mínima.

**3. Soma:** para coisas independentes, a variância da soma é a soma das variâncias. Nenhuma outra medida faz isso.

**4. É Pitágoras:** a soma dos quadrados é uma [distância ao quadrado](/conceitos/teorema-de-pitagoras), em $n$ dimensões.

```conta
Um desvio grande contra vários pequenos
1^2 + 1^2 + 1^2 + 1^2 = 4 | quatro dados a 1 de distância
4^2 = 16 | um dado a 4 de distância
1 + 1 + 1 + 1 = 4 | sem o quadrado, os dois casos empatariam
```

> [!atencao] A unidade é estranha
>
> Dados em reais, variância em **reais ao quadrado**. Ninguém consegue imaginar isso. Para interpretar, tire a raiz: é o [desvio padrão](/conceitos/desvio-padrao).

## Treine

**1.** Variância amostral de 1, 3, 5?

> [!resposta] Ver a resposta
>
> Média $\frac{9}{3} = 3$. Desvios: $-2$, 0 e 2.
>
> $$
> \frac{4 + 0 + 4}{3 - 1} = \frac{8}{2} = 4
> $$

**2.** Some 100 a todos os dados. O que acontece com a variância?

> [!resposta] Ver a resposta
>
> Nada. A média também sobe 100:
>
> $$
> (x + 100) - (\bar{x} + 100) = x - \bar{x}
> $$
>
> Os desvios são os mesmos.

**3.** Se a variância é zero, o que se sabe dos dados?

> [!resposta] Ver a resposta
>
> São todos iguais.
>
> Uma soma de quadrados só dá zero se **cada** quadrado for zero: $x_i - \bar{x} = 0$ para todos.
