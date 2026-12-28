> [!definicao]
>
> O boosting melhora, melhora e, em certo ponto, começa a **corrigir o ruído**. Controlar é escolher o **tamanho do passo**, o **tamanho das árvores** e, acima de tudo, a **hora de parar**.

> [!analogia] O sal da feijoada
>
> Quem despeja o pacote de uma vez estraga a panela. A cozinheira põe **uma pitada**, mexe, **prova**. Mais uma, prova. Quando três pitadas seguidas não melhoram mais, ela **para**. E quem prova é alguém que **não está cozinhando**, porque a língua dela já se acostumou.

```animacao
sal-na-feijoada-ml
```

## Taxa de aprendizado e número de árvores

A **taxa de aprendizado** (*learning rate*) é quanto da correção de cada árvore se aproveita. Com 1, tudo. Com 0,1, um décimo: uma pitada.

```py
import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import log_loss

rng = np.random.default_rng(24)

def mundo(n):
    X = rng.normal(size=(n, 12))
    nota = 1.2 * X[:, 0] * X[:, 1] + X[:, 2] + 0.5 * np.abs(X[:, 3]) - 0.4
    return X, (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)

(Xa, ya), (Xv, yv), (Xt, yt) = mundo(2000), mundo(1500), mundo(20000)

print("taxa   melhor nº de árvores   log loss ali   com 600 árvores")
for taxa in (1.0, 0.3, 0.1, 0.03):
    m = HistGradientBoostingClassifier(
        learning_rate=taxa, max_iter=600, early_stopping=False
    ).fit(Xa, ya)
    curva = [log_loss(yv, p) for p in m.staged_predict_proba(Xv)]
    print(f"{taxa:<6} {np.argmin(curva) + 1:>12} {min(curva):>20.3f} {curva[-1]:>16.3f}")
```

```text
taxa   melhor nº de árvores   log loss ali   com 600 árvores
1.0               2                0.638            2.179
0.3               6                0.618            1.840
0.1              35                0.600            1.075
0.03            139                0.589            0.656
```

Com taxa 1, duas árvores já são o melhor que se consegue, e continuar é um desastre: a perda mais que **triplica**. Com passos menores, o melhor ponto vem depois e é um pouco mais baixo. E todas as linhas pioram se ninguém mandar parar.

O `staged_predict_proba` dá a previsão depois de 1 árvore, de 2, de 3… É a prova da panela a cada pitada.

Receita prática: fixe a taxa em 0,05 ou 0,1 e deixe a parada antecipada achar o número de árvores. No fim, se quiser espremer, corte a taxa pela metade.

## Profundidade, folhas e subamostragem

Com **uma** pergunta por árvore, cada pista age sozinha. Com **duas** seguidas, duas pistas se combinam. O tamanho da árvore é o quanto de [interação](/conceitos/engenharia-de-atributos) você permite.

| Botão no scikit-learn | No LightGBM | O que controla |
| --- | --- | --- |
| `max_leaf_nodes` (31) | `num_leaves` (31) | Tamanho da árvore |
| `min_samples_leaf` (20) | `min_child_samples` (20) | Menor folha aceita |
| `l2_regularization` (0) | `reg_lambda` (0) | Multa nas respostas das folhas |
| `max_features` (1,0) | `colsample_bytree` (1,0) | Fatia de pistas sorteada (por divisão, num; por árvore, no outro) |
| não tem | `subsample` com `subsample_freq` | Fatia de linhas por árvore |

A **subamostragem** esconde linhas ou colunas de cada árvore. É o truque da [Random Forest](/conceitos/random-forest) dentro da fila.

```py
base = dict(learning_rate=0.05, max_iter=600, early_stopping=False, random_state=0)
for nome, cfg in {
    "31 folhas (padrão)": {},
    "2 folhas": {"max_leaf_nodes": 2},
    "6 folhas": {"max_leaf_nodes": 6},
    "6 folhas, metade das pistas": {"max_leaf_nodes": 6, "max_features": 0.5},
}.items():
    m = HistGradientBoostingClassifier(**base, **cfg).fit(Xa, ya)
    curva = [log_loss(yv, p) for p in m.staged_predict_proba(Xv)]
    print(f"{nome:28} melhor log loss {min(curva):.3f}, com {np.argmin(curva) + 1} árvores")
```

```text
31 folhas (padrão)           melhor log loss 0.587, com 79 árvores
2 folhas                     melhor log loss 0.625, com 256 árvores
6 folhas                     melhor log loss 0.582, com 440 árvores
6 folhas, metade das pistas  melhor log loss 0.576, com 443 árvores
```

Com 2 folhas, há uma pergunta só, e a combinação das pistas 0 e 1 fica invisível. Com 6, ela aparece. Árvores maiores não ajudaram aqui, e esconder metade das pistas ajudou mais um pouco. Diferenças de milésimos, como as das três últimas linhas entre si, podem ser sorte: confirme com [validação cruzada](/conceitos/validacao-cruzada).

## Early stopping com validação separada

**Parada antecipada** é a cozinheira: a cada árvore, meça a perda em dados que **não** treinam. Se passar um certo número de rodadas sem melhorar (a **paciência**), pare.

```py
m = HistGradientBoostingClassifier(
    learning_rate=0.05,
    max_leaf_nodes=6,
    max_iter=2000,
    early_stopping=True,
    n_iter_no_change=30,
    random_state=0,
)
m.fit(Xa, ya, X_val=Xv, y_val=yv)  # a validação é sua, e não sorteada
print(f"parou com {m.n_iter_} árvores de 2000 possíveis")
print(
    f"log loss: na validação que decidiu {log_loss(yv, m.predict_proba(Xv)):.3f} | no teste {log_loss(yt, m.predict_proba(Xt)):.3f}"
)
```

```text
parou com 353 árvores de 2000 possíveis
log loss: na validação que decidiu 0.584 | no teste 0.590
```

Sem `X_val`, o scikit-learn separa **10% do treino ao acaso**. É cômodo e perigoso: se há [tempo ou contas repetidas](/conceitos/validacao-temporal), o sorteio mistura o que devia ficar separado, e ele para tarde demais. Passe a sua.

No LightGBM, a mesma ideia usa um *callback*:

```py
import lightgbm as lgb

g = lgb.LGBMClassifier(
    n_estimators=2000, learning_rate=0.05, num_leaves=6, verbose=-1, n_jobs=4
)
g.fit(Xa, ya, eval_X=(Xv,), eval_y=(yv,), callbacks=[lgb.early_stopping(30, verbose=False)])
print(
    "LightGBM: melhor rodada",
    g.best_iteration_,
    "| log loss no teste",
    round(log_loss(yt, g.predict_proba(Xt)), 3),
)
```

```text
LightGBM: melhor rodada 282 | log loss no teste 0.593
```

A validação que mandou parar foi **usada numa decisão**. A nota dela sai um pouco otimista, então o número final vem de um **terceiro** conjunto, que não participou de nada.

> [!sim] Ajuste nesta ordem
>
> Parada antecipada ligada, depois o tamanho da árvore, depois a menor folha, depois a subamostragem. A taxa fica por último.

> [!nao] Usar o teste para decidir quando parar
>
> É o jeito mais comum de vazar o teste sem perceber, porque muitos exemplos da internet passam justamente ele para a parada antecipada.

> [!atencao] Treinou de novo com tudo?
>
> É comum achar o número de árvores e depois retreinar com treino + validação. Agora não há mais quem mande parar: use o número encontrado, **fixo**. Alguns o aumentam um pouco, na proporção dos dados novos.
