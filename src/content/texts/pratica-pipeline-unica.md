> [!definicao]
>
> Nesta prática, você monta **um único** pipeline para números e categorias e o submete ao que a produção faz de pior: um campo **vazio** e uma categoria **que ninguém viu**.

> [!analogia] A marmita completa
>
> Arroz, feijão, salada e carne, cada um no **seu** compartimento, numa caixa só. Você pega uma coisa e leva tudo. E, se hoje não tem salada? A marmita **continua fechando**, e ninguém fica sem almoço.

```animacao
marmita-completa-ml
```

## O desafio

Monte uma única pipeline para texto categórico e números. Faça uma previsão com campo nulo e categoria inédita.

## 1. Os dados

```py marmita.py
import numpy as np, pandas as pd

rng = np.random.default_rng(23)
n = 5000
X = pd.DataFrame({
    "canal": rng.choice(["chat", "email", "telefone", "fax"], n, p=[.5, .34, .15, .01]),
    "plano": rng.choice(["grátis", "pro", "gigante"], n, p=[.6, .3, .1]),
    "tamanho_texto": rng.lognormal(4.5, 0.8, n).round(),
    "chamados_30d": rng.poisson(3, n).astype(float),
})
nota = (-2.6 + 1.2 * (X["canal"] == "telefone") + 1.0 * (X["plano"] == "gigante")
        + 0.35 * X["chamados_30d"] - 0.3 * (np.log(X["tamanho_texto"]) - 4.5))
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)

X.loc[rng.random(n) < 0.08, "chamados_30d"] = np.nan      # já há vazio no treino
X.loc[rng.random(n) < 0.03, "canal"] = None
print(X.head(3))
print("urgentes:", y.mean().round(3))
```

```text
   canal   plano  tamanho_texto  chamados_30d
0  email  grátis          106.0           1.0
1  email     pro          107.0           3.0
2   chat  grátis           99.0           1.0
urgentes: 0.252
```

## 2. O pipeline

Cada decisão do módulo aparece numa linha:

```py marmita.py
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler

categorias = make_pipeline(
    SimpleImputer(strategy="constant", fill_value="desconhecido"),
    OneHotEncoder(handle_unknown="infrequent_if_exist", min_frequency=0.02),
)
contagens = make_pipeline(
    SimpleImputer(strategy="median", add_indicator=True), StandardScaler()
)
textos = make_pipeline(
    SimpleImputer(strategy="median"),
    FunctionTransformer(np.log1p, feature_names_out="one-to-one"),
    StandardScaler(),
)

preparo = ColumnTransformer(
    [
        ("cat", categorias, ["canal", "plano"]),
        ("cont", contagens, ["chamados_30d"]),
        ("texto", textos, ["tamanho_texto"]),
    ]
)
modelo = make_pipeline(preparo, LogisticRegression())
```

O `min_frequency=0.02` junta os canais com menos de 2% num grupo “raros”. O `fax` vai para lá, e o canal inédito também irá.

## 3. Treinar e avaliar

```py marmita.py
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.model_selection import train_test_split

Xa, Xb, ya, yb = train_test_split(X, y, test_size=0.25, random_state=0, stratify=y)
modelo.fit(Xa, ya)
p = modelo.predict_proba(Xb)[:, 1]
print("AUC:", round(roc_auc_score(yb, p), 3))
print(
    "log loss:",
    round(log_loss(yb, p), 3),
    "| dizendo sempre a média:",
    round(log_loss(yb, np.full(len(yb), ya.mean())), 3),
)
print("colunas:", *modelo[:-1].get_feature_names_out(), sep="\n  ")
```

```text
AUC: 0.722
log loss: 0.501 | dizendo sempre a média: 0.564
colunas:
  cat__canal_chat
  cat__canal_desconhecido
  cat__canal_email
  cat__canal_telefone
  cat__canal_infrequent_sklearn
  cat__plano_gigante
  cat__plano_grátis
  cat__plano_pro
  cont__chamados_30d
  cont__missingindicator_chamados_30d
  texto__tamanho_texto
```

## 4. O imprevisto

Uma linha por vez, como chegaria de uma API:

```py marmita.py
def prever(**campos):
    linha = pd.DataFrame([campos], columns=X.columns).astype(X.dtypes)   # mesmas colunas e tipos
    return modelo.predict_proba(linha)[0, 1]

normal = dict(canal="chat", plano="pro", tamanho_texto=90, chamados_30d=3)
casos = {
    "tudo preenchido":        normal,
    "chamados_30d vazio":     normal | {"chamados_30d": None},
    "canal inédito":          normal | {"canal": "whatsapp"},
    "vazio e inédito juntos": normal | {"canal": "whatsapp", "chamados_30d": None},
    "quase nada preenchido":  dict(plano="pro"),
}
for nome, campos in casos.items():
    print(f"{nome:<24}{prever(**campos):.3f}")
```

```text
tudo preenchido         0.180
chamados_30d vazio      0.204
canal inédito           0.093
vazio e inédito juntos  0.107
quase nada preenchido   0.286
```

Nenhum erro, e todas as respostas são probabilidades. O operador `|` junta dois dicionários, e o da direita vence.

## 5. Salvar, carregar e transformar em teste

```py marmita.py
import joblib
joblib.dump(modelo, "modelo.joblib")
de_volta = joblib.load("modelo.joblib")
assert np.array_equal(modelo.predict_proba(Xb), de_volta.predict_proba(Xb))

for campos in casos.values():
    assert 0 <= prever(**campos) <= 1
print("o arquivo carregado prevê igual, e os 5 casos passam")
```

```text
o arquivo carregado prevê igual, e os 5 casos passam
```

## O que concluir

- O objeto salvo leva junto a mediana, a lista de canais, as escalas e os pesos. Quem o carrega não precisa reescrever nada.
- O vazio e o inédito foram decididos **antes**, no pipeline. Em produção, não há improviso.
- “Desconhecido” (veio vazio) e “raro” (veio algo novo) são casos **diferentes**, e o modelo os trata em colunas separadas.

## Limitação

O modelo respondeu com “quase nada preenchido”, e respondeu com a **mesma cara** de quem sabe. A probabilidade não avisa que três dos quatro campos eram palpite. Além disso, o grupo “raros” foi treinado só com `fax`, poucas dezenas de casos. Não há razão para `whatsapp` se comportar como `fax`. Pior: neste mundo inventado, `fax` e `chat` têm o **mesmo** risco. A queda de 0,180 para 0,093 veio só do acaso de poucos exemplos. O sistema precisa contar quantos pedidos chegam assim e alertar quando passar do comum.

## Vá além

1. Devolva, junto com a previsão, a lista de campos que foram preenchidos.
2. Recuse a previsão quando mais da metade dos campos faltar.
3. Troque a regressão por `HistGradientBoostingClassifier`, que aceita vazio nos números sem preencher. O que sobra do preparo?

> [!atencao] O tipo também é um imprevisto
>
> Em JSON, alguém mandará `"3"` com aspas onde havia 3. O pipeline não protege de tudo. Coloque uma conferência de [contrato](/conceitos/contratos-de-dados-com-pandera) **antes** dele, com uma mensagem de erro que o outro lado entenda.
