> [!definicao]
>
> Uma **distribuição** é uma **forma pronta** para o acaso: diz quais valores podem sair e com que chance. Com um ou dois números, os **parâmetros**, você descreve milhões de sorteios.

> [!analogia] As formas de gelatina
>
> A gelatina toma o formato da **forma** em que foi posta. Existe a forma de estrela, a de coração, a redonda. Ninguém inventa uma forma nova a cada festa: olha para a ocasião e escolhe. Os seus dados são a gelatina **já pronta**, e o trabalho é adivinhar em que forma ela endureceu.

```animacao
formas-de-gelatina-ml
```

## Bernoulli e binomial

**Bernoulli** é uma tentativa com dois finais: sim (1) ou não (0). Um parâmetro: a chance `p`. Um cliente volta ou não volta. É a distribuição por trás de todo classificador de duas classes.

**Binomial** é **quantos sins** em `n` tentativas **independentes**, todas com a mesma chance. De 20 clientes, com chance 0,3 cada um, quantos voltam?

```py
from scipy import stats

voltam = stats.binom(n=20, p=0.3)
print("média:", round(voltam.mean(), 2), "| desvio:", round(voltam.std(), 2))
for k in (2, 6, 10):
    print(f"exatamente {k:>2}: {voltam.pmf(k):.3f}")
print("10 ou mais:   ", round(voltam.sf(9), 3))
```

```text
média: 6.0 | desvio: 2.05
exatamente  2: 0.028
exatamente  6: 0.192
exatamente 10: 0.031
10 ou mais:    0.048
```

O mais provável é perto de 6, que é 20 × 0,3. Ver 10 num mês é raro, e **possível** sem que nada tenha mudado. Antes de comemorar, faça essa conta.

O `pmf` é a chance de um valor exato. O `sf` é a chance de passar daquele valor.

## Normal, uniforme e exponencial

Estas três são para **medidas**, com casas decimais.

**Uniforme**: todo valor da faixa tem a mesma chance. É o `random()` do computador e a escolha quando você não quer preferir ninguém.

**Normal**, ou gaussiana, é o sino. Ela aparece quando o resultado é a **soma de muitos efeitos pequenos**: a altura das pessoas, o erro de uma balança. Dois parâmetros: o centro e o desvio.

```py
normal = stats.norm(loc=100, scale=15)
for k in (1, 2, 3):
    dentro = normal.cdf(100 + k * 15) - normal.cdf(100 - k * 15)
    print(f"a até {k} desvio(s) do centro: {dentro:.1%}")
```

```text
a até 1 desvio(s) do centro: 68.3%
a até 2 desvio(s) do centro: 95.4%
a até 3 desvio(s) do centro: 99.7%
```

Guarde o 95%: a até **dois** desvios está quase todo mundo.

**Exponencial**: o **tempo até o próximo** evento, quando eles chegam ao acaso num ritmo constante. Esperas curtas são comuns, longas são raras.

```py
import numpy as np
rng = np.random.default_rng(2)
espera = rng.exponential(scale=10, size=100_000)       # média de 10 minutos
print("média:", espera.mean().round(1), "| mediana:", np.median(espera).round(1))
print("espera mais de 10:                  ", (espera > 10).mean().round(3))
print("mais de 10, sabendo que já esperou 20:", (espera[espera > 20] > 30).mean().round(3))
```

```text
média: 10.0 | mediana: 6.9
espera mais de 10:                   0.367
mais de 10, sabendo que já esperou 20: 0.375
```

As duas últimas linhas são quase iguais. A exponencial **não tem memória**: já ter esperado 20 minutos não aproxima o próximo evento. Se no seu caso esperar muito **aproxima**, como num ônibus com horário, ela não serve.

## Poisson e processos de contagem

**Poisson** responde **quantos eventos** cabem num intervalo: chamados por hora, erros por dia. Um parâmetro: a média, λ (lambda). A história é a mesma da exponencial, contada pelo outro lado. Uma mede o **tempo entre** eventos, e a outra conta **quantos** eventos.

```py
chegadas = np.cumsum(rng.exponential(scale=10, size=60_000))   # minutos
por_hora = np.bincount((chegadas // 60).astype(int))[:-1]
print("média por hora:", por_hora.mean().round(2), "| variância:", por_hora.var().round(2))
print("horas sem nada, medido:", (por_hora == 0).mean().round(4),
      "| Poisson:", stats.poisson(6).pmf(0).round(4))
```

```text
média por hora: 5.98 | variância: 5.94
horas sem nada, medido: 0.0028 | Poisson: 0.0025
```

Um evento a cada 10 minutos, em média, dá 6 por hora. E a contagem saiu Poisson sozinha.

Ela tem uma marca: **a variância é igual à média**. Isso serve de teste. Se os seus chamados têm média 6 e variância 40, as chegadas não são independentes. Uma pane derruba vários clientes juntos, e os chamados vêm em **rajada**.

## Qual forma usar?

| O que você tem | Forma |
| --- | --- |
| Sim ou não, uma vez | Bernoulli |
| Quantos sins em n | Binomial |
| Quantos eventos por hora | Poisson |
| Tempo até o próximo | Exponencial |
| Soma de muitos efeitos pequenos | Normal |
| Qualquer valor, sem preferência | Uniforme |

> [!nao] Supor normal por costume
>
> Tempo de resposta, renda e valor de compra têm **cauda** comprida para a direita. A normal diria que uma espera negativa é possível e que uma de 4 segundos é impossível. Olhe o histograma antes.

> [!atencao] Raro para um, certo para muitos
>
> Um problema com chance de 1 em 10 mil por pedido parece desprezível. Com 1 milhão de pedidos por dia, são cerca de 100 casos, **todo dia**. Multiplique a chance pela quantidade antes de dizer “isso nunca acontece”.
