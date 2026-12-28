> [!definicao]
>
> **Validação cruzada** (*cross-validation*) é repetir treino e validação **várias vezes**, trocando qual pedaço dos dados fica de fora. Cada exemplo é validado **uma vez**, por um modelo que não o viu.

> [!analogia] O rodízio do goleiro
>
> Na pelada, ninguém quer o gol. Então, **rodízio**: cada um fica dez minutos. No fim, todo mundo jogou **e** todo mundo defendeu. Se só o Zé tivesse ido para o gol, você não saberia se o time é bom ou se o **Zé** é que estava num dia ruim.

```animacao
rodizio-do-goleiro-ml
```

## KFold e StratifiedKFold

Divida os dados em *k* partes, as **dobras** (*folds*). Com cinco, são cinco rodadas:

```text
rodada 1:  [VALIDA] [treina] [treina] [treina] [treina]   → nota 1
rodada 2:  [treina] [VALIDA] [treina] [treina] [treina]   → nota 2
   …
rodada 5:  [treina] [treina] [treina] [treina] [VALIDA]   → nota 5
```

Por que não uma separação só? Porque ela depende da sorte. Veja vinte separações diferentes contra a média de cinco dobras:

```py
import numpy as np
from sklearn.datasets import make_classification
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.model_selection import KFold, StratifiedKFold, cross_val_score, train_test_split

X, y = make_classification(
    300, n_features=10, n_informative=4, weights=[0.9], flip_y=0.05, random_state=28
)
m = LogisticRegression()
uma, cinco = [], []
for s in range(20):
    Xa, Xv, ya, yv = train_test_split(X, y, test_size=0.2, random_state=s, stratify=y)
    uma.append(roc_auc_score(yv, m.fit(Xa, ya).predict_proba(Xv)[:, 1]))
    cinco.append(
        cross_val_score(
            m, X, y, cv=StratifiedKFold(5, shuffle=True, random_state=s), scoring="roc_auc"
        ).mean()
    )
print(
    f"uma separação: de {min(uma):.2f} a {max(uma):.2f} | média de 5 dobras: de {min(cinco):.2f} a {max(cinco):.2f}"
)
```

```text
uma separação: de 0.41 a 0.89 | média de 5 dobras: de 0.65 a 0.72
```

Com uma separação, você podia anunciar qualquer nota daquela faixa, só trocando a semente.

A **estratificada** cuida para que cada dobra tenha a mesma proporção de classes. Com classe rara, faz diferença:

```py
for nome, cv in (
    ("KFold", KFold(10, shuffle=True, random_state=0)),
    ("Stratified", StratifiedKFold(10, shuffle=True, random_state=0)),
):
    print(f"{nome:11} raros por dobra:", [int(y[v].sum()) for _, v in cv.split(X, y)])
```

```text
KFold       raros por dobra: [8, 2, 4, 4, 2, 4, 1, 9, 3, 4]
Stratified  raros por dobra: [4, 4, 4, 4, 4, 4, 4, 4, 4, 5]
```

Em classificação, quando você passa só `cv=5`, o scikit-learn já usa a estratificada, **sem embaralhar**. Se o arquivo está ordenado, embaralhe.

## GroupKFold e TimeSeriesSplit

O sorteio supõe linhas **independentes**. Dois casos comuns quebram isso:

- **Várias linhas da mesma conta.** Se umas treinam e outras validam, o modelo reconhece a conta. O `GroupKFold` põe a conta inteira de um lado só.
- **Tempo.** Treinar em março e validar em janeiro é usar o futuro. O `TimeSeriesSplit` sempre treina no passado e valida no trecho seguinte.

```py
from sklearn.model_selection import GroupKFold, TimeSeriesSplit

conta = np.array(["ana", "ana", "bia", "bia", "caio", "caio", "davi", "davi"])
for t, v in GroupKFold(4).split(conta, groups=conta):
    print("grupo | valida:", *sorted(set(conta[v])), "| treina:", *sorted(set(conta[t])))
for t, v in TimeSeriesSplit(n_splits=3, test_size=2, gap=1).split(np.arange(10)):
    print("tempo | treina dias", f"{t[0]}–{t[-1]}", "| valida dias", v.tolist())
```

```text
grupo | valida: davi | treina: ana bia caio
grupo | valida: caio | treina: ana bia davi
grupo | valida: bia | treina: ana caio davi
grupo | valida: ana | treina: bia caio davi
tempo | treina dias 0–2 | valida dias [4, 5]
tempo | treina dias 0–4 | valida dias [6, 7]
tempo | treina dias 0–6 | valida dias [8, 9]
```

O `gap=1` deixa um dia de folga entre os dois. Se o seu rótulo leva 14 dias para ficar pronto, o gap é 14. Está em [validação temporal](/conceitos/validacao-temporal).

| Seus dados | Use |
| --- | --- |
| Linhas independentes, classificação | `StratifiedKFold(shuffle=True)` |
| Várias linhas por pessoa ou conta | `GroupKFold` ou `StratifiedGroupKFold` |
| Datas, e o uso é prever o futuro | `TimeSeriesSplit` com `gap` |

## Validação aninhada

Você testa 50 configurações com validação cruzada e fica com a melhor: 0,84. É essa a nota do modelo? **Não.** Ela é a maior de 50 notas, e a maior tem um tanto de sorte.

A **validação aninhada** usa dois rodízios. O de **dentro** escolhe a configuração. O de **fora** mede, com dados que não participaram da escolha. Num conjunto pequeno em que as pistas são **puro acaso**, e a nota honesta é 0,50:

```py
from sklearn.model_selection import GridSearchCV
from sklearn.svm import SVC

grade = {"C": [0.01, 0.1, 1, 10, 100], "gamma": [0.001, 0.01, 0.1, 1, 10]}
vaidosa, honesta = [], []
for s in range(40):
    r = np.random.default_rng(s)
    Xz, yz = r.normal(size=(60, 10)), r.permutation([0, 1] * 30)
    dentro, fora = StratifiedKFold(5, shuffle=True, random_state=s), StratifiedKFold(
        5, shuffle=True, random_state=100 + s
    )
    busca = GridSearchCV(SVC(), grade, cv=dentro).fit(Xz, yz)
    vaidosa.append(busca.best_score_)
    honesta.append(
        cross_val_score(GridSearchCV(SVC(), grade, cv=dentro), Xz, yz, cv=fora).mean()
    )
print(
    f"melhor nota da busca: {np.mean(vaidosa):.2f} | nota aninhada: {np.mean(honesta):.2f} | verdade: 0.50"
)
```

```text
melhor nota da busca: 0.59 | nota aninhada: 0.51 | verdade: 0.50
```

A busca “achou” um padrão no sorteio. A aninhada não caiu nessa.

Ela custa caro: aqui, 5 × 25 × 5 treinos. Vale a pena com **poucos dados**. Com muitos, separe um teste e pronto.

> [!sim] Ponha todo o preparo dentro da pipeline
>
> A escala, o preenchimento e a seleção de pistas precisam ser refeitos **em cada dobra**. Fora dela, viram [vazamento](/conceitos/vazamento-de-dados-em-ml).

> [!nao] Relatar só a média
>
> “0,78, com dobras de 0,65 a 0,88” é outra informação. Mostre as cinco notas.

> [!atencao] Qual dos cinco modelos eu uso?
>
> Nenhum. Eles serviram para **medir a receita**. Escolhida a receita, treine de novo com todos os dados de treino. É o que o `GridSearchCV` faz no fim, com `refit=True`.
