> [!definicao]
>
> **Escolher** é decidir entre qualidade, **latência** (quanto demora para responder) e **custo**, com regras combinadas antes, e deixar tudo **escrito**, incluindo os limites.

> [!analogia] Comprar um celular
>
> Um tem a melhor câmera e custa os olhos da cara. Outro é barato, e a bateria dura dois dias. Um terceiro é **mais caro e pior** que o segundo em tudo: esse sai da lista na hora. Entre os que ficam, não há “o melhor”. Há o melhor **para você**, que tira fotos do trabalho e tem R$ 1.500. E trocar o que está no seu bolso só vale se a diferença pagar a mudança.

```animacao
escolher-o-celular-ml
```

## Fronteira entre qualidade, latência e custo

Meça todos nas mesmas condições. Um modelo está **dominado** se outro é igual ou melhor em **tudo** e melhor em alguma coisa. Os que não estão dominados formam a **fronteira**:

```py
import pickle, time
import numpy as np, pandas as pd
from sklearn.ensemble import (
    ExtraTreesClassifier,
    HistGradientBoostingClassifier,
    RandomForestClassifier,
)
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss
from sklearn.neighbors import KNeighborsClassifier

rng = np.random.default_rng(30)
n = 16000
X = rng.normal(size=(n, 15))
z = 1.2 * X[:, 0] * X[:, 1] + X[:, 2] - 0.8 * (X[:, 3] > 1) + 0.6 * X[:, 4]
y = (rng.random(n) < 1 / (1 + np.exp(-z))).astype(int)
Xa, ya, Xv, yv, Xt, yt = X[:8000], y[:8000], X[8000:12000], y[8000:12000], X[12000:], y[12000:]
modelos = {
    "logística": LogisticRegression(),
    "vizinhos": KNeighborsClassifier(50),
    "boosting pequeno": HistGradientBoostingClassifier(
        max_iter=60, max_leaf_nodes=6, learning_rate=0.15, random_state=0
    ),
    "boosting grande": HistGradientBoostingClassifier(
        max_iter=500, max_leaf_nodes=6, learning_rate=0.04, random_state=0, early_stopping=False
    ),
    "floresta": RandomForestClassifier(300, min_samples_leaf=3, random_state=0),
    "extra trees": ExtraTreesClassifier(300, min_samples_leaf=3, random_state=0),
}

def ms(m, vezes=15):
    t = []
    for _ in range(vezes):
        i = time.perf_counter()
        m.predict_proba(Xv[:1])
        t.append(time.perf_counter() - i)
    return np.median(t) * 1000

r = pd.DataFrame(
    [
        {
            "modelo": k,
            "log loss": log_loss(yv, m.fit(Xa, ya).predict_proba(Xv)),
            "1 linha (ms)": ms(m),
            "MB": len(pickle.dumps(m)) / 1e6,
        }
        for k, m in modelos.items()
    ]
)
v = r[["log loss", "1 linha (ms)", "MB"]].to_numpy()
r["dominado"] = [
    any((v[j] <= v[i]).all() and (v[j] < v[i]).any() for j in range(len(v)))
    for i in range(len(v))
]
print(r.round({"log loss": 3, "1 linha (ms)": 2, "MB": 2}).to_string(index=False))
```

```text
          modelo  log loss  1 linha (ms)     MB  dominado
       logística     0.590          0.08   0.00     False
        vizinhos     0.579          0.87   1.23      True
boosting pequeno     0.571          0.81   0.08     False
 boosting grande     0.545          7.49   0.39     False
        floresta     0.574         11.27  60.71      True
     extra trees     0.585         12.53 107.03      True
```

Vizinhos, floresta e extra trees perdem em **tudo** para o boosting pequeno: fora. (No tempo, vizinhos e boosting pequeno ficam colados. Em outra execução, os vizinhos foram um pouco mais rápidos e escaparam do corte. Diferença desse tamanho é empate.) Sobram três, e a escolha entre eles é uma troca de verdade. O boosting grande ganha 0,026 e demora várias vezes mais que o pequeno (os tempos variam a cada máquina). Numa rotina da madrugada, alguns milissegundos não são nada. Numa tela que chama o modelo cem vezes, o usuário já sente.

