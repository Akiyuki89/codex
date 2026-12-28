> [!definicao]
>
> **Prever uma série** é estimar os próximos valores usando os anteriores e o que já se sabe do futuro (o calendário, uma campanha marcada). Os métodos vão do **copiar** ao **aprender**, e todos precisam ganhar do copiar.

> [!analogia] O pasteleiro da feira
>
> Quantos pastéis fritar no sábado? O pasteleiro novo olha **ontem**, sexta-feira, e erra feio. O experiente olha **sábado passado**. O muito experiente olha os últimos sábados, com mais atenção aos recentes, e ainda pergunta: **vai ter festa na praça?** Ninguém lhe contou a teoria. Ele só cansou de jogar pastel fora.

```animacao
pasteleiro-da-feira-ml
```

## Último valor e sazonal ingênuo

Dois métodos sem treino nenhum:

- **Último valor**: amanhã será igual a hoje.
- **Sazonal ingênuo**: sábado será igual ao sábado passado.

Vamos fabricar dois anos de pedidos por dia, com subida, semana e **campanhas** marcadas com antecedência. O objetivo é prever os próximos 14 dias, em 8 datas diferentes:

```py previsao.py
import numpy as np, pandas as pd, warnings

warnings.filterwarnings("ignore")  # avisos de ajuste do statsmodels

rng = np.random.default_rng(34)
n = 728
H = 14
d = pd.date_range("2024-01-01", periods=n, freq="D")
semana = np.array([1.05, 1.1, 1.08, 1.05, 1.0, 0.8, 0.7])
camp = np.zeros(n)
[
    camp.__setitem__(slice(i, i + 4), 1) for i in rng.choice(n - 4, 30, replace=False)
]  # 30 campanhas de 4 dias
nivel = 300 + 0.5 * np.arange(n) + np.cumsum(rng.normal(0, 3, n))
y = pd.Series(nivel * semana[d.day_of_week] * (1 + 0.35 * camp) + rng.normal(0, 12, n), index=d)
cortes = [n - H * k for k in range(8, 0, -1)]  # oito datas de previsão

def erro(prever):
    return np.mean([np.abs(prever(c) - y.iloc[c : c + H].to_numpy()).mean() for c in cortes])

ultimo = lambda c: np.repeat(y.iloc[c - 1], H)
sazonal = lambda c: np.tile(y.iloc[c - 7 : c], 2)
print(
    "erro médio, em pedidos: último valor",
    round(erro(ultimo), 1),
    "| sazonal ingênuo",
    round(erro(sazonal), 1),
)
```

```text
erro médio, em pedidos: último valor 150.7 | sazonal ingênuo 73.5
```

Olhar o dia certo da semana corta o erro **pela metade**, sem aprender nada. O que sobra vem das campanhas, que não caem no mesmo dia toda semana.

## Suavização exponencial, ARIMA e SARIMA

**Suavização exponencial**: a média de tudo o que passou, com peso que **cai** a cada passo para trás. A versão de **Holt-Winters** acompanha três coisas assim: o nível, a tendência e a sazonalidade.

O **ARIMA** tem três letras e três ideias. **AR**: use os últimos valores. **I**: trabalhe com a diferença. **MA**: corrija pelos últimos **erros** (se errei para menos ontem, compenso hoje). O **SARIMA** repete as três na escala do ciclo: a semana passada, a diferença de 7 dias, o erro da semana passada.

```py previsao.py
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from statsmodels.tsa.statespace.sarimax import SARIMAX

hw = (
    lambda c: ExponentialSmoothing(y.iloc[:c], trend="add", seasonal="mul", seasonal_periods=7)
    .fit()
    .forecast(H)
    .to_numpy()
)

def sarima(c, extra=None):
    ex = None if extra is None else extra[:c]
    fut = None if extra is None else extra[c : c + H]
    return (
        SARIMAX(y.iloc[:c], exog=ex, order=(1, 1, 1), seasonal_order=(0, 1, 1, 7))
        .fit(disp=False)
        .forecast(H, exog=fut)
        .to_numpy()
    )

print(
    "Holt-Winters",
    round(erro(hw), 1),
    "| SARIMA",
    round(erro(sarima), 1),
    "| SARIMA que sabe das campanhas",
    round(erro(lambda c: sarima(c, camp)), 1),
)
```

