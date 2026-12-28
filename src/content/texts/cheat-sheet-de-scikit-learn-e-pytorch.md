> [!definicao]
>
> Os trechos que você digita toda semana. Os blocos de cada parte **continuam** uns aos outros. As saídas são desta máquina, com scikit-learn 1.10 e PyTorch 2.16.

## Ambiente

```bash
python -m venv .venv && source .venv/bin/activate
python -m pip install -r requirements.txt
python -m pip freeze > requirements.txt    # anotar as versões exatas
jupyter lab                                # explorar
python -m pytest -q                        # testar
mlflow ui --backend-store-uri sqlite:///mlflow.db    # comparar execuções
uvicorn app:app                            # servir
```

Com o uv: `uv init`, `uv add scikit-learn`, `uv sync` e `uv run python treino.py`. Mais em [ambiente isolado](/conceitos/ambiente-isolado-para-ml).

## NumPy e pandas

```py cola.py
import numpy as np
import pandas as pd

rng = np.random.default_rng(0)
A = rng.normal(size=(3, 2))
print(
    A.shape, A.mean(axis=0).shape, A.mean(axis=1).shape, (A @ A.T).shape
)  # o eixo citado some

n = 3000
t = pd.DataFrame(
    {
        "dia": pd.date_range("2026-01-01", periods=n, freq="h"),
        "plano": rng.choice(["livre", "pro"], n),
        "acessos": rng.poisson(6, n).astype(float),
    }
)
t.loc[rng.random(n) < 0.1, "acessos"] = np.nan  # 10% sem registro
t["saiu"] = (
    rng.random(n) < 1 / (1 + np.exp(0.5 * t["acessos"].fillna(6) - 1 - (t["plano"] == "livre")))
).astype(int)
print(t.groupby("plano")["saiu"].agg(["size", "mean"]).round(3))
print("vazios:", t["acessos"].isna().mean().round(3))
```

```text
(3, 2) (2,) (3,) (3, 3)
       size   mean
plano             
livre  1437  0.317
pro    1563  0.161
vazios: 0.098
```

## O roteiro do scikit-learn

**1. Separar por data.** O teste é o trecho mais novo:

```py cola.py
X, y = t[["plano", "acessos"]], t["saiu"]
corte = int(n * 0.8)
Xa, Xt, ya, yt = X[:corte], X[corte:], y[:corte], y[corte:]
```

**2. Preparo e modelo no mesmo objeto.** Assim, cada dobra refaz o preparo sem espiar:

```py cola.py
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

preparo = ColumnTransformer(
    [
        (
            "num",
            make_pipeline(
                SimpleImputer(strategy="median", add_indicator=True), StandardScaler()
            ),
            ["acessos"],
        ),
        ("cat", OneHotEncoder(handle_unknown="ignore"), ["plano"]),
    ]
)  # categoria nova não derruba
modelo = make_pipeline(preparo, LogisticRegression())
```

**3. Comparar com o palpite bobo**, por validação cruzada no tempo:

```py cola.py
from sklearn.dummy import DummyClassifier
from sklearn.model_selection import TimeSeriesSplit, cross_val_score

cv = TimeSeriesSplit(5)
for nome, m in {"palpite fixo": DummyClassifier(), "logística": modelo}.items():
    notas = cross_val_score(m, Xa, ya, cv=cv, scoring="average_precision")
    print(f"{nome:<13} AP {notas.mean():.3f} ± {notas.std():.3f}")
```

```text
palpite fixo  AP 0.233 ± 0.027
logística     AP 0.525 ± 0.024
```

**4. Ajustar os botões:**

```py cola.py
from sklearn.model_selection import RandomizedSearchCV
from scipy.stats import loguniform

busca = RandomizedSearchCV(modelo, {"logisticregression__alpha": loguniform(1e-3, 1e2)}, n_iter=10,
                           cv=cv, scoring="average_precision", random_state=0).fit(Xa, ya)
print({k: round(float(v), 3) for k, v in busca.best_params_.items()}, round(busca.best_score_, 3))
```

```text
{'logisticregression__alpha': 3.767} 0.526
```

**5. Dar a nota final, uma vez:**

```py cola.py
from sklearn.metrics import average_precision_score, brier_score_loss, confusion_matrix

p = busca.predict_proba(Xt)[:, 1]
print(
    "AP no teste:",
    round(average_precision_score(yt, p), 3),
    "| Brier:",
    round(brier_score_loss(yt, p), 3),
)
print(confusion_matrix(yt, p >= 0.3))  # linhas = real, colunas = previsto
```

```text
AP no teste: 0.488 | Brier: 0.144
[[391  73]
 [ 66  70]]
```

**6. Guardar.** Só abra com `joblib.load` arquivos de quem você confia:

