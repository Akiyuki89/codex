> [!definicao]
>
> A **análise discriminante** descreve cada classe como uma **nuvem** de pontos e classifica o caso novo pela nuvem que combina mais com ele. Na **LDA** (linear), as nuvens têm a **mesma forma**. Na **QDA** (quadrática), cada uma tem a **sua**.

> [!analogia] Dois tipos de cachorro no parque
>
> Os **salsichas** são baixos e compridos. Os **galgos** são altos e finos. Você já viu dezenas de cada e guardou o “jeitão” de cada turma: o tamanho típico e **quanto varia**. Chega um cachorro novo. Você não mede uma regra: compara com as duas turmas e pensa “esse aí parece mais da turma dos salsichas”.

```animacao
caes-no-parque-ml
```

## Descrever cada classe

Compare com a [regressão logística](/conceitos/regressao-logistica). Ela só procura **a linha** que separa. A análise discriminante primeiro aprende **como é cada lado** e depois deduz a linha.

Para descrever uma nuvem, bastam:

- o **centro**: a média de cada pista;
- a **covariância**: uma tabelinha que diz o quanto a nuvem se espalha em cada direção e se ela é inclinada. É o que faz a bola virar um ovo deitado;
- a **proporção**: que fatia dos casos é daquela classe.

```py
import numpy as np
from sklearn.discriminant_analysis import (
    LinearDiscriminantAnalysis as LDA,
    QuadraticDiscriminantAnalysis as QDA,
)

rng = np.random.default_rng(21)

def turma(centro, forma, n):
    return rng.multivariate_normal(centro, forma, n)

# altura e comprimento, em cm
salsicha = turma([22, 60], [[4, 3], [3, 25]], 300)
galgo = turma([70, 75], [[16, 5], [5, 20]], 300)
X = np.vstack([salsicha, galgo])
y = np.repeat(["salsicha", "galgo"], 300)

m = LDA(store_covariance=True).fit(X, y)
print("classes:", m.classes_)
print("centros:\n", m.means_.round(1))
print("cachorro 30×62:", m.predict([[30, 62]])[0])
```

```text
classes: ['galgo' 'salsicha']
centros:
 [[70.2 75.1]
 [22.  60.1]]
cachorro 30×62: salsicha
```

## Covariância compartilhada ou por classe

Agora um caso mais difícil. Contas **normais** usam o sistema de modo parecido, numa nuvem pequena. Contas **suspeitas** estão espalhadas em volta, para todo lado:

```py
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score

def mundo(n):
    normais = rng.multivariate_normal([0, 0], [[0.5, 0], [0, 0.5]], n)
    suspeitas = rng.multivariate_normal([0.8, 0.8], [[6, 0], [0, 6]], n)
    return np.vstack([normais, suspeitas]), np.repeat([0, 1], n)

Xt, yt = mundo(5000)
print("exemplos por classe     LDA     QDA   logística")
for n in (5, 20, 200, 2000):
    notas = np.zeros(3)
    for _ in range(30):  # média de 30 sorteios de treino
        Xa, ya = mundo(n)
        notas += [
            accuracy_score(yt, m.fit(Xa, ya).predict(Xt))
            for m in (LDA(), QDA(), LogisticRegression())
        ]
    print(
        f"{n:>12}",
        *(f"{v:>13.3f}" if i == 0 else f"{v:>8.3f}" for i, v in enumerate(notas / 30)),
    )
```

```text
exemplos por classe     LDA     QDA   logística
           5         0.656    0.746    0.657
          20         0.683    0.862    0.679
         200         0.694    0.879    0.688
        2000         0.693    0.881    0.688
```

A LDA e a logística só sabem traçar uma **reta**, e reta nenhuma cerca uma nuvem no meio de outra. A QDA desenha uma **curva fechada** em volta das normais.

O preço aparece quando há muitas pistas. Cada forma de nuvem tem um número para cada **par** de pistas. Com 50 pistas, são 1.275 números **por classe** na QDA. Na LDA, os mesmos 1.275 servem para todas:

```py
def largo(n, d=50):
    a = rng.normal(0, 1, (n, d))
    b = rng.normal(0.35, 1, (n, d))
    return np.vstack([a, b]), np.repeat([0, 1], n)

Xt, yt = largo(3000)
for n in (60, 1000):
    Xa, ya = largo(n)
    print(
        f"50 pistas, {n} exemplos por classe: LDA {LDA().fit(Xa, ya).score(Xt, yt):.3f} | QDA {QDA().fit(Xa, ya).score(Xt, yt):.3f}"
    )
print(
    "LDA com encolhimento, 60 exemplos:",
    round(LDA(solver="lsqr", shrinkage="auto").fit(*largo(60)).score(Xt, yt), 3),
)
```

```text
50 pistas, 60 exemplos por classe: LDA 0.811 | QDA 0.624
50 pistas, 1000 exemplos por classe: LDA 0.888 | QDA 0.843
LDA com encolhimento, 60 exemplos: 0.861
```

O **encolhimento** (*shrinkage*) mistura a forma medida com uma forma redonda e simples. Com poucos dados e muitas pistas, ajuda bastante.

## Hipóteses sobre a distribuição

Os dois modelos supõem coisas sobre o mundo. Vale conferir:

| Eles supõem | Quando quebra | O que fazer |
| --- | --- | --- |
| Cada classe é uma nuvem em **forma de sino** | Classe em dois grupos separados, ou valores com cauda longa, como dinheiro | Log nas pistas, ou outro modelo |
| Só LDA: **mesma forma** para todas | Uma turma é muito mais espalhada | QDA |
| Poucos pontos **extremos** | Um valor absurdo puxa o centro e estica a nuvem | Tratar antes |

Quando as hipóteses valem, o resultado é ótimo com **poucos dados**: o modelo já sabe o formato e só precisa medir. Quando não valem, a logística costuma sofrer menos, porque não promete saber como é cada lado.

> [!sim] Use a LDA também como lente
>
> Ela acha as direções que mais **separam** as classes. `LDA(n_components=2).fit_transform(X, y)` faz um mapa 2D com rótulos. O [PCA](/conceitos/pca) olha só o espalhamento e ignora as classes.

> [!nao] QDA com poucos exemplos por classe
>
> Se houver menos exemplos que pistas em alguma classe, a forma da nuvem nem pode ser calculada direito.

> [!atencao] Primos próximos
>
> Se você proibir as nuvens de **inclinar**, a QDA vira o [Naive Bayes](/conceitos/naive-bayes) gaussiano: pistas independentes dentro da classe. É a mesma família, com três graus de liberdade: Naive Bayes, LDA e QDA.