Para escolher entre os que ficaram, transforme os limites do produto em regras: “responder em até 5 ms”, “caber em 50 MB”. Entre os que passam, fique com o de melhor qualidade. É mais honesto que inventar uma nota única com pesos.

## Modelo candidato e atual

Quase sempre já existe algo no ar: um modelo velho ou uma [regra](/conceitos/baseline-em-ml). Ele é o **atual** (*champion*), e o novo é o **candidato** (*challenger*). O ônus da prova é do candidato, porque trocar tem risco.

```py
atual, candidato = modelos["logística"], modelos["boosting pequeno"]
perda = lambda m: -np.log(
    np.where(yt == 1, m.predict_proba(Xt)[:, 1], m.predict_proba(Xt)[:, 0])
)
d = perda(atual) - perda(candidato)
s = np.random.default_rng(0)
margem = np.percentile(
    [d[s.integers(0, len(d), len(d))].mean() for _ in range(2000)], [2.5, 97.5]
)
minimo = 0.010
print(
    f"ganho no teste: {d.mean():.3f}, margem de {margem[0]:.3f} a {margem[1]:.3f} | mínimo combinado: {minimo}"
)
print("decisão:", "trocar" if margem[0] > minimo else "não trocar ainda")
grupo = Xt[:, 3] > 1
print(
    "ganho por grupo:",
    {"p3 alto": round(float(d[grupo].mean()), 3), "resto": round(float(d[~grupo].mean()), 3)},
)
```

```text
ganho no teste: 0.019, margem de 0.014 a 0.024 | mínimo combinado: 0.01
decisão: trocar
ganho por grupo: {'p3 alto': 0.024, 'resto': 0.018}
```

A regra olha a **ponta de baixo** da margem, e não o meio: mesmo no cenário ruim, o ganho passa do mínimo. E ninguém pode sair muito prejudicado: confira por grupo.

Antes de trocar de vez, deixe o candidato rodar **em paralelo**, sem que a resposta dele valha. Depois, para uma fatia pequena dos usuários. Os detalhes estão em [implantar modelos](/conceitos/implantar-modelos).

## Relatório de avaliação e limitações

Um relatório curto, de uma página, vale mais que vinte gráficos. O modelo abaixo segue a ideia dos *model cards*:

```text
MODELO        risco-de-parada v7 · boosting pequeno · treinado em 03/2026
DECISÃO       escolher até 200 contas por semana para o time ligar
NÃO SERVE     para negar serviço, mudar preço ou avaliar funcionário
DADOS         contas ativas de jan/2025 a fev/2026; sem contas com menos de 30 dias
RESULTADO     log loss 0,53 no teste (atual: 0,62); acertos em 200 por semana: 148
MARGEM        ganho de 0,07 a 0,10, sorteando contas
PIOR FATIA    plano escola em janeiro e julho: metade dos avisos é alarme falso
LIMITES       supõe preço e cobrança como em 2025; não sabe de feriados
VIGIAR        média das notas por semana; refazer se a proporção de paradas passar de 12%
DONO          quem responde às dúvidas e quem desliga
VOLTAR        como religar o v6 e em quanto tempo
```

(Os números deste cartão são um **exemplo de preenchimento**, e não o resultado do código acima.)

As linhas que mais ajudam são as que ninguém gosta de escrever: **não serve**, **pior fatia** e **limites**. Um relatório sem elas é propaganda.

> [!sim] Escreva a regra de decisão antes de ver os números
>
> “Troco se o ganho mínimo for 0,010 e nenhum grupo grande piorar.” Depois, a conversa é sobre fatos.

> [!nao] Escolher pelo terceiro decimal
>
> Se a margem inclui zero, os modelos empataram. No empate, ganha o mais simples de manter.

> [!atencao] Quem está no ar também envelhece
>
> Compare os dois com dados **recentes**. A nota do atual no relatório do ano passado não vale: meça de novo, nos mesmos casos do candidato.