```py cola.py
import joblib
joblib.dump(busca.best_estimator_, "modelo.joblib")
print((joblib.load("modelo.joblib").predict_proba(Xt)[:, 1] == p).all())
```

```text
True
```

| Trocar por | Classe |
| --- | --- |
| Boosting, que aceita vazio | `HistGradientBoostingClassifier` |
| Floresta | `RandomForestClassifier` |
| Dobra sem separar a mesma pessoa | `GroupKFold`, com `groups=` |
| Corte pelo custo | `TunedThresholdClassifierCV` |
| Chance honesta | `CalibratedClassifierCV` |
| Que coluna importa | `permutation_importance` |

Mais em [pipeline](/conceitos/pipeline-do-scikit-learn) e [busca de hiperparâmetros](/conceitos/busca-de-hiperparametros).

## O roteiro do PyTorch

```py rede.py
import numpy as np, torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset

torch.manual_seed(0)
onde = "cuda" if torch.cuda.is_available() else "cpu"
X = torch.randn(2000, 2)                                          # entradas em float32
y = (X[:, 0] * X[:, 1] > 0).long()                                # rótulos em int64
treino = DataLoader(TensorDataset(X[:1600], y[:1600]), batch_size=64, shuffle=True)
valida = DataLoader(TensorDataset(X[1600:], y[1600:]), batch_size=256)

rede = nn.Sequential(nn.Linear(2, 32), nn.ReLU(), nn.Linear(32, 2)).to(onde)
otim = torch.optim.AdamW(rede.parameters(), lr=1e-2, weight_decay=0.01)
perda = nn.CrossEntropyLoss()                                     # recebe logits, sem softmax
print("parâmetros:", sum(p.numel() for p in rede.parameters()))
```

```text
parâmetros: 162
```

O laço, com a melhor época guardada:

```py rede.py
melhor = float("inf")
for epoca in range(1, 9):
    rede.train()
    for a, b in treino:
        a, b = a.to(onde), b.to(onde)
        otim.zero_grad()  # 1. limpar
        custo = perda(rede(a), b)  # 2. prever e medir
        custo.backward()  # 3. voltar com o erro
        nn.utils.clip_grad_norm_(rede.parameters(), 1.0)  #    (opcional) segurar saltos
        otim.step()  # 4. ajustar
    rede.eval()
    soma = certos = 0
    with torch.inference_mode():
        for a, b in valida:
            s = rede(a.to(onde))
            b = b.to(onde)
            soma += perda(s, b).item() * len(b)
            certos += (s.argmax(1) == b).sum().item()
    nota = soma / len(valida.dataset)
    if nota < melhor:
        melhor = nota
        torch.save(rede.state_dict(), "melhor.pt")
    if epoca in (1, 4, 8):
        print(f"época {epoca}: perda {nota:.3f} | acerto {certos / len(valida.dataset):.1%}")

rede.load_state_dict(torch.load("melhor.pt", weights_only=True))
```

```text
época 1: perda 0.399 | acerto 94.2%
época 4: perda 0.138 | acerto 98.2%
época 8: perda 0.102 | acerto 96.5%
```

| Preciso de | Use |
| --- | --- |
| Sim ou não por etiqueta | `BCEWithLogitsLoss`, com rótulo `float` e a mesma forma |
| Retomar o treino | Guarde também otimizador, scheduler e época. [Checkpoints](/conceitos/checkpoints-no-pytorch) |
| Conta em 16 bits na GPU | `torch.autocast("cuda", dtype=torch.bfloat16)`. [Precisão mista](/conceitos/treinar-mais-rapido-na-gpu) |
| Lote grande com pouca memória | Chame `step` a cada k lotes, com a perda dividida por k |
| Congelar camadas | `p.requires_grad = False` |

## Quando a rede não aprende

1. Treine com **20 exemplos** até decorar. Não decorou? O erro está no código.
2. Divida a taxa por 10. Depois multiplique.
3. Confira formas e tipos: `print(x.shape, x.dtype)`.
4. Veja se faltou `zero_grad`, ou se há `softmax` antes da `CrossEntropyLoss`.
5. Meça a [norma do gradiente](/conceitos/depurar-o-treino-de-redes) por camada.

> [!sim] Copie o roteiro, e não o resultado
>
> Troque a coluna, a métrica e a separação pelas do seu problema. A divisão por data deste exemplo só serve se o seu modelo prevê o futuro.

> [!atencao] `eval` e `inference_mode` fazem coisas diferentes
>
> O primeiro muda o comportamento de dropout e BatchNorm. O segundo para de gravar as contas. Na validação, você precisa dos **dois**. Esquecer o `eval` não dá erro, só notas que mudam a cada rodada.
