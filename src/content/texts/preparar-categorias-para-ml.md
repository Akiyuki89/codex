> [!definicao]
>
> **Codificar categorias** é trocar nomes, como “chat” ou “e-mail”, por números, **sem inventar** uma relação que não existe entre eles.

> [!analogia] O painel de interruptores
>
> Um corredor com quatro salas tem **quatro interruptores**. Para dizer “estou na sala 3”, acende-se o terceiro, e os outros ficam apagados. Se houvesse um botão giratório de 1 a 4, alguém acharia que a sala 4 é o **dobro** da sala 2. Interruptor não tem maior nem menor.

```animacao
painel-de-interruptores-ml
```

## One-hot e ordinais

**One-hot** é o painel: uma coluna para cada valor possível.

```py
import numpy as np, pandas as pd
from sklearn.preprocessing import OneHotEncoder, OrdinalEncoder

d = pd.DataFrame({"canal": ["chat", "email", "chat", "telefone"],
                  "porte": ["médio", "pequeno", "grande", "pequeno"]})
oh = OneHotEncoder(sparse_output=False).fit(d[["canal"]])
print(oh.get_feature_names_out().tolist())
print(oh.transform(d[["canal"]]))
```

```text
['canal_chat', 'canal_email', 'canal_telefone']
[[1. 0. 0.]
 [0. 1. 0.]
 [1. 0. 0.]
 [0. 0. 1.]]
```

**Ordinal** usa um número só, e a **ordem** precisa existir. Diga qual é, porque o padrão é a ordem alfabética:

```py
certo = OrdinalEncoder(categories=[["pequeno", "médio", "grande"]])
print("com a ordem:  ", certo.fit_transform(d[["porte"]]).ravel())
print("sem informar: ", OrdinalEncoder().fit_transform(d[["porte"]]).ravel())
```

```text
com a ordem:   [1. 0. 2. 0.]
sem informar:  [1. 2. 0. 2.]
```

Sem informar, “grande” virou 0 e “pequeno” virou 2.

| Situação | Use |
| --- | --- |
| Poucos valores, sem ordem | One-hot |
| Ordem de verdade | Ordinal |
| Árvores com poucas categorias | Ordinal também costuma funcionar |
| Centenas de valores | Hashing, target encoding ou suporte nativo do boosting |

## Categorias desconhecidas e hashing

Em produção, vai chegar um canal que não existia. Sem preparo, o programa **quebra**:

```py
oh.transform(pd.DataFrame({"canal": ["whatsapp"]}))
```

```text
ValueError: Found unknown categories ['whatsapp'] in column 0 during transform
```

Duas saídas no próprio `OneHotEncoder`:

```py
canais = pd.DataFrame({"canal": ["chat"] * 50 + ["email"] * 40 + ["fax"] * 2 + ["carta"]})
novo = pd.DataFrame({"canal": ["whatsapp"]})

ignora = OneHotEncoder(handle_unknown="ignore", sparse_output=False).fit(canais)
raras = OneHotEncoder(
    handle_unknown="infrequent_if_exist", min_frequency=5, sparse_output=False
).fit(canais)
print("ignora:", ignora.transform(novo))
print("raras: ", raras.transform(novo), raras.get_feature_names_out().tolist())
```

```text
ignora: [[0. 0. 0. 0.]]
raras:  [[0. 0. 1.]] ['canal_chat', 'canal_email', 'canal_infrequent_sklearn']
```

Na primeira, todos os interruptores ficam **apagados**. Na segunda, os valores raros foram juntados num interruptor “outros”, e o desconhecido cai nele. Costuma ser melhor: o modelo **aprendeu** o que fazer com “outros”.

**Hashing** serve quando há milhares de valores, ou quando a lista cresce todo dia. Uma conta fixa manda cada nome para uma de N posições. Não há lista para guardar, e nada é desconhecido:

```py
from sklearn.feature_extraction import FeatureHasher
h = FeatureHasher(n_features=8, input_type="string", alternate_sign=False)
print(h.transform([["conta=acme"], ["conta=zeta"], ["conta=nunca-vista"]]).toarray().astype(int))
```

```text
[[0 0 0 0 0 0 1 0]
 [0 1 0 0 0 0 0 0]
 [0 0 0 0 0 1 0 0]]
```

O preço: dois nomes podem cair na **mesma** posição (uma *colisão*), e não dá para voltar do número ao nome. Mais posições, menos colisões.

## Target encoding com previsões fora da dobra

Para uma coluna com centenas de contas, uma ideia tentadora é trocar cada conta pela **média do alvo** dela: “a `acme` tem 30% de urgentes, então vira 0,30”. Uma coluna só, cheia de informação.

E cheia de **perigo**. Uma conta com um chamado só, que foi urgente, vira 1,00. O número **é a resposta** daquela linha.

A solução é calcular a média **fora da dobra**: divide-se o treino em partes, e cada linha recebe a média calculada nas **outras** partes. O `TargetEncoder` faz isso no `fit_transform`, e ainda puxa as contas pequenas para a média geral.

```py
from sklearn.preprocessing import TargetEncoder
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score

rng = np.random.default_rng(4)
conta = rng.integers(0, 1500, 4000).astype(str)       # poucas linhas por conta
y = rng.integers(0, 2, 4000)                          # sorteado: a conta não diz nada
X = pd.DataFrame({"conta": conta})
Xa, Xb, ya, yb = X[:3000], X[3000:], y[:3000], y[3000:]

media = pd.Series(ya).groupby(Xa["conta"].to_numpy()).mean()
ingenuo = lambda d: d["conta"].map(media).fillna(ya.mean()).to_frame()
te = TargetEncoder(cv=5)
for nome, a, b in (("média ingênua", ingenuo(Xa), ingenuo(Xb)),
                   ("fora da dobra", te.fit_transform(Xa, ya), te.transform(Xb))):
    m = LogisticRegression().fit(np.asarray(a), ya)
    auc = lambda Z, y: roc_auc_score(y, m.predict_proba(np.asarray(Z))[:, 1])
    print(f"{nome}: AUC no treino {auc(a, ya):.2f} | em dados novos {auc(b, yb):.2f}")
```

```text
média ingênua: AUC no treino 0.87 | em dados novos 0.47
fora da dobra: AUC no treino 0.50 | em dados novos 0.47
```

As respostas foram **sorteadas**, então o certo é 0,50. A média ingênua fez o modelo acreditar, no treino, que tinha achado algo enorme.

> [!nao] Chamar fit e depois transform no treino
>
> No `TargetEncoder`, `fit(X).transform(X)` **não é** igual a `fit_transform(X)`. Só o segundo faz a conta fora da dobra. Dentro de um [pipeline](/conceitos/pipeline-do-scikit-learn), o certo é chamado sozinho.

> [!atencao] Categoria com nome de número
>
> Código de loja, CEP e tipo 1, 2, 3 chegam como números, e o modelo faz conta com eles. Pergunte: “faz sentido tirar a média disto?”. Se não faz, é categoria. Converta para texto na leitura do arquivo.
