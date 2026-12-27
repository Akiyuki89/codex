> [!definicao]
>
> Nesta prática, você treina o mesmo modelo **com** e **sem** pesos por classe e mede **calibração** e **precisão** numa validação que preserva a **proporção real**.

> [!analogia] O termômetro da mãe preocupada
>
> Ela soma 2 graus a tudo: “36,5? Deve ser 38,5. **Febre!**”. Não perde nenhuma febre, e leva o filho ao médico toda semana. Repare: o termômetro dela ainda diz quem está **mais** quente. Se você **descontar os 2 graus**, volta a servir. O estrago é acreditar no número como ele vem.

```animacao
termometro-da-mae-ml
```

## O desafio

Compare pesos e ausência de pesos. Meça calibração e precisão em uma validação que preserve a proporção real das classes.

## 1. Dados e separação

São compras, com cerca de 5% de fraude. O `stratify` mantém a **mesma proporção** nas três partes:

```py pesos.py
import numpy as np, pandas as pd
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(27)
n = 60000
X = pd.DataFrame(
    {
        "valor_log": rng.normal(4, 1, n),
        "hora": rng.integers(0, 24, n),
        "conta_nova": rng.integers(0, 2, n),
        "tentativas": rng.poisson(1, n),
        "distancia": rng.exponential(1, n),
    }
)
nota = (
    -6.4
    + 0.5 * X["valor_log"]
    + 1.2 * X["conta_nova"] * (X["hora"] < 6)
    + 0.6 * X["tentativas"]
    + 0.3 * X["distancia"]
)
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)
Xa, X_, ya, y_ = train_test_split(X, y, train_size=20000, stratify=y, random_state=0)
Xc, Xv, yc, yv = train_test_split(X_, y_, train_size=10000, stratify=y_, random_state=0)
print(
    "fraude: treino",
    f"{ya.mean():.1%}",
    "| calibração",
    f"{yc.mean():.1%}",
    "| validação",
    f"{yv.mean():.1%}",
    f"({yv.sum()} casos em {len(yv)})",
)
```

```text
fraude: treino 5.1% | calibração 5.1% | validação 5.1% (1536 casos em 30000)
```

## 2. Com e sem pesos

```py pesos.py
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import average_precision_score, log_loss, precision_score, recall_score

def treinar(peso):
    return HistGradientBoostingClassifier(
        max_iter=120, learning_rate=0.05, max_leaf_nodes=8, class_weight=peso, random_state=0
    ).fit(Xa, ya)

modelos = {"sem pesos": treinar(None), "com pesos": treinar("balanced")}
p = {k: m.predict_proba(Xv)[:, 1] for k, m in modelos.items()}

print("no corte 0,5:")
for k, v in p.items():
    d = v >= 0.5
    print(
        f"  {k}: avisa {d.sum():5} | precisão {precision_score(yv, d, zero_division=0):.2f} | recall {recall_score(yv, d):.2f}"
    )
```

```text
no corte 0,5:
  sem pesos: avisa     3 | precisão 0.67 | recall 0.00
  com pesos: avisa  9196 | precisão 0.11 | recall 0.64
```

Quem para aqui conclui que os pesos são ótimos: o recall saiu do chão. Vamos continuar.

## 3. O mesmo número de avisos

A equipe analisa mil compras. Pegue as **mil maiores notas** de cada modelo:

```py pesos.py
print("nas mil maiores notas:")
for k, v in p.items():
    d = np.zeros(len(v), bool)
    d[np.argsort(-v)[:1000]] = True
    print(
        f"  {k}: precisão {precision_score(yv, d):.3f} | recall {recall_score(yv, d):.3f} | AP {average_precision_score(yv, v):.3f}"
    )
```

```text
nas mil maiores notas:
  sem pesos: precisão 0.300 | recall 0.195 | AP 0.192
  com pesos: precisão 0.293 | recall 0.191 | AP 0.190
```

**Empate.** Com o mesmo trabalho, um acha 300 fraudes, e o outro, 293. O recall que os pesos “deram” no passo 2 veio de avisar **três mil vezes** mais gente, coisa que um corte mais baixo faz sem pesos.

