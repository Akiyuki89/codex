> [!definicao]
>
> Uma **referência** (*baseline*) é o resultado de um palpite **muito simples**: a média, a classe mais comum ou uma regra de uma linha. Ela é a altura mínima do salto. Um modelo que não passa dela não tem por que existir.

> [!analogia] O tio do bolão
>
> No bolão da firma, o tio marca **1 a 0 para o time da casa** em todos os jogos. Não vê futebol, não lê notícia. Se o primo, com planilha e três sites de estatística, fizer **menos pontos que o tio**, a planilha não valeu o sábado. E, sem o tio, o primo diria “fiz 40 pontos!”, e ninguém saberia se isso é muito.

```animacao
bolao-do-tio-ml
```

## Média, mediana e classe majoritária

Você precisa chutar **um número só** para o tempo de resposta de um chamado. Qual? Depende de como o erro é cobrado:

```py
import numpy as np

minutos = np.array([5, 6, 6, 7, 8, 9, 120])  # um chamado demorou demais
for nome, chute in [("média", minutos.mean()), ("mediana", np.median(minutos))]:
    erro = minutos - chute
    print(
        f"{nome:8} chuta {chute:5.1f} | erro médio {np.abs(erro).mean():5.1f} | erro ao quadrado {(erro**2).mean():6.0f}"
    )
```

```text
média    chuta  23.0 | erro médio  27.7 | erro ao quadrado   1570
mediana  chuta   7.0 | erro médio  17.1 | erro ao quadrado   1826
```

- A **mediana** é o valor do meio da fila. Ela vence quando o erro conta **em minutos**.
- A **média** foi puxada pelo chamado de 120. Ela vence quando o erro conta **ao quadrado**, porque aí o erro gigante pesa muito.

Para categorias, o palpite fixo é a **classe majoritária**: a que mais aparece. Se 9 em cada 10 chamados são comuns, responda “comum” sempre e acerte 90%.

## DummyClassifier e DummyRegressor

O scikit-learn traz esses palpites prontos, com a mesma cara de um modelo de verdade. *Dummy* quer dizer boneco, manequim:

```py
from sklearn.dummy import DummyClassifier, DummyRegressor
from sklearn.metrics import accuracy_score, recall_score

rng = np.random.default_rng(19)
X = rng.normal(size=(1000, 3))  # o boneco nem olha para X
urgente = (rng.random(1000) < 0.08).astype(int)

for jeito in ("most_frequent", "stratified"):
    p = DummyClassifier(strategy=jeito, random_state=0).fit(X, urgente).predict(X)
    print(
        f"{jeito:14} acerto {accuracy_score(urgente, p):.3f} | urgentes achados {recall_score(urgente, p):.3f}"
    )

print(
    "regressor:",
    DummyRegressor(strategy="median").fit(minutos.reshape(-1, 1), minutos).predict([[0], [99]]),
)
```

```text
most_frequent  acerto 0.910 | urgentes achados 0.000
stratified     acerto 0.838 | urgentes achados 0.144
regressor: [7. 7.]
```

O `most_frequent` responde sempre a classe comum. O `stratified` sorteia na proporção vista no treino.

Olhe a armadilha: o primeiro acerta mais de 90% e **não acha nenhum urgente**. Se alguém apresentar um modelo com “92% de acerto”, pergunte quanto faz o boneco.

| Estratégia | O que chuta | Quando comparar |
| --- | --- | --- |
| `most_frequent` | A classe mais comum | Acurácia |
| `prior` | A classe comum, com a proporção como probabilidade | Log loss, Brier |
| `stratified` | Sorteio na proporção | Recall e precisão |
| `mean` e `median` | Um número fixo | Erro ao quadrado e erro absoluto |

## Regra simples do produto

O boneco é o piso. O adversário de verdade é a regra que a equipe **já usa**, ou escreveria hoje: “conta sem acesso há 10 dias está em risco”.

```py
dias_sem_usar = rng.integers(0, 30, 1000)
risco = 1 / (1 + np.exp(-(dias_sem_usar - 14) / 4))
parou = (rng.random(1000) < risco).astype(int)

regra = (dias_sem_usar >= 10).astype(int)
boneco = np.full(1000, int(parou.mean() > 0.5))
print(
    "boneco:",
    round(accuracy_score(parou, boneco), 3),
    "| regra:",
    round(accuracy_score(parou, regra), 3),
)
```

```text
boneco: 0.514 | regra: 0.779
```

Uma linha de `if`, sem treino, sem servidor e que qualquer pessoa entende. O modelo precisa ganhar **dela**, e por uma folga que pague o trabalho de mantê-lo.

> [!sim] Meça as referências antes de treinar
>
> Boneco e regra, na mesma validação e com a mesma métrica do modelo. Anote os dois números no topo do caderno.

> [!nao] Escolher um boneco fraco de propósito
>
> Comparar com o sorteio quando a equipe já tem uma regra boa é ganhar do time reserva.

> [!atencao] Séries têm o seu próprio tio
>
> Em previsão no tempo, a média é uma referência fraca. O palpite a vencer é “igual à semana passada, na mesma hora”, e ele é bem mais difícil de bater do que parece. Está em [modelos de previsão](/conceitos/modelos-de-previsao-temporal).
