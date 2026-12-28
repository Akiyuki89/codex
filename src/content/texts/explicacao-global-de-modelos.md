> [!definicao]
>
> **Explicação global** responde o que o modelo usa **no geral**: quais pistas pesam, para que lado empurram e com que formato. Ela explica o **modelo**, e não o mundo.

> [!analogia] Os potes de tempero sem rótulo
>
> Quais temperos importam na receita da avó? Um truque: **embaralhe** o conteúdo de um pote com outra coisa e cozinhe igual. Trocou o louro, ninguém notou. Trocou o **sal**, a mesa inteira reclamou. Você descobriu o que a receita usa. Não descobriu que sal faz bem.

```animacao
potes-de-tempero-ml
```

## Pesos e escala dos atributos

Em modelos lineares, os pesos parecem uma lista de importância pronta. Só que o tamanho deles depende da **unidade**:

```py
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(29)
n = 6000
X = pd.DataFrame(
    {
        "dias_parado": rng.integers(0, 60, n),
        "gasto_reais": rng.lognormal(7, 0.6, n),
        "chamados": rng.poisson(2, n),
        "sorteio": rng.normal(size=n),
    }
)
nota = (
    0.06 * (X["dias_parado"] - 30)
    - 0.0008 * (X["gasto_reais"] - 1200)
    + 0.9 * (X["chamados"] > 3)
)
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)
Xa, Xv, ya, yv = X[:4000], X[4000:], y[:4000], y[4000:]

cru = LogisticRegression(max_iter=5000).fit(Xa, ya)
pad = make_pipeline(StandardScaler(), LogisticRegression()).fit(Xa, ya)
print(
    pd.DataFrame(
        {"peso cru": cru.coef_[0], "peso padronizado": pad[-1].coef_[0]}, index=X.columns
    ).round(4)
)
```

```text
             peso cru  peso padronizado
dias_parado    0.0576            0.9920
gasto_reais   -0.0008           -0.7127
chamados       0.1541            0.2115
sorteio       -0.0480           -0.0483
```

Pelo peso cru, o gasto parece irrelevante: é o efeito de **um real**. Padronizado, o peso é o efeito de “uma variação típica” da pista, e o gasto aparece em segundo lugar.

## Importância por permutação

Funciona com **qualquer** modelo. Embaralhe uma coluna na validação, quebrando a ligação dela com a resposta, e veja quanto a nota cai:

```py
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import permutation_importance
from sklearn.metrics import roc_auc_score

m = HistGradientBoostingClassifier(
    max_iter=100, max_leaf_nodes=8, learning_rate=0.05, random_state=0
).fit(Xa, ya)
print("AUC:", round(roc_auc_score(yv, m.predict_proba(Xv)[:, 1]), 3))
pi = permutation_importance(m, Xv, yv, scoring="roc_auc", n_repeats=20, random_state=0)
for i in np.argsort(-pi.importances_mean):
    print(f"{X.columns[i]:12} cai {pi.importances_mean[i]:+.3f} ± {pi.importances_std[i]:.3f}")
```

```text
AUC: 0.794
dias_parado  cai +0.216 ± 0.013
gasto_reais  cai +0.072 ± 0.006
chamados     cai +0.018 ± 0.003
sorteio      cai +0.001 ± 0.001
```

O “sorteio” fica em zero, como deve ser. Meça na **validação**: no treino, a pista que ajudou a decorar também parece importante.

## Dependência parcial, ICE e correlações

“Importa” não diz **como**. A **dependência parcial** (PDP) responde: force **todas** as contas a terem 10 dias parados, tire a média das previsões. Force 20. Force 30. O desenho dessa média é a forma do efeito:

```py
for d in (0, 15, 30, 45, 59):
    p = m.predict_proba(Xv.assign(dias_parado=d))[:, 1].mean()
    print(f"todos com {d:2} dias parado: chance média {p:.2f}  {'█' * round(p * 40)}")
```

