> [!definicao]
>
> Neste projeto, você estima a chance de uma conta **ativa hoje** passar os **próximos 14 dias sem atividade** num sistema usado por várias empresas. Cada empresa pode revisar **20 contas por dia**. O projeto junta as etapas 1 a 5 e a 12.

> [!analogia] A dona da academia
>
> Ela conhece os alunos. Quem vinha todo dia e sumiu há **quatro** preocupa. Quem vem só aos sábados e sumiu há quatro está **normal**. Ela tem tempo para 20 ligações por dia. A escolha dos 20 é o projeto. E falta uma pergunta que muita gente esquece: a ligação **traz alguém de volta**?

```animacao
dona-da-academia-ml
```

## O que entregar

- [ ] Pipeline que vai dos eventos à lista do dia
- [ ] Comparação de quatro escolhas: sorteio, recência, logística e boosting
- [ ] API de score, com versão
- [ ] Ficha do modelo e relatório de vazamento
- [ ] Plano do experimento que mede o **efeito** da revisão

A versão mínima abaixo roda inteira num computador comum, com dados inventados.

## 1. Os eventos

Cinco empresas de tamanhos diferentes. A última tem só 15 contas, para nos obrigar a decidir o que fazer com **menos de 20** candidatas.

```py dados.py
import numpy as np, pandas as pd

rng = np.random.default_rng(100)
TAMANHO = {"acme": 600, "beta": 400, "coral": 300, "delta": 200, "eco": 15}
empresa = np.repeat(list(TAMANHO), list(TAMANHO.values()))
N, DIAS, H, VAGAS = len(empresa), 230, 14, 20
ritmo = rng.beta(1.6, 2.4, N).clip(0.05)  # chance de usar em um dia
nivel = np.ones((N, DIAS))  # 1 = normal, 0 = parou
for c in range(N):
    t = 0
    while (
        t := t + int(rng.exponential(130))
    ) < DIAS:  # esfria por uns dias, para e às vezes volta
        frio, fora = rng.integers(4, 15), int(rng.integers(20, 90))
        nivel[c, t : t + frio] = 0.35
        nivel[c, t + frio : t + frio + fora] = 0
        t += frio + fora
usou = rng.random((N, DIAS)) < ritmo[:, None] * nivel
print(f"{N} contas, {usou.sum()} dias de uso")
```

```text
1515 contas, 101796 dias de uso
```

## 2. Uma linha por conta e por dia

Uma conta é **elegível** se usou o sistema nos últimos 30 dias, contando hoje. As pistas olham para trás. O rótulo olha para os 14 dias seguintes, a partir de **amanhã**.

```py pistas.py
PISTAS = ["recencia", "dias_30", "dias_7", "semana_vs_mes", "atraso_relativo"]

def linhas(dia, uso=None):
    """A lista do dia. Só enxerga colunas até `dia`; o rótulo vem à parte."""
    uso = usou if uso is None else uso
    antes = uso[:, dia - 29 : dia + 1]
    t = pd.DataFrame(
        {
            "conta": np.arange(N),
            "empresa": empresa,
            "dia": dia,
            "recencia": antes[:, ::-1].argmax(1),
            "dias_30": antes.sum(1),
            "dias_7": antes[:, -7:].sum(1),
        }
    )
    t["semana_vs_mes"] = t["dias_7"] / 7 - t["dias_30"] / 30
    t["atraso_relativo"] = (
        t["recencia"] * t["dias_30"] / 30
    )  # sumiço comparado ao ritmo da conta
    return t[antes.any(1)]

def com_rotulo(dias):
    t = pd.concat([linhas(d) for d in dias], ignore_index=True)
    futuro = {d: ~usou[:, d + 1 : d + 1 + H].any(1) for d in dias}
    t["parou"] = [int(futuro[d][c]) for d, c in zip(t["dia"], t["conta"])]
    return t

treino = com_rotulo(range(40, 126, 5))  # último rótulo termina no dia 139
valida = com_rotulo(range(140, 161, 2))  # último rótulo termina no dia 174
teste = com_rotulo(range(175, 216))  # todo dia; último rótulo termina no dia 229
for nome, t in (("treino", treino), ("validação", valida), ("teste", teste)):
    print(
        f"{nome:<10}{len(t):>6} linhas | {t['conta'].nunique()} contas | param: {t['parou'].mean():.1%}"
    )
```

