> [!definicao]
>
> Um ***ensemble*** é um conjunto de modelos que responde **junto**. Você pode deixar que eles **votem**, tirar a **média** das probabilidades ou treinar um modelo que aprende a **combiná-los** (*stacking*).

> [!analogia] O coral da escola
>
> Cada voz desafina um pouco, **em notas diferentes**. Juntas, os desafinos se escondem. Se todos fossem irmãos gêmeos e desafinassem **no mesmo ponto**, o coral só desafinaria mais alto. E há o regente: ele sabe que a Rita é firme no agudo e o Paulo, no grave, e pede a cada um **mais ou menos volume**. O regente é o *stacking*.

```animacao
coral-da-escola-ml
```

## Voto simples e ponderado

Três modelos, cada um certo em 70% dos casos, com erros **independentes**. A maioria acerta quanto? São duas formas de acertar: os três certos (0,7³) ou exatamente dois (3 × 0,7² × 0,3):

```text
0,343 + 0,441 = 0,784
```

De 70% para 78%, sem nenhum modelo novo. A palavra que faz tudo é “independentes”. Vamos conferir com erros que se repetem:

```py
import numpy as np

rng = np.random.default_rng(30)
n = 100000

def certos(copia):  # copia: chance de repetir o acerto ou erro do primeiro
    base = rng.random((n, 3)) < 0.7
    return np.where(rng.random((n, 3)) < copia, base[:, [0]], base)

for copia in (0, 0.5, 1):
    c = certos(copia)
    print(f"copiam o primeiro em {copia:.0%}: maioria acerta {(c.sum(axis=1) >= 2).mean():.3f}")
```

```text
copiam o primeiro em 0%: maioria acerta 0.783
copiam o primeiro em 50%: maioria acerta 0.721
copiam o primeiro em 100%: maioria acerta 0.702
```

No **voto ponderado**, modelos melhores têm voto maior. O ganho sobre o voto simples costuma ser pequeno, e os pesos precisam ser escolhidos na validação.

## Média de probabilidades

O voto joga fora a dúvida. Dois modelos dizem 0,49 (“não”, por pouco), e um diz 0,99 (“sim”, com certeza). O voto dá **não**. A média, 0,66, dá **sim**.

```py
from sklearn.datasets import make_classification
from sklearn.ensemble import (
    HistGradientBoostingClassifier,
    RandomForestClassifier,
    VotingClassifier,
)
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, log_loss
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

X, y = make_classification(
    6000,
    n_features=20,
    n_informative=8,
    n_clusters_per_class=3,
    flip_y=0.08,
    class_sep=0.9,
    random_state=30,
)
Xa, ya, Xt, yt = X[:2000], y[:2000], X[2000:], y[2000:]
bases = {
    "logística": make_pipeline(StandardScaler(), LogisticRegression()),
    "vizinhos": make_pipeline(StandardScaler(), KNeighborsClassifier(25)),
    "floresta": RandomForestClassifier(200, n_jobs=4, random_state=0),
    "boosting": HistGradientBoostingClassifier(max_iter=100, max_leaf_nodes=8, random_state=0),
}
P = {}
for nome, m in bases.items():
    P[nome] = m.fit(Xa, ya).predict_proba(Xt)[:, 1]
    print(
        f"{nome:22} acerto {accuracy_score(yt, P[nome] > .5):.3f} | log loss {log_loss(yt, P[nome]):.3f}"
    )
quatro = np.array(list(P.values()))
voto, media = (quatro > 0.5).mean(axis=0), quatro.mean(axis=0)
print(f"{'voto dos quatro':22} acerto {accuracy_score(yt, voto > .5):.3f}")
print(
    f"{'média dos quatro':22} acerto {accuracy_score(yt, media > .5):.3f} | log loss {log_loss(yt, media):.3f}"
)
erros = np.corrcoef([(p > 0.5) != yt for p in P.values()]).round(2)
print(
    "correlação dos erros, floresta com logística e com boosting:",
    erros[2, 0],
    "e",
    erros[2, 3],
)
```