```text
todos com  0 dias parado: chance média 0.21  ████████
todos com 15 dias parado: chance média 0.35  ██████████████
todos com 30 dias parado: chance média 0.57  ███████████████████████
todos com 45 dias parado: chance média 0.73  █████████████████████████████
todos com 59 dias parado: chance média 0.78  ███████████████████████████████
```

O scikit-learn faz a conta e o gráfico com `PartialDependenceDisplay.from_estimator`.

A média pode **esconder** histórias opostas. As curvas **ICE** desenham uma linha **por conta**, sem tirar a média:

```py
Z = pd.DataFrame({"desconto": rng.uniform(0, 1, 4000), "novo": rng.integers(0, 2, 4000)})
alvo = (
    rng.random(4000)
    < np.where(Z["novo"] == 1, 0.2 + 0.6 * Z["desconto"], 0.8 - 0.6 * Z["desconto"])
).astype(int)
g = HistGradientBoostingClassifier(max_iter=60, max_leaf_nodes=6, random_state=0).fit(Z, alvo)
print("desconto:       0,1   0,5   0,9")
curva = lambda t: "  ".join(
    f"{g.predict_proba(t.assign(desconto=v))[:, 1].mean():.2f}" for v in (0.1, 0.5, 0.9)
)
print("média de todos:", curva(Z))
print("só novos:      ", curva(Z[Z["novo"] == 1]))
print("só antigos:    ", curva(Z[Z["novo"] == 0]))
```

```text
desconto:       0,1   0,5   0,9
média de todos: 0.49  0.50  0.49
só novos:       0.22  0.48  0.76
só antigos:     0.76  0.53  0.23
```

Pela média, “desconto não faz nada”. Na verdade, ele puxa os novos para cima e os antigos para baixo.

**A armadilha das correlações.** Embaralhar uma coluna cria combinações **impossíveis**, como “12 anos de idade e 30 de carteira”. E pistas gêmeas se cobrem: tirando uma, o modelo lê a outra.

```py
G = Xa.assign(semanas_parado=Xa["dias_parado"] / 7 + rng.normal(0, 0.1, 4000))
Gv = Xv.assign(semanas_parado=Xv["dias_parado"] / 7 + rng.normal(0, 0.1, 2000))
f = HistGradientBoostingClassifier(
    max_iter=100, max_leaf_nodes=8, max_features=0.5, learning_rate=0.05, random_state=0
).fit(G, ya)
base = roc_auc_score(yv, f.predict_proba(Gv)[:, 1])

def queda(cols):
    r = np.random.default_rng(0)
    q = []
    for _ in range(20):
        t = Gv.copy()
        t[cols] = Gv[cols].to_numpy()[r.permutation(len(t))]  # embaralha as colunas juntas
        q.append(base - roc_auc_score(yv, f.predict_proba(t)[:, 1]))
    return round(np.mean(q), 3)

print(
    "só dias:",
    queda(["dias_parado"]),
    "| só semanas:",
    queda(["semanas_parado"]),
    "| as duas juntas:",
    queda(["dias_parado", "semanas_parado"]),
)
```

```text
só dias: 0.047 | só semanas: 0.087 | as duas juntas: 0.216
```

Separadas, cada uma parece valer pouco. Juntas, valem **0,216**, bem mais que a soma. Quem lesse só a lista poderia jogar fora as duas. Antes de interpretar, agrupe as pistas que andam coladas.

> [!sim] Ponha uma pista sorteada no meio
>
> É a régua do “não serve para nada”. Quem ficar no nível dela não merece explicação.

> [!nao] Trocar “o modelo usa” por “causa”
>
> O modelo usa “visitou a página de cancelamento” para prever cancelamento. Esconder a página não segura ninguém. Para causa, existem os [métodos causais](/conceitos/metodos-causais).

> [!atencao] Modelo ruim, explicação ruim
>
> Se a AUC é 0,55, a importância descreve em que o modelo se apoia para **errar**. Confira a nota antes de ler qualquer explicação.