```text
treino     22605 linhas | 1513 contas | param: 20.8%
validação  13628 linhas | 1369 contas | param: 19.0%
teste      50712 linhas | 1447 contas | param: 22.2%
```

## 3. O relatório de vazamento, em forma de teste

Em vez de prometer que não há [vazamento](/conceitos/vazamento-de-dados-em-ml), prove. **Estrague o futuro** e veja se as pistas mudam:

```py vazamento.py
def teste_futuro_nao_entra():
    for dia in (60, 140, 200):
        falso = usou.copy()
        falso[:, dia + 1 :] = ~falso[:, dia + 1 :]  # inverte tudo depois de hoje
        pd.testing.assert_frame_equal(linhas(dia), linhas(dia, falso))

def teste_janelas_separadas():
    assert (
        treino["dia"].max() + H < valida["dia"].min()
        and valida["dia"].max() + H < teste["dia"].min()
    )

def teste_rotulo_maduro():
    assert teste["dia"].max() + H <= DIAS - 1

for t in (teste_futuro_nao_entra, teste_janelas_separadas, teste_rotulo_maduro):
    t()
    print("ok:", t.__name__)
```

```text
ok: teste_futuro_nao_entra
ok: teste_janelas_separadas
ok: teste_rotulo_maduro
```

## 4. As quatro escolhas

```py modelos.py
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, brier_score_loss
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

logistica = make_pipeline(StandardScaler(), LogisticRegression()).fit(
    treino[PISTAS], treino["parou"]
)
boosting = HistGradientBoostingClassifier(
    max_iter=100, learning_rate=0.05, max_leaf_nodes=15, min_samples_leaf=100, random_state=0
).fit(treino[PISTAS], treino["parou"])
taxa = treino.groupby("recencia")["parou"].mean()  # recência vira chance: a taxa do treino
sorte = np.random.default_rng(1)
ESCOLHAS = {
    "sorteio": lambda t: sorte.random(len(t)),
    "recência": lambda t: t["recencia"].map(taxa).fillna(taxa.iloc[-1]).to_numpy(),
    "logística": lambda t: logistica.predict_proba(t[PISTAS])[:, 1],
    "boosting": lambda t: boosting.predict_proba(t[PISTAS])[:, 1],
}

def top20(t, nota):
    """Marca as 20 maiores notas de cada empresa em cada dia. Empate: sorteio fixo."""
    desempate = np.random.default_rng(2).random(len(t))
    ordem = t.assign(nota=nota, d=desempate).sort_values(["nota", "d"], ascending=False)
    return (ordem.groupby(["dia", "empresa"]).cumcount() < VAGAS).reindex(t.index).to_numpy()

def placar(t, nota):
    lista = t[top20(t, nota)]
    por_fila = lista.groupby(["dia", "empresa"])["parou"].mean()
    grande = por_fila[t.groupby(["dia", "empresa"]).size() >= VAGAS]
    return {
        "precisão@20": grande.mean(),
        "AP": average_precision_score(t["parou"], nota),
        "Brier": brier_score_loss(t["parou"], nota),
    }

print("validação")
print(pd.DataFrame({n: placar(valida, f(valida)) for n, f in ESCOLHAS.items()}).T.round(3))
```

```text
validação
           precisão@20     AP  Brier
sorteio          0.182  0.187  0.336
recência         0.727  0.631  0.095
logística        0.723  0.652  0.093
boosting         0.739  0.675  0.091
```

- **Precisão@20**: das 20 revisadas, quantas iam mesmo parar. É a média por dia **e** por empresa, para a maior não mandar em tudo.
- **AP** (precisão média) avalia a fila inteira.
- **Brier** avalia se a chance é honesta. Menor é melhor.

**Dias com menos de 20 elegíveis:** a empresa revisa todas, e nenhuma escolha faz diferença. Por isso, esses dias ficam **fora** da precisão@20 e são contados à parte:

```py modelos.py
filas = teste.groupby(["empresa", "dia"]).size()
print(
    (filas < VAGAS)
    .groupby("empresa")
    .agg(["sum", "size"])
    .rename(columns={"sum": "dias com menos de 20", "size": "dias"})
    .T
)
```

