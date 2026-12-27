> [!definicao]
>
> Nesta prática, você decide entre o **melhor modelo único** e um **ensemble** e registra o **ganho mínimo** a partir do qual o custo a mais se justifica.

> [!analogia] O frete expresso
>
> O comum entrega em 5 dias, por R$ 20. O expresso, em 4, por **R$ 45**. É **mais rápido**, sem dúvida. Vale R$ 25 por **um dia**? Para o presente de aniversário de amanhã, valeria até R$ 100. Para a prateleira da garagem, nem R$ 5. A pergunta certa vem **antes** de ver o prazo: “quanto vale um dia para mim?”.

```animacao
frete-expresso-ml
```

## O desafio

Decida entre o melhor modelo único e um ensemble. Registre em qual ganho mínimo o custo adicional se justifica.

## 1. O preço, antes do modelo

A equipe analisa as **500** compras mais suspeitas de cada mês. O valor de cada fraude achada e o custo do conjunto são combinados aqui, **antes** de treinar:

```py frete.py
VALOR_POR_FRAUDE = 120  # R$ por fraude a mais
custo_mensal = {"máquina maior": 300, "horas de manutenção (4 h × R$ 150)": 600}
custo_extra = sum(custo_mensal.values())
ganho_minimo = custo_extra / VALOR_POR_FRAUDE
print(
    f"custo extra: R$ {custo_extra} por mês | o ensemble precisa achar {ganho_minimo:.1f} fraudes a mais por mês"
)
```

```text
custo extra: R$ 900 por mês | o ensemble precisa achar 7.5 fraudes a mais por mês
```

## 2. Os candidatos

```py frete.py
import numpy as np
from sklearn.ensemble import (
    HistGradientBoostingClassifier,
    RandomForestClassifier,
    StackingClassifier,
)
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(30)
n = 36000
X = rng.normal(size=(n, 14))
pesos = 0.6 * np.array([1, -1, 1, 1, -1, 1, -1, 1, 1, -1, 0, 0, 0, 0])
z = (
    -4 + X @ pesos + 0.8 * X[:, 0] * X[:, 1] + 0.7 * np.abs(X[:, 2])
)  # muito efeito reto, um pouco de curva
y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
Xa, ya, Xv, yv, Xt, yt = X[:5000], y[:5000], X[6000:16000], y[6000:16000], X[16000:], y[16000:]

unicos = {
    "logística": make_pipeline(StandardScaler(), LogisticRegression()),
    "floresta": RandomForestClassifier(300, min_samples_leaf=5, n_jobs=4, random_state=0),
    "boosting": HistGradientBoostingClassifier(
        max_iter=150, max_leaf_nodes=6, learning_rate=0.05, early_stopping=False, random_state=0
    ),
}
for nome, m in unicos.items():
    print(
        f"{nome:10} AP na validação {average_precision_score(yv, m.fit(Xa, ya).predict_proba(Xv)[:, 1]):.3f}"
    )
dupla = [(k, unicos[k]) for k in ("logística", "boosting")]  # erram de jeitos diferentes
conjunto = StackingClassifier(
    dupla, final_estimator=LogisticRegression(), stack_method="decision_function", cv=5
).fit(Xa, ya)
print(
    f"{'conjunto':10} AP na validação {average_precision_score(yv, conjunto.predict_proba(Xv)[:, 1]):.3f}"
)
print(
    "volume de cada um:",
    dict(zip(["logística", "boosting"], conjunto.final_estimator_.coef_[0].round(2).tolist())),
)
```

```text
logística  AP na validação 0.442
floresta   AP na validação 0.433
boosting   AP na validação 0.450
conjunto   AP na validação 0.466
volume de cada um: {'logística': 0.44, 'boosting': 0.73}
```

## 3. O ganho em fraudes por mês

O teste tem 20 mil compras, o equivalente a **quatro meses** de 5 mil. Com 500 análises por mês, a equipe veria as 2.000 mais suspeitas. A margem vem do [bootstrap](/conceitos/amostragem-e-bootstrap), sorteando as mesmas compras para os dois:

```py frete.py
melhor = max(
    unicos, key=lambda k: average_precision_score(yv, unicos[k].predict_proba(Xv)[:, 1])
)
pu, pc = unicos[melhor].predict_proba(Xt)[:, 1], conjunto.predict_proba(Xt)[:, 1]
achadas = lambda p, i: yt[i][np.argsort(-p[i])[:2000]].sum() / 4  # por mês
todos = np.arange(len(yt))
g = achadas(pc, todos) - achadas(pu, todos)
s = np.random.default_rng(1)
difs = [
    achadas(pc, i) - achadas(pu, i)
    for i in (s.integers(0, len(yt), len(yt)) for _ in range(2000))
]
baixo, alto = np.percentile(difs, [5, 95])
print(f"fraudes por mês: {melhor} {achadas(pu, todos):.1f} | conjunto {achadas(pc, todos):.1f}")
print(
    f"ganho: {g:+.1f} por mês, margem de {baixo:+.1f} a {alto:+.1f} | mínimo para se pagar: {ganho_minimo:.1f}"
)
print(
    f"saldo: no meio R$ {g * VALOR_POR_FRAUDE - custo_extra:+.0f}, na ponta de baixo R$ {baixo * VALOR_POR_FRAUDE - custo_extra:+.0f} por mês"
)
```

```text
fraudes por mês: boosting 216.8 | conjunto 226.0
ganho: +9.2 por mês, margem de +3.8 a +13.0 | mínimo para se pagar: 7.5
saldo: no meio R$ +210, na ponta de baixo R$ -450 por mês
```

O conjunto é melhor: a margem inteira fica acima de zero. **Ele se paga?** No meio, sim, por R$ 210. Na ponta de baixo, dá prejuízo de R$ 450. São duas perguntas diferentes, e só a primeira tem resposta firme.

## 4. A partir de quando valeria?

```py frete.py
print("valor da fraude   ganho mínimo   decisão")
for valor in (60, 120, 200, 400, 800):
    minimo = custo_extra / valor
    print(
        f"R$ {valor:<10} {minimo:>10.1f}        {'troca' if baixo > minimo else 'fica com o único, por enquanto' if g > minimo else 'fica com o único'}"
    )
```

```text
valor da fraude   ganho mínimo   decisão
R$ 60               15.0        fica com o único
R$ 120               7.5        fica com o único, por enquanto
R$ 200               4.5        fica com o único, por enquanto
R$ 400               2.2        troca
R$ 800               1.1        troca
```

Há uma faixa em que o ganho medido passa do mínimo, e a ponta de baixo, não. Ali, a resposta é “**por enquanto, não**”: mais dados de teste podem estreitar a margem e mudar a decisão.

## 5. O registro

```py frete.py
import json

decisao = {
    "escolhido": "conjunto" if baixo > ganho_minimo else melhor,
    "ganho_minimo_fraudes_mes": ganho_minimo,
    "ganho_medido": round(float(g), 1),
    "ponta_de_baixo": round(float(baixo), 1),
    "custo_extra_mes": custo_extra,
    "valor_por_fraude": VALOR_POR_FRAUDE,
    "rever_quando": "o valor por fraude ou o volume mensal dobrar",
}
open("decisao.json", "w").write(json.dumps(decisao, ensure_ascii=False, indent=1))
print(json.dumps(decisao, ensure_ascii=False, indent=1))
```

```text
{
 "escolhido": "boosting",
 "ganho_minimo_fraudes_mes": 7.5,
 "ganho_medido": 9.2,
 "ponta_de_baixo": 3.8,
 "custo_extra_mes": 900,
 "valor_por_fraude": 120,
 "rever_quando": "o valor por fraude ou o volume mensal dobrar"
}
```

## O que concluir

- O conjunto ganhou **9,2 fraudes por mês**, porque a logística lê bem os efeitos retos, e o boosting, as curvas. Eles erram de jeitos diferentes.
- O ganho mínimo era **7,5**. O meio passa, a ponta de baixo (3,8), não. Pela regra combinada, fica o **boosting sozinho**.
- A decisão depende mais do **preço da fraude** que do modelo. A R$ 400 por fraude, o mesmo conjunto entraria no ar.
- “Melhor” e “vale a pena” foram respondidos com contas separadas. Misturar as duas é o que leva a sistemas caros com ganho invisível.

## Limitação

Os preços são inventados, e a decisão depende deles mais que do modelo. Os “meses” saem do **mesmo** teste sorteado de novo: eles mostram o balanço do acaso, e não um mês diferente de verdade. O custo de manutenção também não é fixo, porque dois modelos quebram de dois jeitos. E não contamos a latência, que numa compra ao vivo pode vetar o conjunto antes do preço.

## Vá além

1. Troque o stacking pela **média** do boosting com a logística. Quanto do ganho sobra sem o regente?
2. Se o volume passar de 5 mil para 50 mil compras por mês, com 5 mil análises, a decisão muda?
3. Gaste as mesmas 4 horas mensais numa pista nova para o modelo único. Simule acrescentando `X[:, 0] * X[:, 1]` como coluna.

> [!atencao] “Não” também é uma entrega
>
> Registrar “testamos, ganhou pouco, não vale R$ 900 por mês” evita que alguém refaça tudo em seis meses. E a frase “rever quando” diz exatamente o que precisa mudar para o assunto voltar.
