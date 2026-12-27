> [!definicao]
>
> Nesta prática, dois métodos de **boosting** enfrentam a **regressão logística**. O placar tem quatro colunas: **ganho**, **tempo de treino**, **tamanho** em disco e **latência** por lote.

> [!analogia] Trocar a máquina de lavar
>
> A loja mostra uma que lava “**melhor**”. Quanto melhor? E quanto ela **gasta** de luz? **Cabe** na área de serviço? Quanto **demora** o ciclo? A sua funciona. Pode ser que a nova valha a pena, e pode ser que a mancha saia com um sabão melhor na máquina que você já tem.

```animacao
maquina-de-lavar-ml
```

## O desafio

Compare dois métodos de boosting com a regressão logística. Apresente ganho, tempo de treino, tamanho e latência por lote.

**O combinado, antes de rodar:** só trocamos a logística se o log loss cair **pelo menos 0,010**.

## 1. Os dados

São contas de um SaaS. O risco tem uma curva (uso no meio da faixa é bom, os extremos são ruins) e uma combinação (chamados só preocupam em conta nova):

```py placar.py
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(24)
n = 24000
d = pd.DataFrame(
    {
        "uso": rng.uniform(0, 10, n),
        "chamados": rng.poisson(2, n),
        "meses": rng.integers(1, 48, n),
        "usuarios": rng.lognormal(2, 0.8, n).round() + 1,
        "recencia": rng.exponential(6, n).round(),
        "nps": rng.normal(7, 2, n).clip(0, 10),
    }
)
nota = (
    -2.2
    + 0.12 * (d["uso"] - 5) ** 2
    + 0.5 * d["chamados"] * (d["meses"] < 6)
    + 0.1 * d["recencia"]
    - 0.1 * (d["nps"] - 7)
)
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)
Xa, X_, ya, y_ = train_test_split(d, y, train_size=12000, random_state=0)
Xv, Xt, yv, yt = train_test_split(X_, y_, train_size=4000, random_state=0)
print(
    "treino",
    len(Xa),
    "| validação",
    len(Xv),
    "| teste",
    len(Xt),
    "| positivos",
    y.mean().round(3),
)
```

```text
treino 12000 | validação 4000 | teste 8000 | positivos 0.394
```

## 2. O mesmo orçamento para todos

Cada um testa **seis** configurações, escolhidas na validação:

```py placar.py
import itertools
from lightgbm import LGBMClassifier
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

folhas_e_arvores = list(itertools.product((4, 8, 16), (100, 250)))
familias = {
    "logística": [
        make_pipeline(StandardScaler(), LogisticRegression(alpha=a))
        for a in (0.001, 0.01, 0.1, 1, 10, 100)
    ],
    "HistGB": [
        HistGradientBoostingClassifier(
            max_leaf_nodes=f,
            max_iter=t,
            learning_rate=0.05,
            early_stopping=False,
            random_state=0,
        )
        for f, t in folhas_e_arvores
    ],
    "LightGBM": [
        LGBMClassifier(
            num_leaves=f,
            n_estimators=t,
            learning_rate=0.05,
            n_jobs=4,
            random_state=0,
            verbose=-1,
        )
        for f, t in folhas_e_arvores
    ],
}

def escolher(modelos, A, V):
    return min(modelos, key=lambda m: log_loss(yv, m.fit(A, ya).predict_proba(V)))

final = {nome: escolher(ms, Xa, Xv) for nome, ms in familias.items()}
for nome in ("HistGB", "LightGBM"):
    p = final[nome].get_params()
    print(
        nome,
        "escolheu",
        p.get("max_leaf_nodes") or p.get("num_leaves"),
        "folhas e",
        p.get("max_iter") or p.get("n_estimators"),
        "árvores",
    )
```

```text
HistGB escolheu 4 folhas e 250 árvores
LightGBM escolheu 4 folhas e 250 árvores
```

## 3. O placar

