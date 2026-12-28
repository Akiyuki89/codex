> [!definicao]
>
> **Hiperparâmetros** são as escolhas feitas **antes** do treino: taxa, tamanho da árvore, multa. **Buscar** é testar combinações e comparar na validação. As estratégias se distinguem por **como escolhem a próxima** tentativa.

> [!analogia] O rádio antigo do avô
>
> Rádio de dois botões: sintonia e volume. Um jeito é parar em **marcas fixas**, de dez em dez. Outro é **girar ao acaso** e ouvir. O avô faz o terceiro: gira, percebe que o chiado **diminuiu para cá**, e insiste nessa região. E se em dois segundos só há ruído, ele **não espera a música terminar**: já gira de novo.

```animacao
radio-do-avo-ml
```

## Grid search e random search

A **grade** (*grid search*) testa todas as combinações de uma lista. O **sorteio** (*random search*) escolhe valores ao acaso dentro de faixas.

Suponha que só **um** dos dois botões importe de verdade. Com 9 tentativas, a grade testa **3** valores do botão importante. O sorteio testa **9**:

```py
import numpy as np
from scipy.stats import loguniform
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import GridSearchCV, RandomizedSearchCV, StratifiedKFold

rng = np.random.default_rng(28)
X = rng.normal(size=(1500, 10))
z = 1.5 * X[:, 0] * X[:, 1] + X[:, 2] - 0.5 * X[:, 3] ** 2
y = (rng.random(1500) < 1 / (1 + np.exp(-z))).astype(int)
cv = StratifiedKFold(3, shuffle=True, random_state=0)
base = HistGradientBoostingClassifier(max_iter=80, early_stopping=False, random_state=0)

grade = GridSearchCV(
    base,
    {"learning_rate": [0.01, 0.1, 1.0], "l2_regularization": [0.01, 0.1, 1.0]},
    cv=cv,
    scoring="neg_log_loss",
).fit(X, y)
sorteio = RandomizedSearchCV(
    base,
    {"learning_rate": loguniform(0.01, 1), "l2_regularization": loguniform(0.01, 1)},
    n_iter=9,
    cv=cv,
    scoring="neg_log_loss",
    random_state=1,
).fit(X, y)
for nome, b in (("grade", grade), ("sorteio", sorteio)):
    taxas = sorted({round(float(v), 2) for v in b.cv_results_["param_learning_rate"]})
    print(
        f"{nome:8} log loss {-b.best_score_:.3f} com taxa {b.best_params_['learning_rate']:.3f} | taxas testadas: {taxas}"
    )
```

```text
grade    log loss 0.602 com taxa 0.100 | taxas testadas: [0.01, 0.1, 1.0]
sorteio  log loss 0.575 com taxa 0.049 | taxas testadas: [0.02, 0.04, 0.05, 0.12, 0.13, 0.22, 0.23, 0.28, 0.57]
```

O `loguniform` sorteia em **escala de multiplicação**: entre 0,01 e 0,1 cai tanta tentativa quanto entre 0,1 e 1. Use-o para taxas e multas, em que o que conta é a **ordem de grandeza**.

A grade segue boa com um ou dois botões e poucos valores. Com cinco botões de cinco valores, são 3.125 treinos.

## Otimização bayesiana e Optuna

O sorteio não aprende: a nona tentativa ignora as oito anteriores. A **otimização bayesiana** monta um palpite de “onde costuma ir bem” e sorteia mais por ali, sem deixar de explorar.

No **Optuna**, você escreve uma função que recebe a tentativa (*trial*), pede valores e devolve a nota:

