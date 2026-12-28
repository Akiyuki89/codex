> [!definicao]
>
> Existem quatro implementações populares de *gradient boosting*: a do **scikit-learn**, o **XGBoost**, o **LightGBM** e o **CatBoost**. A ideia é a mesma. Mudam o jeito de crescer a árvore, o trato com **categorias** e os extras.

> [!analogia] Três carros alugados, a mesma estrada
>
> Um você já tem na garagem. Outro é famoso e tem mil botões no painel. O terceiro é o mais leve. Para ir à praia no domingo, os três chegam **quase juntos**. A diferença aparece quando a viagem tem algo especial: muita bagagem, estrada de terra, dez passageiros. Escolha pela **viagem**, e não pela propaganda.

```animacao
tres-carros-alugados-ml
```

## HistGradientBoosting do scikit-learn

Comece por aqui: não há nada a instalar. Ele aceita **valores vazios** e **colunas categóricas** do pandas direto:

```py
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(24)
n = 12000
cidades = np.array([f"cidade_{i:02}" for i in range(60)])
efeito = rng.normal(0, 1, 60)
c = rng.integers(0, 60, n)
X = pd.DataFrame(
    {
        "cidade": pd.Categorical(cidades[c]),
        "dias": rng.integers(0, 40, n).astype(float),
        "gasto": rng.lognormal(4, 1, n),
        "plano": pd.Categorical(rng.choice(["grátis", "pro"], n)),
    }
)
nota = (
    efeito[c]
    + 0.08 * (X["dias"] - 20) * (X["plano"] == "grátis")
    - 0.3 * (np.log(X["gasto"]) - 4)
)
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)
X.loc[rng.random(n) < 0.1, "gasto"] = np.nan
Xa, Xv, ya, yv = train_test_split(X, y, random_state=0)

hgb = HistGradientBoostingClassifier(max_iter=150, learning_rate=0.05, random_state=0).fit(
    Xa, ya
)
print(
    "AUC:",
    round(roc_auc_score(yv, hgb.predict_proba(Xv)[:, 1]), 3),
    "| colunas categóricas:",
    hgb.is_categorical_,
)
```

```text
AUC: 0.771 | colunas categóricas: [ True False False  True]
```

Nenhum one-hot, nenhum preenchimento. As colunas do tipo `category` são reconhecidas sozinhas. O limite é de 255 categorias por coluna.

## XGBoost e LightGBM

As duas têm a mesma cara do scikit-learn: `fit`, `predict`, `predict_proba`. A diferença mais citada é **como a árvore cresce**:

```text
nível por nível (XGBoost, padrão):   divide todos os nós do andar antes de descer
folha por folha (LightGBM):          divide sempre a folha que mais ajuda, onde estiver
```

Crescendo pela folha, a árvore fica torta e aprende rápido. Com poucos dados, decora rápido também, e o freio é o `num_leaves`, e não a profundidade. O HistGradientBoosting também cresce pela folha.

```py
import time
from lightgbm import LGBMClassifier
from xgboost import XGBClassifier

modelos = {
    "scikit-learn": HistGradientBoostingClassifier(
        max_iter=150, learning_rate=0.05, early_stopping=False, random_state=0
    ),
    "LightGBM": LGBMClassifier(
        n_estimators=150, learning_rate=0.05, n_jobs=4, random_state=0, verbose=-1
    ),
    "XGBoost": XGBClassifier(
        n_estimators=150,
        learning_rate=0.05,
        max_depth=5,
        enable_categorical=True,
        n_jobs=4,
        random_state=0,
    ),
}
for nome, m in modelos.items():
    t = time.perf_counter()
    m.fit(Xa, ya)
    t = time.perf_counter() - t
    print(
        f"{nome:13} AUC {roc_auc_score(yv, m.predict_proba(Xv)[:, 1]):.3f} | treino {t:.2f} s"
    )
```

```text
scikit-learn  AUC 0.771 | treino 0.15 s
LightGBM      AUC 0.770 | treino 0.07 s
XGBoost       AUC 0.759 | treino 0.06 s
```

Os dois primeiros crescem do mesmo jeito e empatam. O XGBoost ficou um pouco atrás **com esta configuração**, que não é equivalente: ele limita a profundidade, e os outros, o número de folhas. Isto não é um ranking das bibliotecas. É um lembrete de que o ajuste pesa tanto quanto o nome.

| | Bom motivo para escolher |
| --- | --- |
| **HistGradientBoosting** | Já está instalado e entra direto na pipeline |
| **LightGBM** | Milhões de linhas, muitas colunas, treino para ranking |
| **XGBoost** | Muitas opções, uso de GPU, padrão já adotado na empresa |
| **CatBoost** | Muitas categorias, com muitos valores cada |

## CatBoost e atributos categóricos

Imagine a coluna “cidade” com 5 mil valores. Uma ideia é trocar cada cidade pela **média do alvo** nela: “em Lins, 30% saíram”. O perigo é o vazamento: se a cidade tem **uma** linha só, a média dela **é** a resposta daquela linha.

O **CatBoost** resolve com uma fila. Ele embaralha as linhas e, para cada uma, usa a média apenas das que vieram **antes**. A linha nunca vê a própria resposta. É a **estatística ordenada**. A conta cabe em poucas linhas:

```py
def ingenua(cat, alvo):
    return alvo.groupby(cat).transform("mean")

def ordenada(cat, alvo, peso=1.0):
    antes = alvo.groupby(cat).cumsum() - alvo  # soma sem a própria linha
    quantas = alvo.groupby(cat).cumcount()
    return (antes + peso * alvo.mean()) / (quantas + peso)  # sem ninguém antes: a média geral

inutil = pd.Series(rng.integers(0, 3000, 6000))
alvo = pd.Series(rng.integers(0, 2, 6000))
print("coluna sem nenhuma relação com o alvo:")
print("  média ingênua:  AUC no treino", round(roc_auc_score(alvo, ingenua(inutil, alvo)), 3))
print("  média ordenada: AUC no treino", round(roc_auc_score(alvo, ordenada(inutil, alvo)), 3))
```

```text
coluna sem nenhuma relação com o alvo:
  média ingênua:  AUC no treino 0.869
  média ordenada: AUC no treino 0.497
```

A coluna é puro sorteio. A média ingênua diz que ela é ótima, e está lendo a resposta. A ordenada responde perto de 0,5: não serve para nada, e é verdade. (O CatBoost usa várias filas e outros cuidados. Aqui reproduzimos só a ideia, sem rodar a biblioteca.)

No scikit-learn, o `TargetEncoder` ataca o mesmo problema de outro jeito: calcula as médias por dobras, como na [validação cruzada](/conceitos/preparar-categorias-para-ml).

> [!sim] Compare no máximo dois
>
> HistGradientBoosting e **mais um**. O tempo que sobra, gaste em pistas novas: costuma render mais que a terceira biblioteca.

> [!nao] Comparar bibliotecas com configurações diferentes
>
> Uma com 100 árvores e outra com 1.000 não é comparação. Iguale árvores, taxa e tamanho, ou dê a cada uma o mesmo número de tentativas de ajuste.

> [!atencao] O modelo salvo tem versão
>
> Um arquivo do `pickle` pode não abrir em outra versão da biblioteca. XGBoost e LightGBM têm formato próprio, com `save_model`, feito para durar mais. Anote a versão junto do arquivo, de um jeito ou de outro.
