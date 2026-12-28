> [!definicao]
>
> Um **resultado** tem três partes: a **métrica** em dados que o modelo não viu, uma olhada nos **erros individuais** e o **registro** do que foi feito. Se faltar uma delas, você tem um palpite sobre o seu modelo.

> [!analogia] A ficha do salão
>
> Você amou a cor do cabelo. Dois meses depois, volta e pede “igual”. Se a cabeleireira anotou “tinta 7.1, água 20, 35 minutos”, sai igual. Se ela só lembra que “ficou lindo”, é loteria. E a boa cabeleireira não anota só a mistura: escreve também “**puxou para o laranja na nuca**”.

```animacao
ficha-do-salao-ml
```

## Métrica na validação

Vamos prever quais chamados vão **estourar o prazo**. Um quarto deles fica separado e só entra na hora de medir:

```py
import numpy as np, pandas as pd
from sklearn.dummy import DummyClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss, roc_auc_score
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(7)
n = 2000
d = pd.DataFrame(
    {"fila": rng.poisson(8, n), "trocas": rng.poisson(1.2, n), "noite": rng.integers(0, 2, n)}
)
nota = -3.2 + 0.18 * d["fila"] + 0.7 * d["trocas"] + 2.5 * d["noite"] * (d["fila"] > 10)
d["estourou"] = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)

treino, valid = train_test_split(d, test_size=0.25, random_state=0, stratify=d["estourou"])
pistas = ["fila", "trocas", "noite"]
modelos = {
    "boneco": DummyClassifier(strategy="prior"),
    "logística": LogisticRegression(alpha=1.0),
}
for nome, m in modelos.items():
    p = m.fit(treino[pistas], treino["estourou"]).predict_proba(valid[pistas])[:, 1]
    print(
        f"{nome:10} log loss {log_loss(valid['estourou'], p):.3f} | AUC {roc_auc_score(valid['estourou'], p):.3f}"
    )
```

```text
boneco     log loss 0.652 | AUC 0.500
logística  log loss 0.526 | AUC 0.783
```

O **log loss** cobra caro por certeza errada: menor é melhor. A **AUC** mede se os casos ruins ficam no alto da fila: 0,5 é sorteio, 1 é perfeito. O modelo ganhou do boneco nas duas.

## Inspeção de erros individuais

A métrica diz **quanto** se erra. Para saber **em quê**, leia casos. Comece pelos erros mais **confiantes**:

```py
v = valid.assign(p=p.round(2))
v["surpresa"] = (v["estourou"] - v["p"]).abs()
print(v.sort_values("surpresa", ascending=False).head(8).to_string())
```

```text
      fila  trocas  noite  estourou     p  surpresa
1182     2       1      1         1  0.10      0.90
568      4       0      1         1  0.10      0.90
1647     4       1      0         1  0.10      0.90
1993     7       0      0         1  0.12      0.88
287      7       0      0         1  0.12      0.88
1699     5       0      1         1  0.12      0.88
1718     3       2      0         1  0.13      0.87
573      5       1      0         1  0.13      0.87
```

Estes parecem **azar**: fila curta, poucas trocas, e estourou mesmo assim. Nem todo erro tem lição. Então, mude a pergunta. A noite aparece bastante na lista. Será que o modelo erra a mão em algum **grupo**? Compare o previsto com o real:

```py
v["fila_cheia"] = v["fila"] > 10
print(
    v.groupby(["noite", "fila_cheia"])
    .agg(casos=("p", "size"), previsto=("p", "mean"), real=("estourou", "mean"))
    .round(2)
)
```

```text
                  casos  previsto  real
noite fila_cheia                       
0     False         187      0.23  0.26
      True           48      0.53  0.40
1     False         219      0.35  0.33
      True           46      0.64  0.85
```

Achamos. Com fila cheia **à noite**, estoura bem mais do que o modelo diz. Com fila cheia **de dia**, estoura menos. O modelo soma o efeito da noite com o da fila, e o mundo os **combina**. A próxima ideia nasceu de olhar erros, e não de trocar de algoritmo:

```py
for t in (treino, valid):
    t["noite_cheia"] = t["noite"] * (t["fila"] > 10)
novas = pistas + ["noite_cheia"]
p2 = (
    LogisticRegression(alpha=1.0)
    .fit(treino[novas], treino["estourou"])
    .predict_proba(valid[novas])[:, 1]
)
print(
    "com a pista nova: log loss",
    round(log_loss(valid["estourou"], p2), 3),
    "| AUC",
    round(roc_auc_score(valid["estourou"], p2), 3),
)
```

```text
com a pista nova: log loss 0.509 | AUC 0.796
```

## Registro das configurações

Uma linha por tentativa, num arquivo que só cresce:

```py registro.py
import datetime, hashlib, json, sklearn

def registrar(nome, config, metricas, obs, arquivo="tentativas.jsonl"):
    impressao = hashlib.sha256(pd.util.hash_pandas_object(d).values.tobytes()).hexdigest()[:8]
    linha = {
        "dia": str(datetime.date.today()),
        "nome": nome,
        "dados": impressao,
        "semente": 0,
        "sklearn": sklearn.__version__,
        "config": config,
        "metricas": metricas,
        "obs": obs,
    }
    with open(arquivo, "a") as f:
        f.write(json.dumps(linha, ensure_ascii=False) + "\n")

registrar(
    "logística",
    {"alpha": 1.0, "pistas": pistas},
    {"log_loss": round(log_loss(valid["estourou"], p), 3)},
    "erra à noite com fila cheia",
)
registrar(
    "logística + interação",
    {"alpha": 1.0, "pistas": novas},
    {"log_loss": round(log_loss(valid["estourou"], p2), 3)},
    "corrigiu a noite",
)
print(
    pd.read_json("tentativas.jsonl", lines=True)[
        ["nome", "dados", "sklearn", "metricas", "obs"]
    ].to_string()
)
```

```text
                    nome     dados sklearn             metricas                          obs
0              logística  d3f6bf9f  1.10.0  {'log_loss': 0.526}  erra à noite com fila cheia
1  logística + interação  d3f6bf9f  1.10.0  {'log_loss': 0.509}             corrigiu a noite
```

O campo `dados` é uma **impressão digital** da tabela. Se ela mudar, você saberá que as notas não se comparam.

| Anote | Porque |
| --- | --- |
| Dados e separação | Outra validação dá outra nota |
| Configuração e semente | Para repetir |
| Versões | Uma biblioteca nova pode mudar o padrão |
| O que você viu nos erros | É daí que sai a próxima ideia |

Quando as tentativas passarem de algumas dezenas, vale uma ferramenta, como o [MLflow](/conceitos/rastrear-experimentos-com-mlflow).

> [!sim] Escreva a hipótese antes de rodar
>
> “Acho que a noite com fila cheia explica os erros.” Depois, anote se era verdade. É o que separa experimento de tentativa e erro.

> [!nao] Olhar os erros do teste
>
> Se você usa os erros do teste para ter ideias, ele virou validação. Leia os da validação e deixe o teste fechado.

> [!atencao] Leia também os acertos confiantes
>
> Às vezes, o modelo acerta pelo motivo errado, como um campo preenchido só depois do estouro. Um acerto fácil demais num caso difícil é o primeiro sinal de [vazamento](/conceitos/vazamento-de-dados-em-ml).
