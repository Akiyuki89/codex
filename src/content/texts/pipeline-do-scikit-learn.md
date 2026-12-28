> [!definicao]
>
> Um **pipeline** (linha de montagem) é um objeto que junta **preparo e modelo**, em ordem. Você chama `fit` uma vez, e ele treina tudo. Chama `predict`, e o dado novo passa pelos **mesmos** passos.

> [!analogia] O lava-rápido
>
> O carro entra, e a sequência é sempre igual: água, sabão, escova, secagem. O carro do prefeito e o seu passam pela **mesma** ordem. Se cada funcionário lavasse do seu jeito, um esqueceria o sabão na sexta-feira. E a regulagem das escovas foi feita **antes** de abrir, e não a cada carro.

```animacao
lava-rapido-ml
```

## fit, transform e fit_transform

Quase tudo no scikit-learn segue o mesmo trio:

| Método | Faz | Onde usar |
| --- | --- | --- |
| `fit` | **Aprende** e guarda: a média, a lista de categorias, os pesos | Treino |
| `transform` | **Aplica** o que foi guardado | Validação, teste, produção |
| `fit_transform` | Os dois, de uma vez | Treino |

```py
import numpy as np
from sklearn.preprocessing import StandardScaler

treino, novo = np.array([[10.0], [20], [30]]), np.array([[40.0]])
esc = StandardScaler()
print("treino:", esc.fit_transform(treino).ravel().round(2))
print("aprendeu:", esc.mean_, esc.scale_.round(2))
print("novo, com transform:", esc.transform(novo).ravel().round(2))
print("novo, com fit_transform (errado):", StandardScaler().fit_transform(novo).ravel())
```

```text
treino: [-1.22  0.    1.22]
aprendeu: [20.] [8.16]
novo, com transform: [2.45]
novo, com fit_transform (errado): [0.]
```

O último caso é o erro clássico. Com `fit_transform` no dado novo, a média passou a ser a dele mesmo, e **qualquer** valor vira zero.

O sublinhado no fim de `mean_` é um costume da biblioteca: marca o que foi **aprendido**.

## ColumnTransformer e Pipeline

Cada tipo de coluna pede um tratamento. O **ColumnTransformer** divide, trata e junta. O **Pipeline** encadeia:

```py
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

rng = np.random.default_rng(1)
n = 1000
X = pd.DataFrame({"idade_dias": rng.integers(1, 900, n).astype(float),
                  "acessos": rng.poisson(20, n).astype(float),
                  "plano": rng.choice(["grátis", "pro"], n)})
y = rng.random(n) < 1 / (1 + np.exp(0.2 * (X["acessos"] - 20) + (X["plano"] == "pro")))
X.loc[rng.random(n) < 0.1, "acessos"] = np.nan

preparo = make_column_transformer(
    (make_pipeline(SimpleImputer(strategy="median"), StandardScaler()), ["idade_dias", "acessos"]),
    (OneHotEncoder(handle_unknown="ignore"), ["plano"]),
)
modelo = make_pipeline(preparo, LogisticRegression())
modelo.fit(X[:800], y[:800])
print("acerto em dados novos:", round(modelo.score(X[800:], y[800:]), 3))
print("colunas que o modelo vê:", *modelo[:-1].get_feature_names_out(), sep="\n  ")
```

```text
acerto em dados novos: 0.72
colunas que o modelo vê:
  pipeline__idade_dias
  pipeline__acessos
  onehotencoder__plano_grátis
  onehotencoder__plano_pro
```

O nome antes dos dois traços diz por qual caminho a coluna passou. Colunas que você **não** cita são descartadas. Para mantê-las, use `remainder="passthrough"`.

Dá para mexer em qualquer peça pelo nome, com **dois sublinhados** entre os níveis:

```py
modelo.set_params(logisticregression__alpha=10.0)
print(modelo[-1])
```

```text
LogisticRegression(alpha=10.0)
```

É assim que uma [busca de hiperparâmetros](/conceitos/busca-de-hiperparametros) ajusta o preparo e o modelo juntos.

## Ajuste dentro de cada dobra

Na [validação cruzada](/conceitos/validacao-cruzada), os dados são divididos em partes, as **dobras**. Em cada rodada, uma fica de fora para testar. Se você escalar **antes** de dividir, a média já viu a parte de teste.

Passe o **pipeline inteiro** para a validação, e ele refaz o `fit` do preparo em cada rodada, só com as partes de treino. Vamos espiar:

```py
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.model_selection import cross_val_score

class Espiao(TransformerMixin, BaseEstimator):
    def fit(self, X, y=None):
        self.visto_ = len(X)
        print("fit do preparo com", len(X), "linhas")
        return self
    def transform(self, X):
        return X

notas = cross_val_score(make_pipeline(Espiao(), modelo), X, y, cv=5)
print("notas:", notas.round(2), "| média:", notas.mean().round(3))
```

```text
fit do preparo com 800 linhas
fit do preparo com 800 linhas
fit do preparo com 800 linhas
fit do preparo com 800 linhas
fit do preparo com 800 linhas
notas: [0.76 0.7  0.69 0.64 0.71] | média: 0.697
```

Cinco ajustes, cada um com 800 das 1.000 linhas. As 200 de fora nunca participaram.

> [!sim] Salve o pipeline inteiro
>
> Um arquivo só, com o preparo e o modelo. Quem só salva o modelo terá de reescrever o preparo em produção, e a cópia nunca fica igual.

> [!nao] Preparar no pandas, fora do pipeline
>
> Contas que não aprendem nada, como dividir duas colunas, podem ficar fora. Tudo o que usa média, lista de valores ou o alvo fica **dentro**.

> [!atencao] O pipeline recebe a tabela crua
>
> Escreva a frase “o modelo recebe exatamente as colunas que a API recebe”. Se ela for verdade, metade das diferenças entre laboratório e produção deixa de existir.
