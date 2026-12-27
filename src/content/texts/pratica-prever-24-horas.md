> [!definicao]
>
> Vamos prever as **requisições por hora** do dia seguinte e comparar com a **mesma hora da semana anterior**, em 28 noites, com o erro separado entre **picos** e **horários comuns**.

> [!analogia] Os caixas do supermercado
>
> A gerente decide hoje quantos caixas abrir amanhã, hora por hora. Terça às 15h, tanto faz errar por um: ninguém nota. Sábado às 11h, um caixa a menos vira uma fila até o açougue. Ela não quer saber o “erro médio do dia”. Quer saber se vai errar **no sábado às 11h**. E, na dúvida, chama um a mais.

```animacao
caixas-do-supermercado-ml
```

## O desafio

São 16 semanas de tráfego por hora, com um ciclo do dia, um da semana, uma subida lenta e campanhas de e-mail marcadas com antecedência. À meia-noite, você prevê as 24 horas seguintes. O modelo precisa **ganhar da semana passada**, principalmente no pico.

## 1. O tráfego

```py previsao24.py
import numpy as np, pandas as pd

rng = np.random.default_rng(3434)
t = pd.date_range("2026-01-05", periods=16 * 168, freq="h")
n = len(t)
h = t.hour.to_numpy()
dia = np.arange(n) // 24
curva = (
    200 + 900 * np.exp(-(((h - 11) / 2.5) ** 2)) + 1100 * np.exp(-(((h - 20) / 2.2) ** 2))
)  # dois picos por dia
fds = np.where(t.day_of_week >= 5, 0.65, 1.0)
camp_dia = rng.random(n // 24) < 0.2  # uma campanha a cada cinco dias
camp = camp_dia[dia] & (h >= 9) & (h <= 13)
humor = np.zeros(n // 24)
for k in range(1, len(humor)):
    humor[k] = 0.8 * humor[k - 1] + rng.normal(0, 0.06)  # dias bons e ruins, em sequência
req = (
    curva
    * fds
    * (1 + 0.003 * dia)
    * np.exp(humor[dia])
    * (1 + 0.5 * camp)
    * np.exp(rng.normal(0, 0.05, n))
)
s = pd.Series(req, index=t)
pico = np.isin(h, [10, 11, 12, 19, 20, 21])
print(
    n,
    "horas | média no pico",
    round(s[pico].mean()),
    "| fora dele",
    round(s[~pico].mean()),
    "| dias com campanha:",
    int(camp_dia.sum()),
)
```

```text
2688 horas | média no pico 1282 | fora dele 412 | dias com campanha: 27
```

## 2. As pistas que existem à meia-noite

```py previsao24.py
L = np.log(s)  # em log, “50% a mais” vira uma soma
nivel = (L - L.shift(168)).rolling(24).mean()  # ontem comparado à semana anterior
nivel_mn = nivel.shift(1).where(h == 0).ffill()  # congelado à meia-noite
X = pd.DataFrame(
    {
        "hora": h,
        "dia": t.day_of_week,
        "campanha": camp.astype(int),
        "campanha_7": pd.Series(camp, index=t).shift(168).astype(float),
        "semana_2": L.shift(336) - L.shift(168),
        "ontem": L.shift(24) - L.shift(168),
        "nivel": nivel_mn,
    },
    index=t,
)
alvo = L - L.shift(168)  # quanto muda em relação à semana passada
print(X.iloc[2000].round(2).to_dict())
```

```text
{'hora': 8.0, 'dia': 6.0, 'campanha': 0.0, 'campanha_7': 0.0, 'semana_2': -0.05, 'ontem': 0.11, 'nivel': 0.15}
```

Repare no que **não** está ali: a hora anterior. Às 20h de amanhã, você ainda não terá visto as 19h. A mais recente é a mesma hora de **ontem**, e o `nivel` foi congelado à meia-noite. Como no artigo anterior, prevemos a **mudança** em relação à semana passada, e não o valor.

## 3. Vinte e oito noites

