> [!definicao]
>
> A **Random Forest** (floresta aleatória) é um conjunto de árvores em que cada uma recebe **um sorteio dos exemplos** e, a cada pergunta, só pode escolher entre **algumas pistas sorteadas**. O resultado é a média ou o voto de todas.

> [!analogia] As pessoas vendadas e o elefante
>
> Cada pessoa, de olhos vendados, toca **uma parte** do elefante. “É uma mangueira”, diz quem pegou a tromba. “É uma parede”, diz quem tocou a barriga. Sozinha, cada uma erra. Se todas tocassem **a mesma** orelha, cem pessoas saberiam o mesmo que uma. Porque tocaram lugares **diferentes**, juntas elas descrevem o bicho.

```animacao
elefante-e-vendados-ml
```

## Random Forest e subamostragem de atributos

No [bagging](/conceitos/bagging), as árvores ficam parecidas demais: a pista mais forte vira a primeira pergunta de quase todas. A floresta quebra isso. Em **cada** nó, sorteia-se um punhado de pistas, e a árvore escolhe a melhor **entre elas**. Esse punhado é o `max_features`.

```py
import numpy as np
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier

X, y = make_classification(
    6000, n_features=30, n_informative=8, n_redundant=6, flip_y=0.05, random_state=23
)
Xa, ya, Xt, yt = X[:1000], y[:1000], X[1000:], y[1000:]
print("pistas por pergunta   uma árvore   correlação   a floresta")
for k in (1, 5, 15, 30):
    f = RandomForestClassifier(300, max_features=k, n_jobs=4, random_state=0).fit(Xa, ya)
    p = np.array([a.predict_proba(Xt)[:, 1] for a in f.estimators_[:60]])
    erro = p - yt  # em que cada árvore erra
    c = np.corrcoef(erro)[np.triu_indices(60, 1)].mean()
    print(
        f"{k:>10} {np.mean([(a > 0.5).astype(int) == yt for a in p]):>19.3f} {c:>12.2f} {f.score(Xt, yt):>12.3f}"
    )
```

```text
pistas por pergunta   uma árvore   correlação   a floresta
         1               0.680         0.39        0.883
         5               0.775         0.40        0.901
        15               0.795         0.43        0.893
        30               0.801         0.47        0.883
```

Leia as três colunas de baixo para cima. Vendo as 30 pistas, cada árvore é melhor (0,801), mas elas erram mais **juntas** (0,47). Vendo só 5, cada uma piora um pouco, a correlação cai, e a **floresta** fica melhor: 0,901. Com 1 pista por pergunta, as árvores ficaram fracas demais, e o ganho se foi. O bom ponto é um equilíbrio.

O padrão para classificação é a **raiz** do número de pistas: com 30, umas 5. Para regressão, o padrão do scikit-learn é olhar **todas**, então vale testar um terço.

O que ajustar, em ordem de proveito:

| Botão | Efeito |
| --- | --- |
| `n_estimators` | Mais é melhor ou igual, até estacionar. 200 a 500 |
| `min_samples_leaf` | Folhas maiores alisam as probabilidades. Tente 1, 5, 20 |
| `max_features` | Menos pistas, mais variedade |

## Extra Trees e limiares aleatórios

A árvore comum testa **todos** os cortes de uma pista: maior que 3? Que 4? Que 5? A **Extra Trees** (*extremely randomized trees*) sorteia **um** corte por pista e fica com a melhor pista. Por padrão, também não faz bootstrap: cada árvore vê o treino todo.

```py
import time
from sklearn.ensemble import ExtraTreesClassifier

rng = np.random.default_rng(23)
G = np.vstack([X] * 5) + rng.normal(0, 0.05, (30000, 30))
yg = np.tile(y, 5)
for nome, M in (
    ("Random Forest", RandomForestClassifier),
    ("Extra Trees", ExtraTreesClassifier),
):
    t = time.perf_counter()
    M(100, n_jobs=4, random_state=0).fit(G, yg)
    t = time.perf_counter() - t
    print(
        f"{nome:14} acerto {M(300, n_jobs=4, random_state=0).fit(Xa, ya).score(Xt, yt):.3f} | treino com 30 mil linhas: {t:.1f} s"
    )
```

```text
Random Forest  acerto 0.901 | treino com 30 mil linhas: 2.6 s
Extra Trees    acerto 0.904 | treino com 30 mil linhas: 0.5 s
```

Procurar o melhor corte custa caro, e ela pula essa parte. O acerto costuma ficar perto, às vezes acima, às vezes abaixo. Teste as duas: é uma palavra de diferença.

## Importância por impureza e seus vieses

A floresta sabe quanto cada pista **diminuiu a mistura** somando todas as perguntas. Isso vem pronto em `feature_importances_`. É tentador, e tem dois defeitos. Vamos dar a ela uma pista que **não serve para nada**, um número de protocolo sorteado:

```py
from sklearn.inspection import permutation_importance

n = 2000
util = rng.integers(0, 2, n)  # sim ou não, e ajuda de verdade
protocolo = rng.random(n)  # puro acaso, com milhares de valores
alvo = (rng.random(n) < np.where(util == 1, 0.65, 0.35)).astype(int)
A = np.column_stack([util, protocolo])
f = RandomForestClassifier(200, n_jobs=4, random_state=0).fit(A[:1000], alvo[:1000])
pi = permutation_importance(f, A[1000:], alvo[1000:], n_repeats=20, random_state=0)
print(
    "impureza:   útil",
    f.feature_importances_[0].round(2),
    "| protocolo",
    f.feature_importances_[1].round(2),
)
print(
    "permutação: útil",
    pi.importances_mean[0].round(2),
    "| protocolo",
    pi.importances_mean[1].round(2),
)
```

```text
impureza:   útil 0.1 | protocolo 0.9
permutação: útil 0.05 | protocolo 0.01
```

A impureza deu **90%** do crédito a um número de protocolo. A permutação deu quase zero a ele. Os dois defeitos da impureza:

1. **Prefere pistas com muitos valores.** Uma pista de sim ou não oferece uma pergunta só. O protocolo oferece mil, e alguma sempre separa um pouquinho, por sorte.
2. **É medida no treino.** Ela conta o que a floresta **usou**, inclusive para decorar.

A **permutação** embaralha uma coluna na validação e vê quanto a nota cai. Está em [explicação global](/conceitos/explicacao-global-de-modelos).

> [!sim] Use como segundo modelo de qualquer tabela
>
> Não pede escala, aguenta pistas inúteis e quase não precisa de ajuste. É difícil errar feio com ela.

> [!nao] Prever além do que foi visto
>
> A folha responde a **média** de exemplos do treino. Se o maior valor visto foi 100, ela nunca dirá 130, mesmo com a tendência subindo.

> [!atencao] O tamanho no disco
>
> Uma floresta com centenas de árvores fundas pode pesar centenas de megabytes e demorar para responder. `min_samples_leaf=5` costuma cortar boa parte disso com pouca perda. Meça antes de pôr no ar.
