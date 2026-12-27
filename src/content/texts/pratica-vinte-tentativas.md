> [!definicao]
>
> Nesta prática, você combina **20 tentativas**, registra **todas**, escolhe pela **validação**, congela a decisão por escrito e só então abre o **teste**, uma única vez.

> [!analogia] O provador da loja
>
> “Vou provar **no máximo 20** peças e comprar uma.” Sem esse combinado, você fica até a loja fechar. Você anota cada peça e escolhe no espelho do **provador**, que tem luz boa e emagrece um pouco. A verdade aparece em **casa**, no espelho do corredor. Se você levasse tudo para casa e escolhesse lá, o espelho de casa viraria só mais um provador.

```animacao
provador-de-roupas-ml
```

## O desafio

Fixe 20 tentativas, registre todas e escolha na validação. Use o teste reservado apenas depois de congelar as decisões.

## 1. O contrato, antes de tudo

```py vinte.py
import datetime, json
import numpy as np
from sklearn.model_selection import train_test_split

CONTRATO = {
    "tentativas": 20,
    "metrica": "log loss, menor é melhor",
    "dobras": 4,
    "semente": 28,
    "regra": "menor média na validação cruzada; empate até 0,002 fica com a menor árvore",
}
print(json.dumps(CONTRATO, ensure_ascii=False, indent=1))

rng = np.random.default_rng(28)
n = 3000
X = rng.normal(size=(n, 12))
z = 1.2 * X[:, 0] * X[:, 1] + 0.9 * X[:, 2] + 0.6 * np.sin(2 * X[:, 3]) - 0.3
y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
Xd, X_teste, yd, y_teste = train_test_split(X, y, test_size=1000, stratify=y, random_state=28)
print("para trabalhar:", Xd.shape, "| no envelope:", X_teste.shape)
```

```text
{
 "tentativas": 20,
 "metrica": "log loss, menor é melhor",
 "dobras": 4,
 "semente": 28,
 "regra": "menor média na validação cruzada; empate até 0,002 fica com a menor árvore"
}
para trabalhar: (2000, 12) | no envelope: (1000, 12)
```

O que não estiver no contrato vira discussão depois. O empate, por exemplo: decidido antes, é regra. Depois, é preferência.

## 2. As vinte, todas anotadas

```py vinte.py
import pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.model_selection import StratifiedKFold, cross_val_score

cv = StratifiedKFold(CONTRATO["dobras"], shuffle=True, random_state=28)
sorteio = np.random.default_rng(CONTRATO["semente"])
with open("diario.jsonl", "w") as f:
    for i in range(1, CONTRATO["tentativas"] + 1):
        cfg = {
            "learning_rate": round(float(10 ** sorteio.uniform(-2, 0)), 4),
            "max_leaf_nodes": int(sorteio.integers(3, 40)),
            "min_samples_leaf": int(sorteio.integers(5, 80)),
            "max_iter": int(sorteio.integers(40, 250)),
        }
        m = HistGradientBoostingClassifier(**cfg, early_stopping=False, random_state=0)
        notas = -cross_val_score(m, Xd, yd, cv=cv, scoring="neg_log_loss")
        f.write(
            json.dumps(
                {
                    "n": i,
                    "quando": str(datetime.date.today()),
                    **cfg,
                    "media": round(notas.mean(), 4),
                    "desvio": round(notas.std(), 4),
                }
            )
            + "\n"
        )

diario = pd.read_json("diario.jsonl", lines=True)
print(
    diario.drop(columns="quando")
    .sort_values("media")
    .iloc[[0, 1, 2, 3, 9, 18, 19]]
    .to_string(index=False)
)
```

```text
 n  learning_rate  max_leaf_nodes  min_samples_leaf  max_iter  media  desvio
 3         0.0456              15                70        98 0.5885  0.0171
10         0.1608              11                33        57 0.5959  0.0249
17         0.0184              23                77       175 0.5988  0.0149
 8         0.1755              22                76        43 0.5992  0.0158
14         0.0475               6                46        70 0.6107  0.0109
12         0.8701              13                67       246 2.0033  0.0858
16         0.7735              22                38       181 2.1056  0.1703
```

A tabela traz as quatro melhores, a do meio e as duas piores. O arquivo guarda **todas**.

## 3. Escolher e congelar

