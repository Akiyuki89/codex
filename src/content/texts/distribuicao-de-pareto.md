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

## De onde vem a média

```conta
Da cauda à média
P(X > x) = m^{\alpha}x^{-\alpha} | a cauda, escrita como potência
f(x) = \alpha m^{\alpha}x^{-\alpha-1} | derive e troque o sinal: a densidade
E(X) = \int_m^{\infty} x \cdot \alpha m^{\alpha}x^{-\alpha-1}\,dx | valor vezes densidade
= \alpha m^{\alpha}\int_m^{\infty} x^{-\alpha}\,dx | some os expoentes: $1 - \alpha - 1 = -\alpha$
= \alpha m^{\alpha}\left[\frac{x^{1-\alpha}}{1-\alpha}\right]_m^{\infty} | no infinito dá zero, **se** $\alpha > 1$
= \alpha m^{\alpha} \cdot \frac{m^{1-\alpha}}{\alpha - 1} = \frac{\alpha m}{\alpha - 1} | $m^{\alpha} \cdot m^{1-\alpha} = m$
```

Se $\alpha \le 1$, o $x^{1-\alpha}$ não some no infinito, e a média é infinita.

## Potência contra exponencial

Compare a chance de passar de $x$ em uma Pareto ($\alpha = 2$, $m = 1$) e em uma [exponencial](/conceitos/distribuicao-exponencial):

| Passar de | Pareto | Exponencial |
| --- | --- | --- |
| 10 | 1 em 100 | 1 em 22 mil |
| 20 | 1 em 400 | 1 em 485 milhões |
| 100 | 1 em 10 mil | nunca |

```conta
A primeira linha da tabela, e a dobra
\left(\frac{1}{10}\right)^2 = \frac{1}{100} \qquad e^{-10} \approx \frac{1}{22\,026} | Pareto e exponencial em 10
\frac{P(X > 2x)}{P(X > x)} = \left(\frac{m}{2x}\right)^{\alpha}\left(\frac{x}{m}\right)^{\alpha} | compare o dobro com o valor original
= \left(\frac{1}{2}\right)^{\alpha} = \frac{1}{4} | $m$ e $x$ cancelam: só o $\alpha = 2$ decide
```

Na Pareto, **dobrar** o valor divide a chance sempre pelo mesmo número: aqui, 4. Não importa se é de 10 para 20 ou de um milhão para dois.

## A regra 80/20

A fração do total que fica com os $p$ mais ricos é

$$
p^{\,1 - 1/\alpha}
$$

```conta
De onde vem esse expoente
\left(\frac{m}{c}\right)^{\alpha} = p \Rightarrow c = m\,p^{-1/\alpha} | o corte $c$ que separa os $p$ mais ricos
\int_c^{\infty} x f(x)\,dx = \frac{\alpha m^{\alpha}c^{1-\alpha}}{\alpha - 1} | o dinheiro acima do corte: a conta da média, começando em $c$
\frac{\text{acima do corte}}{\text{total}} = \left(\frac{c}{m}\right)^{1-\alpha} | divida pela média: o que é comum cancela
= \left(p^{-1/\alpha}\right)^{1-\alpha} = p^{(\alpha-1)/\alpha} | troque $\frac{c}{m}$ e multiplique os expoentes
= p^{\,1 - 1/\alpha} | separe a fração
```

### 1. Com $\alpha = 1{,}16$

o expoente é $1 - \frac{1}{1{,}16} \approx 0{,}138$

### 2. Os 20% de cima

$0{,}2^{0,138} \approx 80\%$ de tudo

### 3. Os 20% desses 20%

4% das pessoas têm 64%

```conta
Os 20% dos 20%
0,2 \cdot 0,2 = 0,04 | 4% das pessoas
0,04^{0,138} = \left(0,2^{0,138}\right)^2 | $0,04$ é $0,2^2$
\approx 0,8^2 = 0,64 | 64% de tudo
```

Vilfredo Pareto notou isso em 1896, nas terras da Itália.

## A média que não sossega

Com $\alpha \le 1$, a soma da média é infinita. Com $\alpha \le 2$, a variância é. Na prática: você junta mil valores, calcula a média, parece estável, e o valor 1001 **dobra tudo**.

> [!atencao] Não confie na média da amostra
>
> Com cauda pesada, a média do passado subestima o futuro: o maior desastre ainda não aconteceu. A regra 68-95-99,7 não vale, e “evento de 10 sigmas” quer dizer só que o modelo estava errado.

## Reconhecer

Tire o logaritmo dos dois lados:

```conta
A cauda vira uma reta
P(X > x) = \left(\frac{m}{x}\right)^{\alpha} | a fórmula da cauda
\ln P(X > x) = \alpha\ln\frac{m}{x} | o expoente desce
= \alpha\ln m - \alpha\ln x | logaritmo de divisão é diferença: uma reta em $\ln x$
```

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
> $$
> P(X > 5000) = \left(\frac{1000}{5000}\right)^2 = \left(\frac{1}{5}\right)^2
> $$
>
> $$
> \frac{1}{25} = 4\%
> $$

**2.** E a média?

> [!resposta] Ver a resposta
>
> $$
> E(X) = \frac{\alpha m}{\alpha - 1} = \frac{2 \cdot 1000}{2 - 1} = 2\,000
> $$
>
> **R\$ 2 000**.

**3.** A mediana?

> [!resposta] Ver a resposta
>
> Metade passa da mediana: $\left(\frac{1000}{x}\right)^2 = \frac{1}{2}$.
>
> Tire a raiz: $\frac{1000}{x} = \frac{1}{\sqrt{2}}$.
>
> $$
> x = 1000\sqrt{2} \approx 1\,414
> $$