```text
empresa               acme  beta  coral  delta  eco
dias com menos de 20     0     0      0      0   41
dias                    41    41     41     41   41
```

## 5. O teste, com incerteza por conta

A mesma conta aparece em dezenas de dias. Sortear **linhas** fingiria que são milhares de casos independentes. Sorteamos **contas**, e cada uma leva todos os seus dias:

```py final.py
notas = {n: f(teste) for n, f in ESCOLHAS.items()}
print(pd.DataFrame({n: placar(teste, v) for n, v in notas.items()}).T.round(3), "\n")

lugar = teste.groupby("conta").indices
contas = np.array(list(lugar))
r = np.random.default_rng(3)
difs = []
for _ in range(200):
    i = np.concatenate([lugar[c] for c in r.choice(contas, len(contas))])
    t = teste.iloc[i].reset_index(drop=True)
    p = {
        n: placar(t, notas[n][i])["precisão@20"] for n in ("recência", "logística", "boosting")
    }
    difs.append((p["logística"] - p["recência"], p["boosting"] - p["logística"]))
for nome, d in zip(("logística − recência", "boosting − logística"), np.array(difs).T):
    print(
        f"{nome}: {d.mean():+.3f} (95%: {np.quantile(d, 0.025):+.3f} a {np.quantile(d, 0.975):+.3f})"
    )
```

```text
           precisão@20     AP  Brier
sorteio          0.227  0.224  0.333
recência         0.764  0.669  0.103
logística        0.812  0.719  0.099
boosting         0.819  0.731  0.098 

logística − recência: +0.048 (95%: +0.028 a +0.071)
boosting − logística: +0.008 (95%: -0.008 a +0.021)
```

A regra e os modelos também precisam vencer **em todas as empresas**, e não só na média:

```py final.py
por = {n: teste[top20(teste, v)].groupby("empresa")["parou"].mean() for n, v in notas.items()}
print(pd.DataFrame(por).round(2))
```

```text
         sorteio  recência  logística  boosting
empresa                                        
acme        0.23      0.80       0.85      0.87
beta        0.22      0.77       0.83      0.83
coral       0.22      0.73       0.80      0.81
delta       0.23      0.75       0.77      0.77
eco         0.26      0.26       0.26      0.26
```

Agora, a pergunta que decide: o ganho se **repete** no tempo?

```py final.py
for nome, t in (("validação", valida), ("teste", teste)):
    v = {n: f(t) for n, f in ESCOLHAS.items() if n != "sorteio"}
    for ini in range(t["dia"].min(), t["dia"].max() + 1, 7 if nome == "validação" else 10):
        fatia = t["dia"].between(ini, ini + (6 if nome == "validação" else 9)).to_numpy()
        if t["dia"][fatia].nunique() < 3:
            continue
        p = {
            n: placar(t[fatia].reset_index(drop=True), x[fatia])["precisão@20"]
            for n, x in v.items()
        }
        print(
            f"{nome:<10} a partir do dia {ini}: recência {p['recência']:.2f} | logística {p['logística'] - p['recência']:+.3f} | boosting {p['boosting'] - p['recência']:+.3f}"
        )
```

```text
validação  a partir do dia 140: recência 0.73 | logística -0.016 | boosting -0.013
validação  a partir do dia 147: recência 0.70 | logística -0.017 | boosting +0.008
validação  a partir do dia 154: recência 0.75 | logística +0.012 | boosting +0.025
teste      a partir do dia 175: recência 0.70 | logística +0.056 | boosting +0.060
teste      a partir do dia 185: recência 0.77 | logística +0.060 | boosting +0.060
teste      a partir do dia 195: recência 0.79 | logística +0.062 | boosting +0.066
teste      a partir do dia 205: recência 0.79 | logística +0.019 | boosting +0.042
```

**A decisão.** Na validação, a logística **empatou** com a recência, e em alguns períodos perdeu. No teste, ganhou em todos, com intervalo longe do zero. São cerca de 5 pontos: **uma** conta certa a mais por empresa, por dia. O ganho existe e oscila bastante. O caminho prudente é publicar a **regra** e deixar a logística rodando **em paralelo**, sem ninguém agir por ela, até somar mais dois meses. O boosting não mostrou vantagem clara sobre a logística e sai da disputa.

