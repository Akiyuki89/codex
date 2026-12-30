> [!definicao]
>
> $X$ tem distribuição de **Pareto**, com mínimo $m$ e expoente $\alpha$, se a chance de passar de $x$ é uma **potência**:

$$
P(X > x) = \left(\frac{m}{x}\right)^{\alpha} \quad (x \ge m) \qquad E(X) = \frac{\alpha m}{\alpha - 1} \;\; (\alpha > 1)
$$

> [!analogia] Alturas e fortunas
>
> Se a altura fosse como o dinheiro, você andaria na rua cruzando com gente de 1,70 m o dia inteiro. De repente, passaria alguém de 100 metros. Uma vez na vida, alguém com a cabeça **na Lua**. Nas alturas, o extremo é um pouco maior que o normal. Nas fortunas, o extremo é **outro mundo**.

```figura
titulo: A cauda que não quer acabar
plano: 0.4 10.6 -0.06 1.06
altura: 260
marcas: 2 0.5
controle: a 1.1 4 1.5 0.1
leitura: expoente {a}: passar de 10 vezes o mínimo tem chance {100*0.1^a}%
curva verde: x^(0-a) 1 10.6
curva neutro: exp(1-x) 1 10.6
texto verde: 7.5 0.4 | verde: Pareto
texto neutro: 7.5 0.28 | cinza: exponencial
```

## Potência contra exponencial

Compare a chance de passar de $x$ em uma Pareto ($\alpha = 2$, $m = 1$) e em uma [exponencial](/conceitos/distribuicao-exponencial):

| Passar de | Pareto | Exponencial |
| --- | --- | --- |
| 10 | 1 em 100 | 1 em 22 mil |
| 20 | 1 em 400 | 1 em 485 milhões |
| 100 | 1 em 10 mil | nunca |

Na Pareto, **dobrar** o valor divide a chance sempre pelo mesmo número: aqui, 4. Não importa se é de 10 para 20 ou de um milhão para dois.

## A regra 80/20

A fração do total que fica com os $p$ mais ricos é

$$
p^{\,1 - 1/\alpha}
$$

### 1. Com $\alpha = 1{,}16$

o expoente é $1 - \frac{1}{1{,}16} \approx 0{,}138$

### 2. Os 20% de cima

$0{,}2^{0,138} \approx 80\%$ de tudo

### 3. Os 20% desses 20%

4% das pessoas têm 64%

Vilfredo Pareto notou isso em 1896, nas terras da Itália.

## A média que não sossega

Com $\alpha \le 1$, a soma da média é infinita. Com $\alpha \le 2$, a variância é. Na prática: você junta mil valores, calcula a média, parece estável, e o valor 1001 **dobra tudo**.

> [!atencao] Não confie na média da amostra
>
> Com cauda pesada, a média do passado subestima o futuro: o maior desastre ainda não aconteceu. A regra 68-95-99,7 não vale, e “evento de 10 sigmas” quer dizer só que o modelo estava errado.

## Reconhecer

Tire o logaritmo dos dois lados:

$$
\ln P(X > x) = -\alpha\ln x + \alpha\ln m
$$

Em um gráfico com **logaritmo nos dois eixos**, a Pareto é uma reta de inclinação $-\alpha$.

> [!sim] A prima das palavras: lei de Zipf
>
> Em um livro, a 2ª palavra mais comum aparece metade das vezes da 1ª, a 3ª, um terço, a 10ª, um décimo. O mesmo desenho aparece em tamanho de cidades, visitas a sites e downloads. É também por isso que guardar em cache só os itens mais pedidos funciona tão bem.

> [!nao] Nem toda cauda comprida é Pareto
>
> A [log-normal](/conceitos/distribuicao-log-normal) engana bem. Muitas “leis de potência” famosas não passam em um teste cuidadoso.

## Treine

**1.** $\alpha = 2$, mínimo de R\$ 1000. Que fração passa de 5000?

> [!resposta] Ver a resposta
>
> $\left(\frac{1}{5}\right)^2 = 4\%$.

**2.** E a média?

> [!resposta] Ver a resposta
>
> $\frac{2 \cdot 1000}{1} = 2000$ reais.

**3.** A mediana?

> [!resposta] Ver a resposta
>
> $1000\sqrt{2} \approx 1414$.