```text
Holt-Winters 78.0 | SARIMA 67.1 | SARIMA que sabe das campanhas 22.4
```

Surpresa: o Holt-Winters **perdeu** para a cópia, e o SARIMA ganhou por pouco. O problema não era a conta. Nenhum dos três sabia das campanhas, e elas mandam no erro. Com o calendário delas na mão (`exog`), o SARIMA errou **três vezes menos**. É o pasteleiro perguntando pela festa na praça.

## Boosting com defasagens e variáveis conhecidas no futuro

Um [boosting](/conceitos/ferramentas-de-boosting) não sabe o que é tempo. Você transforma a série numa **tabela**, com uma linha por dia e pistas de dois tipos:

- **Defasagens**: o valor de 14, 21 e 28 dias antes. Para prever 14 dias à frente, o valor de **ontem** ainda não existe. Usá-lo é [vazamento](/conceitos/vazamento-de-dados-em-ml).
- **Conhecidas no futuro**: dia da semana, feriado, campanha marcada.

Árvores também não sabem **subir além** do que viram. Por isso, preveja a **razão** entre o dia e a média recente:

```py previsao.py
from sklearn.ensemble import HistGradientBoostingRegressor

media = y.rolling(28).mean().shift(H)  # média de 28 dias, vista 14 dias antes
T = pd.DataFrame({"dia": d.day_of_week, "campanha": camp, "media": media}, index=d)
for L in (14, 21, 28):
    T[f"razao_{L}"] = y.shift(L) / media
    T[f"campanha_{L}"] = pd.Series(camp, index=d).shift(L)

def boost(c, razao=True, colunas=list(T)):
    tr = slice(60, c)
    alvo = y / media if razao else y
    m = HistGradientBoostingRegressor(
        max_iter=150, learning_rate=0.05, max_leaf_nodes=8, random_state=0
    ).fit(T[colunas].iloc[tr], alvo.iloc[tr])
    p = m.predict(T[colunas].iloc[c : c + H])
    return p * media.iloc[c : c + H].to_numpy() if razao else p

print(
    "prevendo o valor direto",
    round(erro(lambda c: boost(c, False)), 1),
    "| prevendo a razão",
    round(erro(boost), 1),
    "| razão, sem saber das campanhas",
    round(erro(lambda c: boost(c, True, [k for k in T if "campanha" not in k])), 1),
)
```

```text
prevendo o valor direto 24.8 | prevendo a razão 18.5 | razão, sem saber das campanhas 69.5
```

Prever a razão ganhou de prever o valor, porque a árvore não precisa mais inventar números que nunca viu. Foi o melhor resultado do artigo. E, sem as campanhas, ele volta à casa dos 70, junto com os outros. **A informação valeu mais que o algoritmo.**

> [!sim] Comece pelo sazonal ingênuo e anote o erro
>
> É a frase que segura qualquer reunião: “o modelo erra 18, e copiar a semana passada erra 73”. Sem ela, 18 não quer dizer nada.

> [!nao] Usar o clima de amanhã no treino
>
> No histórico, você tem o clima **que fez**. Na hora de prever, terá só a **previsão** do tempo. Treine com o que estará disponível de verdade.

> [!atencao] Poucas séries ou muitas?
>
> Para uma dúzia de séries com história curta, os clássicos costumam bastar. Para milhares de produtos parecidos, um boosting só, treinado em todas juntas, aprende de umas para as outras e dá menos trabalho para manter.
