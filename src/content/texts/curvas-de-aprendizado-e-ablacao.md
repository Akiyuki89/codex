> [!definicao]
>
> São três exames de **diagnóstico**: a **curva de aprendizado** (e se eu tivesse mais dados?), a **ablação** (e se eu tirasse esta peça?) e a **estabilidade** (e em outro mês, em outro grupo?). Cada resposta aponta um remédio diferente.

> [!analogia] A barraca de camping
>
> A barraca está de pé, com doze estacas. Todas são **necessárias**? Tire uma. Nada mudou: ela só pesava na mochila. Tire outra, e a lona **desaba**: essa fica. Agora sopre um vento **de outro lado**. Uma barraca que só fica de pé com vento do norte não serve, por mais bonita que esteja na foto.

```animacao
barraca-de-camping-ml
```

## Curvas de aprendizado e validação

Treine com 100 exemplos, 300, 1.000… e desenhe as duas notas, treino e validação:

```py
import numpy as np, pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import StratifiedKFold, learning_curve, validation_curve

rng = np.random.default_rng(30)
n = 5000
X = pd.DataFrame(rng.normal(size=(n, 8)), columns=[f"p{i}" for i in range(8)])
z = 2 * X["p0"] * X["p1"] + X["p2"] + 0.5 * X["p3"]
y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
cv = StratifiedKFold(5, shuffle=True, random_state=0)
for nome, m in {
    "logística": LogisticRegression(),
    "floresta": RandomForestClassifier(100, min_samples_leaf=5, n_jobs=4, random_state=0),
}.items():
    tam, tr, va = learning_curve(
        m,
        X,
        y,
        train_sizes=[100, 300, 1000, 4000],
        cv=cv,
        scoring="roc_auc",
        shuffle=True,
        random_state=0,
    )
    print(f"{nome}:")
    print("  exemplos ", *(f"{t:>6}" for t in tam))
    print("  treino   ", *(f"{v:>6.3f}" for v in tr.mean(axis=1)))
    print("  validação", *(f"{v:>6.3f}" for v in va.mean(axis=1)))
```

```text
logística:
  exemplos     100    300   1000   4000
  treino     0.731  0.730  0.713  0.712
  validação  0.675  0.697  0.706  0.711
floresta:
  exemplos     100    300   1000   4000
  treino     0.976  0.983  0.987  0.986
  validação  0.669  0.711  0.765  0.801
```

- **Logística:** as duas notas se encontraram cedo e **pararam**. Mais dados não vão ajudar. Ela é simples demais para o problema: falta pista, ou outro modelo.
- **Floresta:** a validação **ainda sobe** com 4.000, e o treino está bem acima. Mais dados devem ajudar.

| Treino e validação | Diagnóstico | Tente |
| --- | --- | --- |
| Baixas e juntas | Modelo simplório (*viés*) | Pistas novas, modelo mais flexível |
| Longe uma da outra, validação subindo | Falta de dados (*variância*) | Mais dados, mais regularização |
| Altas e juntas | Está bom | Parar |

A **curva de validação** é prima dela: fixa os dados e gira **um botão**:

```py
folhas = [1, 5, 20, 80, 320]
tr, va = validation_curve(
    RandomForestClassifier(100, n_jobs=4, random_state=0),
    X[:2000],
    y[:2000],
    param_name="min_samples_leaf",
    param_range=folhas,
    cv=cv,
    scoring="roc_auc",
)
print("folha mínima", *(f"{f:>6}" for f in folhas))
print("treino      ", *(f"{v:>6.3f}" for v in tr.mean(axis=1)))
print("validação   ", *(f"{v:>6.3f}" for v in va.mean(axis=1)))
```

```text
folha mínima      1      5     20     80    320
treino        1.000  0.985  0.880  0.786  0.732
validação     0.791  0.791  0.772  0.742  0.713
```

## Ablação por componente

**Ablação** é tirar **uma** peça, manter todo o resto e medir. A peça pode ser um grupo de pistas, um passo do preparo ou um modelo do conjunto:

```py
from sklearn.model_selection import cross_val_score
from sklearn.model_selection import RepeatedStratifiedKFold

rep = RepeatedStratifiedKFold(n_splits=5, n_repeats=2, random_state=0)
f = lambda cols: cross_val_score(
    RandomForestClassifier(100, min_samples_leaf=5, n_jobs=4, random_state=0),
    X[cols],
    y,
    cv=rep,
    scoring="roc_auc",
)
cheia = f(list(X.columns))
print(f"completo: {cheia.mean():.3f}")
for nome, fora in {
    "sem a dupla p0 e p1": ["p0", "p1"],
    "sem p3": ["p3"],
    "sem p4 a p7": ["p4", "p5", "p6", "p7"],
}.items():
    d = f([c for c in X.columns if c not in fora]) - cheia
    print(f"{nome:20} {d.mean():+.3f} (piorou em {(d < 0).sum()} de {len(d)} dobras)")
```

```text
completo: 0.800
sem a dupla p0 e p1  -0.104 (piorou em 10 de 10 dobras)
sem p3               -0.004 (piorou em 6 de 10 dobras)
sem p4 a p7          +0.016 (piorou em 0 de 10 dobras)
```

Três respostas. Sem a dupla, o modelo desaba: ela carrega o problema. Sem `p3`, a queda é pequena e aparece em 6 de 10 dobras: pouco para ter certeza. E sem as quatro últimas, ele **melhora** em todas. Eram puro acaso, e a floresta perdia tempo com elas.

Tire **uma de cada vez** a partir do completo. Tirar três coisas juntas e ver piorar não diz qual delas fazia falta. O passo a passo está na [prática de ablação](/conceitos/pratica-ablacao-de-atributos).

## Estabilidade em períodos e grupos

Uma média pode esconder um mês desastroso. Vamos simular dois modelos em doze meses, com um atributo que **deixa de funcionar** no mês 9:

```py
from sklearn.metrics import roc_auc_score

mes = np.repeat(np.arange(1, 13), 800)
m_ = len(mes)
firme = rng.normal(size=m_)
moda = rng.normal(size=m_)
yy = (
    rng.random(m_) < 1 / (1 + np.exp(-(1.0 * firme + np.where(mes < 9, 1.6, 0) * moda)))
).astype(int)
T = np.column_stack([firme, moda])
tr = mes <= 4
A = LogisticRegression().fit(T[tr], yy[tr])
B = LogisticRegression().fit(T[tr][:, :1], yy[tr])
linha = lambda p: [round(roc_auc_score(yy[mes == k], p[mes == k]), 2) for k in range(5, 13)]
a, b = linha(A.predict_proba(T)[:, 1]), linha(B.predict_proba(T[:, :1])[:, 1])
print("mês:            ", *(f"{k:>5}" for k in range(5, 13)))
print(
    "com a pista moda", *(f"{v:>5}" for v in a), f"| média {np.mean(a):.2f}, pior mês {min(a)}"
)
print(
    "sem a pista moda", *(f"{v:>5}" for v in b), f"| média {np.mean(b):.2f}, pior mês {min(b)}"
)
```

```text
mês:                 5     6     7     8     9    10    11    12
com a pista moda  0.85  0.86  0.85  0.84  0.62  0.64  0.59  0.63 | média 0.73, pior mês 0.59
sem a pista moda  0.68  0.71  0.67  0.66  0.73  0.74  0.74  0.72 | média 0.71, pior mês 0.66
```

Pela média, o primeiro modelo ganha: 0,73 contra 0,71. Só que ele cai para 0,59 quando a moda acaba, e **fica** lá. O segundo nunca passa de 0,74 e nunca desce de 0,66. Se você olhasse só até o mês 8, escolheria o primeiro sem pensar. Para decidir, veja também o **pior** período e pergunte se a pista tem motivo para durar.

> [!sim] Faça a curva de aprendizado antes de pedir mais dados
>
> Rotular custa caro. Se a validação já está plana, o dinheiro vai render mais em outro lugar.

> [!nao] Tirar conclusões do ponto mais alto da curva
>
> Num sobe e desce de milésimos, o pico é acaso. Procure a **forma**, e não o vencedor.

> [!atencao] Ablação também simplifica
>
> Sistemas de ML só crescem: cada pista entrou um dia e ninguém tira. Uma vez por trimestre, faça a ablação e **remova** o que não faz falta. Menos coisa para quebrar às três da manhã.