```text
logística              acerto 0.632 | log loss 0.653
vizinhos               acerto 0.761 | log loss 0.534
floresta               acerto 0.804 | log loss 0.496
boosting               acerto 0.763 | log loss 0.500
voto dos quatro        acerto 0.781
média dos quatro       acerto 0.793 | log loss 0.529
correlação dos erros, floresta com logística e com boosting: 0.3 e 0.64
```

Decepção? A média ficou **pior que a floresta sozinha** no acerto e no log loss. A logística, fraca aqui, fala tão alto quanto os outros. Os erros dela são diferentes (0,30), e diferença sem qualidade não basta. Um conjunto precisa de modelos **bons e diferentes**. E de alguém que controle o volume.

A média exige que as notas falem a **mesma língua**. Se um modelo exagera, ele manda na média sem merecer. [Calibre](/conceitos/calibracao-de-probabilidades) antes. No scikit-learn, é o `VotingClassifier(voting="soft")`.

## Stacking com predições fora da dobra

No ***stacking***, um segundo modelo recebe as notas dos primeiros como **pistas** e aprende o volume de cada um.

O erro clássico é treinar o segundo com notas que os primeiros deram **ao próprio treino**. A floresta decorou o treino: ali, ela parece perfeita. O regente acredita e dá todo o volume a ela.

```py
from sklearn.model_selection import cross_val_predict

def empilhar(notas_de_treino):
    regente = LogisticRegression().fit(
        np.log(notas_de_treino.clip(0.01, 0.99) / (1 - notas_de_treino.clip(0.01, 0.99))), ya
    )
    z = quatro.T.clip(0.01, 0.99)
    p = regente.predict_proba(np.log(z / (1 - z)))[:, 1]
    print(
        "  volume:",
        dict(zip(bases, regente.coef_[0].round(2).tolist())),
        "| log loss",
        round(log_loss(yt, p), 3),
    )

print("com as notas do próprio treino:")
empilhar(np.column_stack([m.predict_proba(Xa)[:, 1] for m in bases.values()]))
print("com notas de fora da dobra:")
empilhar(
    np.column_stack(
        [
            cross_val_predict(m, Xa, ya, cv=5, method="predict_proba")[:, 1]
            for m in bases.values()
        ]
    )
)
```

```text
com as notas do próprio treino:
  volume: {'logística': -0.36, 'vizinhos': -0.28, 'floresta': 4.17, 'boosting': 0.13} | log loss 0.483
com notas de fora da dobra:
  volume: {'logística': -0.96, 'vizinhos': 0.78, 'floresta': 1.7, 'boosting': 0.26} | log loss 0.427
```

Com as notas do treino, o regente deu 4,17 de volume à floresta e quase nada aos outros. Com notas honestas, dividiu melhor e fez o **menor log loss** de todos: 0,427, contra 0,496 da floresta sozinha. (O volume negativo da logística não é um castigo: dado o que os outros já dizem, ela serve de contrapeso.)

**Fora da dobra** (*out-of-fold*) quer dizer: a nota de cada linha vem de um modelo que **não a viu**, por [validação cruzada](/conceitos/validacao-cruzada). O `StackingClassifier` já faz isso sozinho.

> [!sim] Junte famílias diferentes
>
> Um linear, uma árvore e um de vizinhos erram em lugares diferentes. Três boostings com sementes trocadas erram quase iguais.

> [!nao] Empilhar antes de ter um bom modelo único
>
> O conjunto herda os defeitos de dados de todos. Pista nova rende mais, e custa um modelo só.

> [!atencao] Quem paga a conta
>
> Quatro modelos no ar são quatro treinos, quatro monitoramentos e a latência do mais lento. Num concurso, o terceiro decimal decide. Num produto, raramente. A decisão está na [prática do módulo](/conceitos/pratica-ensemble-vale-a-pena).