```py vinte.py
melhor = diario["media"].min()
empatadas = diario[diario["media"] <= melhor + 0.002]
escolhida = empatadas.sort_values("max_leaf_nodes").iloc[0]
config = {
    k: (float(escolhida[k]) if k == "learning_rate" else int(escolhida[k]))
    for k in ("learning_rate", "max_leaf_nodes", "min_samples_leaf", "max_iter")
}
decisao = {
    "tentativa": int(escolhida["n"]),
    "config": config,
    "validacao": float(escolhida["media"]),
    "empatadas": len(empatadas),
}
open("decisao.json", "w").write(json.dumps(decisao, indent=1))
print(decisao)
```

```text
{'tentativa': 3, 'config': {'learning_rate': 0.0456, 'max_leaf_nodes': 15, 'min_samples_leaf': 70, 'max_iter': 98}, 'validacao': 0.5885, 'empatadas': 1}
```

Com `decisao.json` gravado (e no Git, num projeto de verdade), a escolha tem data. Ninguém pode trocá-la depois de ver o teste sem deixar rastro.

## 4. Abrir o envelope

```py vinte.py
from sklearn.metrics import log_loss

final = HistGradientBoostingClassifier(
    **decisao["config"], early_stopping=False, random_state=0
).fit(Xd, yd)
p = final.predict_proba(X_teste)[:, 1]
perdas = -(y_teste * np.log(p) + (1 - y_teste) * np.log(1 - p))
r = np.random.default_rng(0)
margem = np.percentile(
    [perdas[r.integers(0, 1000, 1000)].mean() for _ in range(2000)], [2.5, 97.5]
)
print(
    f"validação da escolhida: {decisao['validacao']:.3f} | teste: {log_loss(y_teste, p):.3f}, margem de {margem[0]:.3f} a {margem[1]:.3f}"
)
print(f"sempre a média: {log_loss(y_teste, np.full(1000, yd.mean())):.3f}")
```

```text
validação da escolhida: 0.589 | teste: 0.600, margem de 0.574 a 0.626
sempre a média: 0.686
```

O teste deu 0,600 contra 0,589 na validação. Piorou um pouco, e a margem cobre os dois números. Não é defeito: a vencedora foi escolhida por ter ido bem **naquelas** dobras, e parte disso era sorte. O número que vai para o relatório é o do **teste**, com a margem.

## 5. E se a escolha tivesse sido no teste?

Só para aprender, **depois** de tudo encerrado:

```py vinte.py
nt = []
for _, t in diario.iterrows():
    cfg = {
        "learning_rate": t["learning_rate"],
        **{k: int(t[k]) for k in ("max_leaf_nodes", "min_samples_leaf", "max_iter")},
    }
    nt.append(
        log_loss(
            y_teste,
            HistGradientBoostingClassifier(**cfg, early_stopping=False, random_state=0)
            .fit(Xd, yd)
            .predict_proba(X_teste),
        )
    )
print(f"melhor das 20 no teste: {min(nt):.3f} (tentativa {int(np.argmin(nt)) + 1})")
print(
    "ordem parecida nas duas réguas?",
    round(diario["media"].corr(pd.Series(nt), method="spearman"), 2),
)
```

```text
melhor das 20 no teste: 0.600 (tentativa 3)
ordem parecida nas duas réguas? 0.91
```

## O que concluir

- A pior configuração tem log loss de 2,1, bem **pior que não ter modelo**. A escolha dos botões importa, e a taxa alta demais foi a culpada nas duas últimas.
- As quatro primeiras ficaram dentro de 0,011, menos que o desvio entre as dobras. Não diga que a tentativa 3 é “a melhor”, e sim que é a **escolhida pela regra**.
- As duas réguas concordam bastante na ordem, e a escolhida também foi a melhor no teste. Desta vez, a sorte ajudou. O método não dependia disso.
- O diário vale tanto quanto o modelo: ele mostra que houve 20 tentativas, e não uma genial.

## Limitação

O teste tem mil casos e **uma** separação, então a própria nota final tem margem larga. O sorteio de configurações usou faixas que escolhemos por experiência, e o ótimo pode estar fora delas. E o passo 5 gastou o teste: a partir de agora, ele não serve mais para medir nada neste problema.

## Vá além

1. Troque o sorteio pelo Optuna, com as mesmas 20 tentativas. Valeu a troca?
2. Repita tudo com cinco sementes no contrato. A configuração vencedora é a mesma?
3. Leve o diário para o [MLflow](/conceitos/rastrear-experimentos-com-mlflow) e veja os mesmos dados numa tela.

> [!atencao] Quebrou a regra? Escreva
>
> Acontece: o teste foi aberto antes da hora, ou alguém rodou mais dez tentativas. Anote no relatório. Um resultado com o defeito declarado ainda serve. Um com o defeito escondido, não.