Repare na ordem: se a escolha fosse feita só pela validação, a regra ficaria. Escolher a logística **porque** o teste gostou dela transforma o teste em validação.

## 6. A API de score

O pacote leva modelo, versão e lista de pistas. Quem decide os 20 do dia é a camada de produto.

```py api.py
import hashlib, json
from fastapi import FastAPI
from fastapi.testclient import TestClient
from pydantic import BaseModel, Field

VERSAO = "inatividade-" + hashlib.sha256(logistica[-1].coef_.round(6).tobytes()).hexdigest()[:8]

class Conta(BaseModel):
    recencia: int = Field(ge=0, le=29)
    dias_30: int = Field(ge=1, le=30)
    dias_7: int = Field(ge=0, le=7)

app = FastAPI()

@app.post("/score")
def score(c: Conta):
    t = pd.DataFrame([c.model_dump()])
    t["semana_vs_mes"] = t["dias_7"] / 7 - t["dias_30"] / 30
    t["atraso_relativo"] = t["recencia"] * t["dias_30"] / 30
    return {
        "score": round(float(logistica.predict_proba(t[PISTAS])[0, 1]), 4),
        "versao": VERSAO,
    }

api = TestClient(app)
amostra = teste.sample(50, random_state=0)
online = [
    api.post("/score", json={k: int(l[k]) for k in ("recencia", "dias_30", "dias_7")}).json()[
        "score"
    ]
    for _, l in amostra.iterrows()
]
print(
    "igual ao lote:",
    np.allclose(online, logistica.predict_proba(amostra[PISTAS])[:, 1], atol=1e-4),
)
print(
    "pedido inválido:",
    api.post("/score", json={"recencia": 99, "dias_30": 1, "dias_7": 0}).status_code,
)
```

```text
igual ao lote: True
pedido inválido: 422
```

## 7. A ficha do modelo

| Campo | Conteúdo |
| --- | --- |
| Para que serve | Ordenar contas para revisão humana, até 20 por empresa por dia |
| Para que **não** serve | Cobrar, bloquear ou mudar preço de alguém |
| Elegível | Usou nos últimos 30 dias |
| Rótulo | Nenhum uso nos 14 dias a partir de amanhã |
| Avaliação | Tabela da seção 5, com intervalo por conta |
| Onde vai mal | Contas de uso raro, em que 14 dias de silêncio são normais |
| Volta para a regra | Se a precisão@20 do mês cair abaixo da recência |

## 8. A revisão funciona?

O placar mede se a lista **acerta quem ia parar**. Não mede se a ligação **ajuda**. Para isso, sorteie: das contas da lista, metade recebe a ligação e metade espera. Quantas são necessárias? A conta de [experimentos A/B](/conceitos/experimentos-ab), com os números da lista:

```py efeito.py
p = placar(teste, notas["logística"])["precisão@20"]
for queda in (0.10, 0.05):
    n = 16 * p * (1 - p) / queda**2
    print(f"para enxergar uma queda de {p:.0%} para {p - queda:.0%}: {n:.0f} contas em cada grupo")
```

```text
para enxergar uma queda de 81% para 71%: 244 contas em cada grupo
para enxergar uma queda de 81% para 76%: 977 contas em cada grupo
```

São contas **diferentes**, e não linhas: a mesma conta entra uma vez só. Sem esse experimento, o projeto entrega uma boa lista e nenhuma prova de resultado.

## O que falta para a versão completa

- [ ] Ler eventos de verdade, com [atraso de chegada](/conceitos/tempo-do-evento-e-da-ingestao) e fuso horário
- [ ] Rodar todo dia num [pipeline](/conceitos/pipelines-de-treino) que pode ser repetido sem duplicar
- [ ] Registrar o modelo e a ficha ([registro de modelos](/conceitos/registro-de-modelos))
- [ ] Vigiar [mudança nos dados](/conceitos/drift-e-observabilidade-de-modelos) e a precisão, 14 dias depois
- [ ] Rodar o experimento da seção 8

> [!atencao] Não ligue para a mesma pessoa todo dia
>
> A lista de hoje é quase igual à de ontem. Sem um descanso de, por exemplo, 14 dias depois da revisão, a equipe fala sempre com as mesmas 20. Ponha o descanso na regra e meça a precisão@20 **com ele**: ela cai, e é a nota verdadeira.
