> [!definicao]
>
> Uma **variável aleatória** é um número que **ainda não saiu**: o valor do próximo dado, a espera do próximo pedido. Não sabemos quanto será. Sabemos quais valores são **possíveis** e a **chance** de cada um.

> [!analogia] A pescaria da festa junina
>
> Cada peixinho de papel tem um número embaixo. A maioria vale um chiclete de **1 real**. Alguns valem uma bola de **5**. Um vale o ursinho de **50**. Antes de puxar, você não sabe o que vem. Mas dá para calcular quanto a barraca entrega **em média** por ficha. É assim que ela decide o preço.

```animacao
pescaria-junina-ml
```

## Massa, densidade e distribuição acumulada

Quando os valores são **contáveis**, cada um tem a sua chance. Essa tabela é a **função de massa**:

```py
valores = [1, 5, 50]
chances = [0.80, 0.18, 0.02]       # somam 1
acumulada = 0
for v, p in zip(valores, chances):
    acumulada += p
    print(f"{v:>3} reais: chance {p:.2f} | até {v} reais: {acumulada:.2f}")
```

```text
  1 reais: chance 0.80 | até 1 reais: 0.80
  5 reais: chance 0.18 | até 5 reais: 0.98
 50 reais: chance 0.02 | até 50 reais: 1.00
```

A segunda coluna é a **distribuição acumulada**: a chance de sair **até** aquele valor. Ela começa em 0, nunca desce e termina em 1.

E quando o valor é uma **medida**, como 153,2071… milissegundos? Existem infinitos valores, e a chance de sair **exatamente** um deles é zero. Aqui, pergunta-se por uma **faixa**: “entre 150 e 160”. A curva usada é a **densidade**, e a chance é a **área** embaixo dela.

```py
from scipy import stats
espera = stats.uniform(loc=0, scale=0.5)       # qualquer valor entre 0 e meio segundo
print("densidade em 0,2:", espera.pdf(0.2))
print("chance entre 0,1 e 0,2:", round(espera.cdf(0.2) - espera.cdf(0.1), 2))
```

```text
densidade em 0,2: 2.0
chance entre 0,1 e 0,2: 0.2
```

A densidade deu **2**, maior que 1. Não é erro: ela não é uma probabilidade. A área é: 0,1 de largura × 2 de altura = 0,2.

## Esperança, variância e covariância

A **esperança**, ou valor esperado, é a média que aparece depois de **muitas** repetições. Multiplique cada valor pela chance e some:

```text
E[X] = 1×0,80 + 5×0,18 + 50×0,02 = 2,70
```

Ninguém ganha 2,70 numa puxada. É o que a barraca paga, em média, por ficha.

A **variância** mede o **espalhamento**: a média da distância ao quadrado até a esperança. A raiz dela é o **desvio padrão**, que volta à unidade original.

```py
import numpy as np
v, p = np.array(valores), np.array(chances)
esperanca = (v * p).sum()
variancia = ((v - esperanca) ** 2 * p).sum()
print("esperança:", round(esperanca, 2), "| desvio padrão:", round(variancia ** 0.5, 2))

rng = np.random.default_rng(1)
for n in (10, 1_000, 100_000):
    print(f"média de {n:>6} fichas: {rng.choice(v, n, p=p).mean():.2f}")
```

```text
esperança: 2.7 | desvio padrão: 6.93
média de     10 fichas: 2.20
média de   1000 fichas: 2.67
média de 100000 fichas: 2.69
```

Com 10 fichas, a média engana. Com 100 mil, chega perto do esperado. O desvio é grande por causa do ursinho.

A **covariância** pergunta se duas variáveis **sobem juntas**. Para cada caso, multiplique o quanto uma está acima da sua média pelo quanto a outra está:

```py
tamanho = np.array([1, 2, 3, 4, 5])
espera = np.array([10, 14, 21, 24, 31])
sobra = np.array([9, 7, 6, 3, 1])
cov = lambda a, b: ((a - a.mean()) * (b - b.mean())).mean()
print("tamanho e espera:", cov(tamanho, espera))
print("tamanho e sobra: ", cov(tamanho, sobra))
print("com a espera em outra unidade:", cov(tamanho, espera * 1000))
```

```text
tamanho e espera: 10.4
tamanho e sobra:  -4.0
com a espera em outra unidade: 10400.0
```

Positiva: sobem juntas. Negativa: uma sobe, a outra desce. O **tamanho** do número depende da unidade, e por isso não serve para dizer “forte” ou “fraco”. Para isso existe a [correlação](/conceitos/estatistica-descritiva-para-ml), que divide pelos desvios.

## Probabilidade conjunta e marginal

A **conjunta** é a tabela com a chance de **cada combinação**:

```py
import pandas as pd

conjunta = pd.DataFrame(
    [[0.30, 0.10], [0.20, 0.40]], index=["chat", "email"], columns=["rápido", "lento"]
)
print(conjunta)
print("marginal do canal:   ", conjunta.sum(axis=1).round(2).to_dict())
print("marginal da demora:  ", conjunta.sum(axis=0).round(2).to_dict())
print(
    "lento, sabendo email:",
    round(conjunta.loc["email", "lento"] / conjunta.loc["email"].sum(), 2),
)
```

```text
       rápido  lento
chat      0.3    0.1
email     0.2    0.4
marginal do canal:    {'chat': 0.4, 'email': 0.6}
marginal da demora:   {'rápido': 0.5, 'lento': 0.5}
lento, sabendo email: 0.67
```

A **marginal** é o que sobra quando você soma uma das variáveis e a esquece. O nome vem do costume de escrever esses totais na **margem** da tabela. E dividir uma casa pela sua margem dá a [condicional](/conceitos/probabilidade-condicional-e-bayes).

> [!nao] Tratar covariância zero como “sem relação”
>
> Covariância só enxerga relação em **linha reta**. Se y é x ao quadrado, com x entre −1 e 1, ela dá zero, e um depende totalmente do outro.

> [!atencao] A média pode não descrever ninguém
>
> Na pescaria, nenhum peixe vale 2,70, e quase todo mundo ganha 1. Antes de usar a esperança para decidir, pergunte se o que importa é o total a longo prazo ou o que acontece com **uma** pessoa. Para a barraca, vale a média. Para a criança, vale a chance do ursinho.