```py previsao24.py
from sklearn.ensemble import HistGradientBoostingRegressor

P = pd.DataFrame({"real": s, "semana passada": s.shift(168)})
P["modelo"] = np.nan
for noite in range(n - 28 * 24, n, 24):  # treina só com o que veio antes
    m = HistGradientBoostingRegressor(
        max_iter=200, learning_rate=0.05, max_leaf_nodes=12, random_state=0
    ).fit(X.iloc[336:noite], alvo.iloc[336:noite])
    P.iloc[noite : noite + 24, 2] = np.exp(
        m.predict(X.iloc[noite : noite + 24]) + L.shift(168).iloc[noite : noite + 24]
    )
T = P.iloc[-28 * 24 :].assign(pico=pico[-28 * 24 :], camp=camp[-28 * 24 :])
prev = ["semana passada", "modelo"]
abs_ = T[prev].sub(T.real, axis=0).abs()
print(
    pd.DataFrame(
        {
            "tudo": abs_.mean(),
            "comuns": abs_[~T.pico].mean(),
            "picos": abs_[T.pico].mean(),
            "erro % no pico": 100 * abs_[T.pico].sum() / T.real[T.pico].sum(),
        }
    )
    .round(1)
    .to_string()
)
noites = abs_.groupby(np.arange(28 * 24) // 24).mean()
print(
    "noites em que o modelo ganhou:",
    int((noites.modelo < noites["semana passada"]).sum()),
    "de 28",
)
```

```text
                 tudo  comuns  picos  erro % no pico
semana passada  131.0    76.6  294.4            22.0
modelo           80.7    51.4  168.6            12.6
noites em que o modelo ganhou: 22 de 28
```

No pico, o erro caiu de 22% para 12,6%. E o modelo perdeu em **seis** noites das 28: não é mágica, é vantagem na média.

## 4. Onde ele ganha e onde falha

```py previsao24.py
camp7 = (
    pd.Series(camp, index=t).shift(168).fillna(False).astype(bool).iloc[-28 * 24 :].to_numpy()
)
for nome, f in {
    "campanha hoje": T.camp & ~camp7,
    "campanha só na semana passada": ~T.camp & camp7,
    "nenhuma das duas": ~T.camp & ~camp7,
}.items():
    print(
        f"{nome:29} {int(f.sum()):3} h | semana passada erra {abs_[f]['semana passada'].mean():3.0f} | modelo erra {abs_[f].modelo.mean():3.0f}"
    )
falta = lambda p, folga: ((T.real > p * (1 + folga))[T.pico]).mean()
print("horas de pico em que faltaria servidor, com folga de 0%, 10% e 20%:")
for k in ("modelo", "semana passada"):
    print(f"  {k:15}", *(f"{falta(T[k], f):4.0%}" for f in (0, 0.1, 0.2)))
```

```text
campanha hoje                  25 h | semana passada erra 678 | modelo erra 214
campanha só na semana passada  40 h | semana passada erra 567 | modelo erra 103
nenhuma das duas              602 h | semana passada erra  79 | modelo erra  67
horas de pico em que faltaria servidor, com folga de 0%, 10% e 20%:
  modelo           57%  32%   8%
  semana passada   45%  30%  17%
```

A cópia erra feio dos **dois** lados da campanha: não prevê a de hoje e repete a da semana passada. É daí que vem quase todo o ganho do modelo. Num dia sem campanha nenhuma, os dois ficam perto (67 contra 79).

E o número que a gerente queria: com a previsão pura, faltaria servidor em mais da metade das horas de pico. Isso não é defeito. Uma previsão do **meio** fica abaixo do real cerca de metade das vezes. A folga é uma decisão sua, à parte.

## O que concluir

- O modelo ganhou da semana passada, com 43% menos erro no pico, e o motivo tem nome: ele sabe das campanhas.
- Nos dias comuns, a vantagem é pequena. Se a sua API não tem campanhas nem eventos marcados, talvez a cópia baste.
- Prever e **decidir** são duas etapas. Com 20% de folga, a falta no pico caiu para 8% das horas.
- O erro da média escondia tudo isso. Foi preciso separar o pico e os dias de campanha.

## Limitação

O tráfego foi inventado por nós, com campanhas que sempre rendem os mesmos 50%. As de verdade variam, e às vezes são marcadas **depois** da meia-noite. Não há feriado, queda nem lançamento nos dados, e são esses dias que derrubam previsões. Vinte e oito noites também cobrem um mês só do ano.

## Vá além

1. Tire a coluna `campanha` do modelo. Que linha do passo 4 piora?
2. Preveja direto o quantil de 90% com `loss="quantile"` e compare com a folga fixa de 20%.
3. Compare também com a média das quatro semanas anteriores. O modelo ainda vale o trabalho?

> [!atencao] Quem usa a previsão decide a métrica
>
> Para o orçamento do mês, serve o erro médio. Para a escala de servidores, serve o pico. Pergunte “o que você fará com este número?” antes de escolher o modelo.