A latência é medida com **uma** linha, como numa API, e com um **lote** de mil. Usamos a mediana de várias chamadas, porque uma só varia muito:

```py placar.py
import pickle, time

def medir(m, X, vezes=30):
    ts = []
    for _ in range(vezes):
        t = time.perf_counter()
        m.predict_proba(X)
        ts.append(time.perf_counter() - t)
    return np.median(ts) * 1000

def linha(nome, m, A, T):
    t = time.perf_counter()
    m.fit(A, ya)
    treino = time.perf_counter() - t
    return {
        "modelo": nome,
        "log loss": round(log_loss(yt, m.predict_proba(T)), 4),
        "treino (s)": round(treino, 2),
        "tamanho (KB)": round(len(pickle.dumps(m)) / 1024, 1),
        "1 linha (ms)": round(medir(m, T[:1]), 2),
        "mil linhas (ms)": round(medir(m, T[:1000]), 2),
    }

print(
    pd.DataFrame([linha(nome, m, Xa, Xt) for nome, m in final.items()]).to_string(index=False)
)
```

```text
   modelo  log loss  treino (s)  tamanho (KB)  1 linha (ms)  mil linhas (ms)
logística    0.6383        0.01           1.4          0.58             0.57
   HistGB    0.5581        0.07         129.6          1.34             1.94
 LightGBM    0.5578        0.03         146.8          0.39             1.40
```

O ganho é grande: 0,638 para 0,558, **oito vezes** o mínimo combinado. O preço em tamanho e latência existe e é pequeno: todos respondem mil linhas em cerca de 2 milésimos de segundo. Por enquanto, o boosting vence. Os dois boostings empatam entre si.

## 4. E com um sabão melhor?

O boosting descobriu a curva e a combinação sozinho. E se nós as **entregarmos** à logística?

```py placar.py
def com_pistas(X):
    return X.assign(
        uso2=(X["uso"] - 5) ** 2,
        nova=(X["meses"] < 6) * 1,
        chamados_nova=X["chamados"] * (X["meses"] < 6),
    )

Aa, Av, At = com_pistas(Xa), com_pistas(Xv), com_pistas(Xt)
melhor = escolher(familias["logística"], Aa, Av)
print(pd.DataFrame([linha("logística + pistas", melhor, Aa, At)]).to_string(index=False))
```

```text
            modelo  log loss  treino (s)  tamanho (KB)  1 linha (ms)  mil linhas (ms)
logística + pistas    0.5537        0.01           1.5          0.51             0.57
```

## O que concluir

- Contra a logística **crua**, o boosting compensa com folga.
- Contra a logística com **três pistas bem pensadas**, ele perde por pouco: 0,554 contra 0,558. O que faltava não era um algoritmo, era informação no formato certo.
- Pela regra combinada, ficamos com a **logística com pistas**: melhor nota, 1,5 KB, e dá para explicar.
- O boosting foi o melhor **detetive**. O ganho dele avisou que havia curvas e combinações escondidas. Use-o para descobrir se vale a pena procurá-las.

## Limitação

Nós **sabíamos** a fórmula do mundo, e por isso as três pistas novas foram perfeitas. Na vida real, achá-las custa semanas e conversa com quem entende. Os tempos são de uma máquina, com quatro núcleos, e em produção há ainda a rede e o preparo dos dados. E o teste foi consultado para quatro modelos: a comparação entre os dois boostings, na quarta casa, não significa nada.

## Vá além

1. Treine com 1.000 linhas em vez de 12.000. O boosting ainda ganha?
2. Meça o lote de 100 mil linhas. Quem escala melhor?
3. Faça um [bootstrap](/conceitos/incerteza-na-comparacao-de-modelos) da diferença de log loss entre a logística com pistas e o HistGB.

> [!atencao] Combine o ganho mínimo antes
>
> “0,010 de log loss” foi escolhido **antes** de rodar. Depois de ver o número, todo ganho parece suficiente para quem quer usar o modelo novo e insuficiente para quem não quer.
