> [!definicao]
>
> Uma **série temporal** é uma medida anotada **em ordem**, em intervalos regulares: pedidos por dia, requisições por hora. Aqui a ordem **é** a informação. Embaralhar as linhas, que não faz mal a uma tabela comum, destrói tudo.

> [!analogia] A maré e as ondas
>
> Você finca uma vara na areia e anota a altura da água. Ela sobe e desce duas vezes por dia, sempre: é a **maré**. Por cima, há **ondas**, cada uma de um jeito. E, se você voltar todo ano, talvez note que o mar inteiro está um dedo **mais alto**. Três movimentos na mesma vara. Quem olha um minuto só vê ondas.

```animacao
mare-e-ondas-ml
```

## Tendência, sazonalidade e decomposição STL

- **Tendência**: a subida ou descida lenta.
- **Sazonalidade**: o que se repete num prazo fixo e conhecido (24 horas, 7 dias, 12 meses).
- **Resto**: o que sobra. Ruído, feriados, sustos.

O **STL** separa os três com médias que caminham pela série. Você só informa o tamanho do ciclo:

```py
import numpy as np, pandas as pd
from statsmodels.tsa.seasonal import STL

rng = np.random.default_rng(34)
dias = pd.date_range("2025-01-06", periods=364, freq="D")  # começa numa segunda
semana = np.array([20, 25, 22, 18, 10, -45, -50.0])  # o vaivém verdadeiro
pedidos = pd.Series(
    200 + 0.4 * np.arange(364) + semana[dias.day_of_week] + rng.normal(0, 8, 364), index=dias
)
pedidos.iloc[200] += 150  # um dia de susto
r = STL(pedidos, period=7, robust=True).fit()
print("tendência: começo", round(r.trend.iloc[0]), "| fim", round(r.trend.iloc[-1]))
print(
    "sazonal  :",
    r.seasonal.groupby(dias.day_of_week).mean().round(0).astype(int).tolist(),
    "(seg a dom)",
)
print(
    "resto    : dia do maior",
    r.resid.abs().idxmax().date(),
    "=",
    round(r.resid.abs().max()),
    "| típico",
    round(r.resid.abs().median(), 1),
)
```

```text
tendência: começo 201 | fim 340
sazonal  : [19, 25, 23, 19, 9, -46, -48] (seg a dom)
resto    : dia do maior 2025-07-25 = 142 | típico 2.6
```

As três partes saíram quase como as fabricamos. A tendência vai de 201 a 340, a semana tem o seu desenho, e o susto ficou **isolado no resto**, sem entortar as outras duas. Olhar o resto é também um jeito de achar [anomalias](/conceitos/anomalias-com-estatistica).

Use `robust=True` quando houver sustos. E, se o vaivém **cresce** junto com o nível (o dobro de clientes, o dobro do balanço), aplique o logaritmo antes.

## Estacionariedade e diferenciação

Uma série é **estacionária** quando a média, o balanço e a relação com o passado são os mesmos no começo e no fim. É como um rio que corre igual o ano todo: o que você aprendeu em março vale em outubro. Com tendência, não vale.

O remédio é a **diferenciação**: em vez do valor, olhe a **mudança**.

```py
from statsmodels.tsa.stattools import adfuller

metade = lambda s: (round(s.iloc[: len(s) // 2].mean()), round(s.iloc[len(s) // 2 :].mean()))
for nome, s in {
    "original": pedidos,
    "diferença de 1 dia": pedidos.diff().dropna(),
    "diferença de 7 dias": pedidos.diff(7).dropna(),
}.items():
    m = s.groupby(s.index.day_of_week).mean()
    print(
        f"{nome:20} metades {metade(s)!s:10} | balanço da semana {m.max() - m.min():3.0f} | p do ADF {adfuller(s, result_object=False)[1]:.3f}"
    )  # result_object: statsmodels 0.15 em diante
```

```text
original             metades (236, 309) | balanço da semana  72 | p do ADF 0.952
diferença de 1 dia   metades (0, 0)     | balanço da semana 127 | p do ADF 0.000
diferença de 7 dias  metades (3, 3)     | balanço da semana   1 | p do ADF 0.000
```

- Na original, a segunda metade é bem mais alta: há tendência.
- A diferença de 1 dia (hoje menos ontem) tira a tendência, mas o vaivém da semana continua, e até maior.
- A diferença de **7 dias** (hoje menos o mesmo dia da semana passada) tira as duas coisas.

O **teste ADF** parte da ideia de que a série **não** é estacionária. Um p pequeno é indício contra ela. Ele é um palpite, e não um juiz: não enxerga sazonalidade, por exemplo. Olhe sempre o gráfico.

## Autocorrelação e autocorrelação parcial

A **autocorrelação** (ACF) compara a série com uma cópia dela mesma atrasada. No atraso 1, hoje com ontem. No atraso 7, com a semana passada. Vai de −1 a 1.

Há uma confusão possível: se hoje puxa amanhã, e amanhã puxa depois, hoje **parece** ligado ao depois. A **autocorrelação parcial** (PACF) desconta os dias do meio e mostra só a ligação **direta**.

```py
from statsmodels.tsa.stattools import acf, pacf

x = np.zeros(1000)
for i in range(1, 1000):
    x[i] = 0.8 * x[i - 1] + rng.normal()  # só depende de ontem
print("atraso            1     2     3     4")
print("ACF          ", *(f"{v:5.2f}" for v in acf(x, nlags=4)[1:]))
print("PACF         ", *(f"{v:5.2f}" for v in pacf(x, nlags=4)[1:]))
sem_tend = pedidos - r.trend
a = acf(sem_tend, nlags=14)
print("pedidos, ACF nos atrasos 1 a 14:", " ".join(f"{v:.1f}" for v in a[1:]))
```

```text
atraso            1     2     3     4
ACF            0.77  0.60  0.45  0.34
PACF           0.77  0.03 -0.05 -0.01
pedidos, ACF nos atrasos 1 a 14: 0.3 -0.3 -0.4 -0.4 -0.3 0.3 0.9 0.3 -0.3 -0.4 -0.4 -0.3 0.3 0.9
```

No primeiro caso, a ACF cai devagar (0,77, 0,60, 0,45…), embora só **ontem** importe. A PACF mostra isso: 0,77 no atraso 1 e quase zero depois. Nos pedidos sem a tendência, a ACF salta para 0,9 nos atrasos **7 e 14**: ali está o ciclo da semana, sem ninguém ter dito que ele existia.

> [!sim] Desenhe antes de modelar
>
> Um gráfico da série, um por dia da semana e um do resto respondem à maioria das perguntas: há subida? Qual é o ciclo? Houve um degrau?

> [!nao] Diferenciar por hábito
>
> Cada diferença a mais acrescenta ruído. Se a série já é estacionária, pare. E desfaça a conta antes de mostrar a previsão a alguém.

> [!atencao] Correlação entre duas séries que sobem não quer dizer nada
>
> Vendas de sorvete e preço do aluguel sobem juntos por anos, e uma coisa não puxa a outra. Compare as **mudanças** das duas, e não os níveis.