## 4. O número é honesto?

```py pesos.py
def confiabilidade(v, k):
    faixa = pd.qcut(
        pd.Series(v).rank(method="first"),
        5,
        labels=["1ª quinta", "2ª", "3ª", "4ª", "5ª (mais altas)"],
    )
    return (
        pd.DataFrame({"faixa": faixa, f"{k}: disse": v})
        .groupby("faixa", observed=True)
        .mean()
        .assign(
            **{"aconteceu": pd.Series(yv).groupby(np.asarray(faixa.cat.codes)).mean().values}
        )
    )

for k, v in p.items():
    print(confiabilidade(v, k).round(3), "\n")
print(
    "log loss:",
    {k: round(log_loss(yv, v), 3) for k, v in p.items()},
    "| sempre a média:",
    round(log_loss(yv, np.full(len(yv), ya.mean())), 3),
)
```

```text
                 sem pesos: disse  aconteceu
faixa                                       
1ª quinta                   0.013      0.014
2ª                          0.023      0.021
3ª                          0.033      0.034
4ª                          0.053      0.052
5ª (mais altas)             0.132      0.136 

                 com pesos: disse  aconteceu
faixa                                       
1ª quinta                   0.159      0.015
2ª                          0.277      0.020
3ª                          0.378      0.034
4ª                          0.501      0.053
5ª (mais altas)             0.693      0.134 

log loss: {'sem pesos': 0.18, 'com pesos': 0.562} | sempre a média: 0.202
```

Sem pesos, as duas colunas andam **juntas** em todas as faixas. Com pesos, o modelo diz 69% onde acontecem 13%. O log loss dele, 0,562, é quase três vezes **pior que dizer sempre a média**.

## 5. Descontar os 2 graus

```py pesos.py
from sklearn.calibration import CalibratedClassifierCV
from sklearn.frozen import FrozenEstimator

cal = CalibratedClassifierCV(FrozenEstimator(modelos["com pesos"]), method="isotonic").fit(
    Xc, yc
)
v = cal.predict_proba(Xv)[:, 1]
print(
    f"com pesos + calibração: log loss {log_loss(yv, v):.3f} | média das notas {v.mean():.1%} | AP {average_precision_score(yv, v):.3f}"
)
```

```text
com pesos + calibração: log loss 0.183 | média das notas 5.1% | AP 0.176
```

## O que concluir

- Os pesos **não** melhoraram a ordem: AP de 0,190 contra 0,192, e a mesma precisão nas mil maiores notas.
- Eles estragaram a **escala**: 69% dito para 13% acontecido.
- No corte 0,5, a comparação engana. Compare pelo **mesmo número de avisos**.
- A calibração devolveu a escala (log loss de 0,562 para 0,183). A AP caiu um pouco, porque a escada isotônica dá a mesma nota a grupos de casos e cria empates.
- Neste problema, a escolha mais simples ganha: **sem pesos, com o corte pelo custo**.

## Limitação

É um tipo de modelo e um conjunto de dados. Com pouquíssimos raros, na casa das dezenas, ou com modelos treinados até decorar, os pesos podem mudar mais a ordem. A validação tem 1.536 fraudes, e diferenças na terceira casa entre os dois modelos cabem no acaso. Repita com outras partições antes de cravar.

## Vá além

1. Use a correção de [mudança de prevalência](/conceitos/mudanca-de-prevalencia) em vez da calibração isotônica. Chega perto?
2. Avalie numa validação **meio a meio**. Quanto a precisão mente?
3. Troque o boosting por uma regressão logística, que não vê a combinação hora × conta nova. Os pesos ajudam mais?

> [!atencao] Para que servem os pesos, então?
>
> Para dizer, durante o **treino**, em que região vale a pena caprichar. Eles fazem diferença quando o modelo é limitado e precisa escolher onde errar. Se ele já ordena bem, a decisão fica mais clara no **corte**, com os custos à vista.
