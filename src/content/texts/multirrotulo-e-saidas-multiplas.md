> [!definicao]
>
> Nem toda resposta é **uma** etiqueta ou **um** número. Um ticket pode ser de cobrança **e** de acesso. Uma nota vai de 1 a 5, **em ordem**. Uma obra precisa de tijolo, cimento e areia, **juntos**. Cada caso pede um cuidado.

> [!analogia] A pizza de vários sabores
>
> “Doce ou salgada?” é uma escolha só. “O que vai em cima?” é outra coisa: queijo, tomate, manjericão, tudo junto ou nada. E os sabores **andam em turma**: onde há tomate e queijo, costuma haver manjericão. Já o tamanho é broto, média ou grande, e tem **ordem**: receber média no lugar de grande chateia menos que receber broto.

```animacao
pizza-de-varios-sabores-ml
```

## Multirrótulo e dependências entre rótulos

A resposta vira uma tabela com uma coluna de 0 e 1 por etiqueta. O jeito simples treina **um classificador por coluna**. A **cadeia** treina em fila: o segundo recebe a resposta do primeiro como pista, e assim por diante.

```py
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import train_test_split
from sklearn.multioutput import ClassifierChain, MultiOutputClassifier

rng = np.random.default_rng(36)
n = 4000
X = rng.normal(size=(n, 6))
s = lambda z: rng.random(n) < 1 / (1 + np.exp(-z))
cobranca = s(1.5 * X[:, 0] - 1)
acesso = s(1.5 * X[:, 1] - 1)
urgente = s(-2.5 + 5 * (cobranca ^ acesso))  # urgente quando é um OU outro, e não os dois
Y = np.c_[cobranca, acesso, urgente].astype(int)
A, B, YA, YB = train_test_split(X, Y, random_state=0)
print(
    "etiquetas por ticket:",
    dict(zip(*[v.tolist() for v in np.unique(Y.sum(axis=1), return_counts=True)])),
)
sep = MultiOutputClassifier(LogisticRegression()).fit(A, YA)
cad = ClassifierChain(LogisticRegression(), order=[0, 1, 2], random_state=0).fit(A, YA)
for nome, P in (("um para cada", sep.predict(B)), ("em cadeia", cad.predict(B))):
    print(
        f"{nome:13} F1 por etiqueta {f1_score(YB, P, average=None).round(2)} | todas certas ao mesmo tempo {(P == YB).all(axis=1).mean():.0%}"
    )
```

```text
etiquetas por ticket: {0: 1649, 1: 269, 2: 2044, 3: 38}
um para cada  F1 por etiqueta [0.59 0.62 0.47] | todas certas ao mesmo tempo 44%
em cadeia     F1 por etiqueta [0.59 0.61 0.59] | todas certas ao mesmo tempo 53%
```

As duas primeiras etiquetas ficam iguais. A de **urgente** sobe de 0,47 para 0,59, porque ela depende das outras duas, e só a cadeia as enxerga. A ordem da fila importa: ponha antes quem explica as demais.

Três medidas, três perguntas. O **F1 por etiqueta** mostra qual delas vai mal. O **macro** dá o mesmo valor a todas. E “todas certas ao mesmo tempo” é a mais dura: uma errada e o ticket inteiro conta como erro. Escolha um [limiar](/conceitos/limiar-e-custo-do-erro) para **cada** etiqueta, porque as raras costumam pedir um corte mais baixo.

## Classificação ordinal

Nota de 1 a 5, gravidade baixa, média ou alta: há **ordem**, e um classificador comum não sabe. Para ele, trocar 5 por 4 e trocar 5 por 1 são o mesmo erro.

Um jeito fácil: troque “qual é a nota?” por quatro perguntas de sim ou não, “é maior que 1?”, “maior que 2?”… A nota prevista é 1 mais a quantidade de “sim”.

