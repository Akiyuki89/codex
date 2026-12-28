> [!definicao]
>
> Há **desbalanceamento** quando uma classe é muito mais rara que a outra: 1 fraude em cada 100 compras. O modelo vê tão poucos exemplos dela que pode aprender a **ignorá-la**.

> [!analogia] O trevo de quatro folhas
>
> Peça a uma criança para achar trevos de quatro folhas num gramado. Depois de mil trevos comuns, ela passa a dizer “é comum” **sem olhar**. E acerta quase sempre! Você pode oferecer **um sorvete por trevo raro** (peso), **cortar parte do gramado** (subamostrar) ou **mostrar de novo** os raros que ela já achou (sobreamostrar). O gramado de verdade continua igual.

```animacao
trevo-de-quatro-folhas-ml
```

## Primeiro, olhe o corte

Antes de mexer nos dados, veja o que o modelo já sabe:

```py
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, precision_score, recall_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(27)
X = rng.normal(size=(40000, 6))
y = (rng.random(40000) < 1 / (1 + np.exp(-(-6.2 + X @ [1.5, 1.2, -1.0, 0.5, 0, 0])))).astype(
    int
)
Xa, Xv, ya, yv = train_test_split(X, y, test_size=0.5, stratify=y, random_state=0)
print("raros:", f"{y.mean():.1%}")

def relato(nome, p, corte):
    d = p >= corte
    print(
        f"{nome:24} corte {corte:.2f} | recall {recall_score(yv, d):.2f} | precisão {precision_score(yv, d, zero_division=0):.2f} | AP {average_precision_score(yv, p):.3f}"
    )

p = LogisticRegression().fit(Xa, ya).predict_proba(Xv)[:, 1]
relato("sem mexer em nada", p, 0.5)
relato("sem mexer em nada", p, 0.1)
```

```text
raros: 1.6%
sem mexer em nada        corte 0.50 | recall 0.11 | precisão 0.53 | AP 0.294
sem mexer em nada        corte 0.10 | recall 0.54 | precisão 0.24 | AP 0.294
```

O modelo **sabia** ordenar os casos. O corte 0,5 é que era alto demais para algo raro. Se o problema é só esse, [mude o corte](/conceitos/limiar-e-custo-do-erro) e siga em frente.

## Pesos por classe

`class_weight="balanced"` faz os erros da classe rara custarem mais, na proporção da raridade. Com 2% de raros, cada um vale cerca de 49 comuns:

```text
peso da classe = total de exemplos ÷ (número de classes × exemplos dela)
```

```py
pesado = LogisticRegression(class_weight="balanced").fit(Xa, ya).predict_proba(Xv)[:, 1]
relato("com pesos", pesado, 0.5)
igual = np.sort(pesado)[-(p >= 0.1).sum()]  # corte que avisa a mesma quantidade de gente
relato("com pesos, mesmo volume", pesado, igual)
```

```text
com pesos                corte 0.50 | recall 0.87 | precisão 0.08 | AP 0.288
com pesos, mesmo volume  corte 0.89 | recall 0.53 | precisão 0.24 | AP 0.288
```

No corte 0,5, parece mágica: o recall pula de 0,11 para 0,87. Mas ele avisou muito mais gente. Avisando a **mesma quantidade**, os pesos fazem o mesmo que o corte mais baixo já fazia. A AP, que olha a fila inteira, nem melhorou.

## Subamostragem e sobreamostragem

- **Subamostrar:** jogar fora parte dos **comuns**. Treina rápido e perde informação. É boa quando há milhões deles.
- **Sobreamostrar:** repetir os **raros**. Não perde nada, e o modelo pode decorar os repetidos.

A biblioteca `imbalanced-learn` faz as duas:

```py
from collections import Counter
from imblearn.over_sampling import SMOTE, RandomOverSampler
from imblearn.under_sampling import RandomUnderSampler

for nome, r in {
    "subamostrar": RandomUnderSampler(random_state=0),
    "sobreamostrar": RandomOverSampler(random_state=0),
    "SMOTE": SMOTE(random_state=0),
}.items():
    Xr, yr = r.fit_resample(Xa, ya)
    q = LogisticRegression().fit(Xr, yr).predict_proba(Xv)[:, 1]
    print(
        f"{nome:14} treino com {dict(sorted(Counter(yr.tolist()).items()))} | AP {average_precision_score(yv, q):.3f}"
    )
```

```text
subamostrar    treino com {0: 314, 1: 314} | AP 0.288
sobreamostrar  treino com {0: 19686, 1: 19686} | AP 0.287
SMOTE          treino com {0: 19686, 1: 19686} | AP 0.287
```

Três caminhos, e a mesma fila, igual à que já tínhamos. Para um modelo que ordena bem, reamostrar é só outro jeito de mexer no corte. A subamostragem tem um mérito: chegou ao mesmo lugar com 628 linhas.

## SMOTE apenas no treino da dobra

O **SMOTE** não repete: **inventa**. Ele pega um caso raro, escolhe um vizinho raro e cria um ponto no meio do caminho.

```text
raro A = (2, 10)    vizinho raro B = (4, 14)    sorteio 0,5  →  novo = (3, 12)
```

O erro grave é fazer isso **antes** de separar os dados. O ponto inventado leva pedaços de A e de B. Se A foi para o treino e o novo para a validação, o modelo está sendo testado em algo que **quase já viu**. Meça o estrago:

```py
from imblearn.pipeline import make_pipeline
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.neighbors import KNeighborsClassifier

cv = StratifiedKFold(5, shuffle=True, random_state=0)
peq, alvo = Xa[:6000], ya[:6000]
Xs, ys = SMOTE(random_state=0).fit_resample(peq, alvo)
errado = cross_val_score(
    KNeighborsClassifier(5), Xs, ys, cv=cv, scoring="average_precision"
).mean()
certo = cross_val_score(
    make_pipeline(SMOTE(random_state=0), KNeighborsClassifier(5)),
    peq,
    alvo,
    cv=cv,
    scoring="average_precision",
).mean()
print(f"SMOTE antes de separar: AP {errado:.3f} | SMOTE dentro de cada dobra: AP {certo:.3f}")
```

```text
SMOTE antes de separar: AP 0.965 | SMOTE dentro de cada dobra: AP 0.058
```

O primeiro número é fantasia, por dois motivos: há cópias aproximadas dos dois lados, e a validação ficou com 50% de raros, coisa que o mundo não tem. A pipeline do `imblearn` aplica o SMOTE **só no `fit`**. Na hora de prever, ele é pulado, e a validação fica com a proporção real.

| Situação | Comece por |
| --- | --- |
| O modelo ordena bem, e o corte está ruim | Mudar o corte |
| Erro na rara custa muito mais | Corte pelo custo, ou pesos |
| Milhões de comuns, treino lento | Subamostrar os comuns |
| Pouquíssimos raros, dezenas | Buscar **mais exemplos**. Nada substitui |

> [!sim] Avalie na proporção real
>
> O treino pode ser temperado. A validação e o teste, nunca: ela é o gramado de verdade.

> [!nao] Usar SMOTE com texto ou categorias
>
> “O meio do caminho” entre dois planos ou duas palavras não existe. Há variantes, como o `SMOTENC`, e o resultado precisa ser conferido.

> [!atencao] Conte os raros, não a porcentagem
>
> 1% de um milhão são 10 mil fraudes: há muito com que aprender. 10% de 200 são 20: quase nada. O que limita o modelo é a **quantidade** de raros, e não a proporção.
