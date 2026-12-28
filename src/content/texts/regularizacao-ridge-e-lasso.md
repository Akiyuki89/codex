> [!definicao]
>
> **Regularizar** é cobrar uma **multa** por pesos grandes. O modelo passa a equilibrar duas vontades: errar pouco **e** ter pesos pequenos. Ele perde um pouco no treino e costuma ganhar em dados novos.

> [!analogia] O carrinho da feira
>
> Com dinheiro à vontade, você enche o carrinho de coisas de que nem precisa. Com o **dinheiro contado**, há dois jeitos de economizar. Um é levar **menos de cada coisa**: meio quilo em vez de um. É o **Ridge**. O outro é **cortar itens** e levar só o que importa. É o **Lasso**.

```animacao
carrinho-da-feira-ml
```

## Por que cobrar pelos pesos

Com muitas pistas e poucos exemplos, a reta usa cada pista para explicar um pedaço do **acaso**. Os pesos ficam enormes, uns contra os outros. A multa muda o que o modelo tenta diminuir:

```text
sem multa:   erro
Ridge:       erro + alpha × Σ peso²       (L2)
Lasso:       erro + alpha × Σ |peso|      (L1)
```

`alpha` é o **preço**. Zero é de graça, a reta comum. Muito alto, todos os pesos vão para perto de zero, e o modelo só responde a média.

## Ridge e contração L2

Vamos criar 40 pistas, das quais só **5 importam**, e apenas 60 exemplos:

```py
import numpy as np
from sklearn.linear_model import ElasticNetCV, LassoCV, LinearRegression, Ridge, RidgeCV
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

rng = np.random.default_rng(3)
verdade = np.zeros(40)
verdade[:5] = [4, -3, 2, 2, -1]
X = rng.normal(size=(1060, 40))
y = X @ verdade + rng.normal(0, 3, 1060)
Xa, ya, Xt, yt = X[:60], y[:60], X[60:], y[60:]  # 60 para treinar, 1000 para testar

print("alpha   tamanho dos pesos   erro no treino   erro no teste")
for alpha in (0.001, 1, 10, 100, 1000):
    m = make_pipeline(StandardScaler(), Ridge(alpha=alpha)).fit(Xa, ya)
    print(
        f"{alpha:<7} {np.linalg.norm(m[-1].coef_):>10.2f} {mean_absolute_error(ya, m.predict(Xa)):>18.2f} {mean_absolute_error(yt, m.predict(Xt)):>15.2f}"
    )
```

```text
alpha   tamanho dos pesos   erro no treino   erro no teste
0.001         6.86               1.22            3.93
1             6.47               1.22            3.83
10            5.14               1.55            3.58
100           2.56               3.22            4.17
1000          0.51               5.29            5.15
```

Siga as colunas. Os pesos só **encolhem**. O erro no treino só **sobe**. E o erro no teste **desce e depois sobe**: existe um preço bom no meio. O Ridge encolhe todo mundo, mas quase nunca zera alguém.

## Lasso e esparsidade L1

A multa do Lasso é o valor **sem o sinal**. Ela cobra o mesmo por centavo, até o último. Então, uma pista que ajuda pouco não paga a própria multa e vai a **zero** exato. Um modelo com muitos zeros é chamado de **esparso**.

Os que terminam em `CV` testam vários preços por [validação cruzada](/conceitos/validacao-cruzada) e ficam com o melhor:

```py
modelos = {
    "sem multa": LinearRegression(),
    "Ridge": RidgeCV(alphas=np.logspace(-2, 3, 30)),
    "Lasso": LassoCV(cv=5, random_state=0),
    "Elastic Net": ElasticNetCV(l1_ratio=[0.2, 0.5, 0.8], cv=5, random_state=0),
}
print("modelo        erro no teste   pistas usadas   das 5 certas")
for nome, m in modelos.items():
    c = make_pipeline(StandardScaler(), m).fit(Xa, ya)
    usadas = np.flatnonzero(c[-1].coef_)
    print(
        f"{nome:13} {mean_absolute_error(yt, c.predict(Xt)):>9.2f} {len(usadas):>14} {(usadas < 5).sum():>14}"
    )
```

```text
modelo        erro no teste   pistas usadas   das 5 certas
sem multa          3.93             40              5
Ridge              3.58             40              5
Lasso              2.82             19              5
Elastic Net        2.91             22              5
```

O Lasso ficou com 19 pistas das 40, e as **5 certas** estão entre elas. As outras 14 entraram por coincidência: com 60 exemplos, o acaso também parece ajudar. Mesmo assim, foi o menor erro, porque este mundo **é** esparso, com poucas pistas que importam. Se todas ajudassem um pouco, o Ridge tenderia a ganhar.

## Elastic Net e escolha da penalidade

Quando duas pistas são quase iguais, o Lasso costuma ficar com **uma** e largar a outra, meio por acaso. O **Elastic Net** cobra as duas multas ao mesmo tempo, e o grupo de parecidas tende a entrar junto:

```py
uso = rng.normal(size=200)
gemeas = np.column_stack(
    [uso + rng.normal(0, 0.05, 200), uso + rng.normal(0, 0.05, 200), rng.normal(size=(200, 1))]
)
alvo = 3 * uso + rng.normal(0, 1, 200)
from sklearn.linear_model import ElasticNet, Lasso

print("Lasso:      ", Lasso(alpha=0.3).fit(gemeas, alvo).coef_.round(2))
print("Elastic Net:", ElasticNet(alpha=0.3, l1_ratio=0.5).fit(gemeas, alvo).coef_.round(2))
```

```text
Lasso:       [1.06 1.5  0.  ]
Elastic Net: [1.25 1.26 0.04]
```

| Situação | Comece por |
| --- | --- |
| Muitas pistas, e todas devem ajudar um pouco | Ridge |
| Você suspeita que poucas importam, ou quer um modelo enxuto | Lasso |
| Grupos de pistas parecidas | Elastic Net |

> [!sim] Padronize antes
>
> A multa olha o tamanho do peso. Uma pista em reais tem peso mil vezes maior que a mesma em milhares de reais, e pagaria mais só pela unidade. Ponha o `StandardScaler` na mesma [pipeline](/conceitos/pipeline-do-scikit-learn).

> [!nao] Ler o Lasso como lista do que causa
>
> Ele escolheu pistas que **ajudam a prever nesta amostra**. Com outra amostra, pode escolher outras.

> [!atencao] O mesmo preço com três nomes
>
> No Ridge e no Lasso, `alpha` maior é multa **maior**. Na regressão logística, versões antigas usavam `C`, que é o contrário: `C` maior é multa **menor**. Desde o scikit-learn 1.10, ela também usa `alpha`. Ao copiar código da internet, confira qual dos dois está ali.