```py
import optuna
from sklearn.model_selection import cross_val_score

optuna.logging.set_verbosity(optuna.logging.WARNING)

def objetivo(trial):
    m = HistGradientBoostingClassifier(
        learning_rate=trial.suggest_float("learning_rate", 0.01, 1, log=True),
        l2_regularization=trial.suggest_float("l2_regularization", 0.01, 10, log=True),
        max_leaf_nodes=trial.suggest_int("max_leaf_nodes", 3, 40),
        min_samples_leaf=trial.suggest_int("min_samples_leaf", 5, 80),
        max_iter=80,
        early_stopping=False,
        random_state=0,
    )
    return -cross_val_score(m, X, y, cv=cv, scoring="neg_log_loss").mean()

estudo = optuna.create_study(direction="minimize", sampler=optuna.samplers.TPESampler(seed=0))
estudo.optimize(objetivo, n_trials=30)
notas = np.array([t.value for t in estudo.trials])
print("melhor log loss:", round(estudo.best_value, 3))
print({k: round(v, 3) for k, v in estudo.best_params.items()})
print(
    "média das 10 primeiras:",
    notas[:10].mean().round(3),
    "| das 10 últimas:",
    notas[-10:].mean().round(3),
)
```

```text
melhor log loss: 0.541
{'learning_rate': 0.354, 'l2_regularization': 4.304, 'max_leaf_nodes': 3, 'min_samples_leaf': 22}
média das 10 primeiras: 0.678 | das 10 últimas: 0.579
```

As **dez primeiras** tentativas são sorteio, para conhecer o terreno. Depois, ele se concentra onde deu certo, e a média das últimas mostra isso. Com 10 ou 15 tentativas no total, ele mal começou a aprender: use sorteio.

## Poda de tentativas e orçamento

Uma tentativa ruim costuma se entregar **cedo**. Se com 20 árvores ela está pior que a metade das outras com 20 árvores, pare ali. Isso é **poda** (*pruning*):

```py
from sklearn.metrics import log_loss
from sklearn.model_selection import train_test_split

Xa, Xv, ya, yv = train_test_split(X, y, test_size=0.33, stratify=y, random_state=0)

def com_poda(trial):
    m = HistGradientBoostingClassifier(
        learning_rate=trial.suggest_float("learning_rate", 0.005, 1, log=True),
        max_iter=10,
        max_leaf_nodes=trial.suggest_int("max_leaf_nodes", 3, 40),
        warm_start=True,
        early_stopping=False,
        random_state=0,
    )
    for arvores in range(10, 121, 10):  # cresce de 10 em 10, sem recomeçar
        perda = log_loss(yv, m.set_params(max_iter=arvores).fit(Xa, ya).predict_proba(Xv))
        trial.report(perda, arvores)
        trial.set_user_attr("arvores", arvores)
        if trial.should_prune():
            raise optuna.TrialPruned()
    return perda

e = optuna.create_study(
    direction="minimize",
    sampler=optuna.samplers.TPESampler(seed=0),
    pruner=optuna.pruners.MedianPruner(n_startup_trials=5, n_warmup_steps=20),
)
e.optimize(com_poda, n_trials=40)
gasto = sum(t.user_attrs["arvores"] for t in e.trials)
print(
    "podadas:",
    sum(t.state.name == "PRUNED" for t in e.trials),
    "de 40 | árvores treinadas:",
    gasto,
    "de",
    40 * 120,
    "| melhor:",
    round(e.best_value, 3),
)
```

```text
podadas: 28 de 40 | árvores treinadas: 2070 de 4800 | melhor: 0.591
```

O perigo da poda é cortar quem começa **devagar** e termina bem, como as taxas pequenas. O `n_warmup_steps` dá um tempo mínimo a todos.

**Orçamento** é o combinado que acaba com a discussão: “30 tentativas” ou “duas horas”. Decida antes e dê o **mesmo** a cada família de modelos.

> [!sim] Faça em duas voltas
>
> Primeiro, faixas largas e poucas tentativas. Olhe os melhores. Se eles estão na **borda** da faixa, alargue. Depois, aperte em volta.

> [!nao] Buscar vinte botões de uma vez
>
> Dois ou três costumam responder por quase todo o ganho. No boosting, taxa, tamanho da árvore e número de árvores.

> [!atencao] O ajuste tem teto baixo
>
> Se a busca melhora a nota em milésimos, o limite está nos **dados**. Uma pista nova ou rótulos melhores costumam render mais que a centésima tentativa. E, a cada tentativa a mais, cresce a chance de o melhor ser só [sorte](/conceitos/incerteza-na-comparacao-de-modelos).