```py
from sklearn.metrics import cohen_kappa_score, mean_absolute_error

gosto = X @ np.array([1.0, 0.8, 0.5, 0, 0, 0]) + rng.logistic(0, 0.8, n)
nota = 1 + np.digitize(gosto, [-2, -0.7, 0.4, 1.6])
A, B, a, b = train_test_split(X, nota, random_state=0)
comum = LogisticRegression().fit(A, a).predict(B)
ordinal = 1 + sum(
    LogisticRegression().fit(A, a > k).predict(B).astype(int) for k in (1, 2, 3, 4)
)
for nome, p in (("comum", comum), ("ordinal", ordinal)):
    print(
        f"{nome:8} acerto {(p == b).mean():.2f} | erro médio {mean_absolute_error(b, p):.2f} nota | errou por 3 ou mais {(np.abs(p - b) >= 3).mean():.1%} | kappa {cohen_kappa_score(b, p, weights='quadratic'):.2f}"
    )
```

```text
comum    acerto 0.43 | erro médio 0.77 nota | errou por 3 ou mais 2.7% | kappa 0.67
ordinal  acerto 0.42 | erro médio 0.72 nota | errou por 3 ou mais 1.2% | kappa 0.66
```

No acerto exato, empate. A diferença está no **tamanho** do erro: o ordinal erra por três notas ou mais em 1,2% dos casos, contra 2,7%. O kappa quase não mudou, então o ganho é modesto. Se um erro grande sai caro, ele vale.

O **kappa com peso quadrático** é a métrica usual aqui: 1 é acordo perfeito, 0 é o acaso, e um erro de três notas pesa nove vezes o de uma. No statsmodels, o `OrderedModel` faz a versão clássica, com uma reta só e vários cortes.

## Regressão com múltiplas saídas

Prever três números para o mesmo caso. Muitos modelos do scikit-learn já aceitam um `y` de várias colunas (retas, florestas, KNN). Para os que não aceitam, use `MultiOutputRegressor`, que treina um por coluna.

O cuidado é com as **regras entre as saídas**. Horas de suporte de manhã, à tarde e à noite precisam **somar** o total do dia:

```py
from sklearn.ensemble import HistGradientBoostingRegressor, RandomForestRegressor
from sklearn.multioutput import MultiOutputRegressor

total = 20 + 4 * X[:, 0] + 3 * X[:, 1] ** 2
parte = np.exp(np.c_[X[:, 2], X[:, 3], np.zeros(n)] * 0.6)
parte /= parte.sum(axis=1, keepdims=True)
Y = np.c_[parte * total[:, None] + rng.normal(0, 0.7, (n, 3))]
Y = np.c_[Y, Y.sum(axis=1)]  # manhã, tarde, noite, total
A, B, YA, YB = train_test_split(X, Y, random_state=0)
floresta = (
    RandomForestRegressor(200, min_samples_leaf=3, n_jobs=4, random_state=0)
    .fit(A, YA)
    .predict(B)
)
sep = MultiOutputRegressor(HistGradientBoostingRegressor(random_state=0)).fit(A, YA).predict(B)
for nome, P in (("uma floresta para as 4", floresta), ("um boosting por saída", sep)):
    fura = np.abs(P[:, :3].sum(axis=1) - P[:, 3])
    print(
        f"{nome:22} erro por saída {np.abs(P - YB).mean(axis=0).round(2)} | soma x total: fura {fura.mean():.2f} h, no pior caso {fura.max():.1f}"
    )
```

```text
uma floresta para as 4 erro por saída [0.82 0.82 0.75 1.39] | soma x total: fura 0.00 h, no pior caso 0.0
um boosting por saída  erro por saída [0.69 0.67 0.68 1.1 ] | soma x total: fura 0.65 h, no pior caso 5.3
```

O boosting separado **erra menos** em cada saída. Mas as partes não fecham com o total, e num caso a diferença passa de 5 horas. A floresta tira médias de dias reais, em que a soma sempre fechava, e por isso a dela também fecha. Outra saída é prever só as partes e **somar**: o total deixa de ser um modelo.

> [!sim] Olhe quais etiquetas aparecem juntas
>
> Uma tabela de “quando há A, quantas vezes há B?” custa uma linha e diz se vale a pena usar cadeia.

> [!nao] Usar softmax em multirrótulo
>
> O softmax faz as chances **somarem 1**, como se só uma pudesse vencer. Em multirrótulo, cada etiqueta tem a sua sigmoide.

> [!atencao] Nem sempre junto é melhor
>
> Um modelo separado para cada saída é mais fácil de testar, corrigir e trocar. Junte só quando a ligação entre elas trouxer acerto ou quando uma regra tiver de ser respeitada.
