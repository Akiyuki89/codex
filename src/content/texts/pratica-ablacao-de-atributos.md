> [!definicao]
>
> **Ablação** é retirar uma peça e ver quanta falta ela faz. Nesta prática, você cria atributos de **1, 7 e 30 dias**, retira um grupo por vez e registra a mudança **na nota** e **no tempo de cálculo**.

> [!analogia] Tirar um músico por vez
>
> A banda toca a mesma música cinco vezes, cada vez **sem um** dos músicos. Sem o baterista, desanda. Sem um dos dois violões, **ninguém nota**. Ele toca mal? Não: o outro violão fazia a mesma parte. Tire **os dois**, e a música some.

```animacao
um-musico-por-vez-ml
```

## O desafio

Adicione atributos de 1, 7 e 30 dias. Retire um grupo por vez e registre a mudança na validação e no tempo de cálculo.

## 1. Um uso que muda de ritmo

São 1.500 contas em 120 dias. Cada uma tem um ritmo, que sobe e desce aos poucos. Queremos prever se a conta usará o sistema **no máximo uma vez** nos 7 dias seguintes.

```py ablacao.py
import numpy as np, pandas as pd

rng = np.random.default_rng(30)
CONTAS, DIAS = 1500, 120
base = rng.normal(-0.5, 1.0, (CONTAS, 1))                      # o jeito de cada conta
passeio = np.cumsum(rng.normal(0, 0.18, (CONTAS, DIAS)), axis=1)   # muda aos poucos
semana = 0.8 * (np.arange(DIAS) % 7 < 5) - 0.5                 # menos uso no fim de semana
uso = (rng.random((CONTAS, DIAS)) < 1 / (1 + np.exp(-(base + passeio + semana)))).astype(float)
print("matriz de uso:", uso.shape, "| dias usados:", uso.mean().round(2))
```

```text
matriz de uso: (1500, 120) | dias usados: 0.43
```

## 2. Atributos por janela

Cada janela produz a quantidade de dias usados e a mudança em relação à janela anterior de mesmo tamanho:

```py ablacao.py
def janela(uso, corte, d):
    agora = uso[:, corte - d:corte].sum(axis=1)                # só antes do corte
    antes = uso[:, corte - 2 * d:corte - d].sum(axis=1)
    return np.column_stack([agora, agora - antes])

def montar(uso, cortes, janelas):
    X = np.vstack([np.hstack([janela(uso, c, d) for d in janelas]) for c in cortes])
    y = np.concatenate([uso[:, c:c + 7].sum(axis=1) <= 1 for c in cortes]).astype(int)
    return X, y

TREINO, VALIDACAO = [60, 67, 74, 81], [95, 102, 109]          # validação vem depois
X, y = montar(uso, TREINO, (1, 7, 30))
print("treino:", X.shape, "| positivos:", y.mean().round(2))
```

```text
treino: (6000, 6) | positivos: 0.32
```

O último corte de treino é o dia 81, e o rótulo dele termina no 88. A validação começa no 95: há [intervalo de segurança](/conceitos/validacao-temporal).

## 3. A ablação

```py ablacao.py
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import roc_auc_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

def notas(janelas):
    Xa, ya = montar(uso, TREINO, janelas)
    m = make_pipeline(StandardScaler(), LogisticRegression()).fit(Xa, ya)
    Xv, yv = montar(uso, VALIDACAO, janelas)
    return yv, m.predict_proba(Xv)[:, 1]

grupos = {
    "todas": (1, 7, 30),
    "sem 1 dia": (7, 30),
    "sem 7 dias": (1, 30),
    "sem 30 dias": (1, 7),
    "só 1 dia": (1,),
    "só 7 dias": (7,),
    "só 30 dias": (30,),
}
prev = {g: notas(j) for g, j in grupos.items()}
yv = prev["todas"][0]
auc = {g: roc_auc_score(yv, p) for g, (_, p) in prev.items()}

conta = np.tile(np.arange(CONTAS), len(VALIDACAO))  # sorteia contas inteiras

def faixa(g, vezes=300):
    r, d = np.random.default_rng(0), []
    linhas = np.arange(len(yv)).reshape(len(VALIDACAO), CONTAS)
    for _ in range(vezes):
        i = linhas[:, r.integers(0, CONTAS, CONTAS)].ravel()
        d.append(
            roc_auc_score(yv[i], prev[g][1][i]) - roc_auc_score(yv[i], prev["todas"][1][i])
        )
    return np.quantile(d, [0.025, 0.975])

print(f"todas        AUC {auc['todas']:.3f}")
for g in list(grupos)[1:]:
    b, a = faixa(g)
    print(
        f"{g:<12} AUC {auc[g]:.3f} | mudança {auc[g] - auc['todas']:+.3f}, 95% entre {b:+.3f} e {a:+.3f}"
    )
```

```text
todas        AUC 0.919
sem 1 dia    AUC 0.919 | mudança -0.000, 95% entre -0.000 e +0.000
sem 7 dias   AUC 0.916 | mudança -0.003, 95% entre -0.004 e -0.001
sem 30 dias  AUC 0.912 | mudança -0.006, 95% entre -0.009 e -0.004
só 1 dia     AUC 0.811 | mudança -0.107, 95% entre -0.117 e -0.097
só 7 dias    AUC 0.912 | mudança -0.006, 95% entre -0.009 e -0.004
só 30 dias   AUC 0.914 | mudança -0.005, 95% entre -0.007 e -0.002
```

A faixa vem de um [bootstrap por conta](/conceitos/pratica-comparar-duas-coortes): a mesma conta aparece em três cortes, e ela vai inteira no sorteio.

## 4. O tempo de cálculo

```py ablacao.py
from time import perf_counter

def tempo(d, vezes=60):
    t = []
    for _ in range(vezes):
        ini = perf_counter()
        janela(uso, 109, d)
        t.append(perf_counter() - ini)
    return np.median(t)

t = {d: tempo(d) for d in (1, 7, 30)}
print("dias de histórico lidos por conta:", {d: 2 * d for d in t})
for d in t:
    print(f"sem {d} dia(s): o tempo cai {t[d] / sum(t.values()):.0%}")
```

```text
dias de histórico lidos por conta: {1: 2, 7: 14, 30: 60}
sem 1 dia(s): o tempo cai 5%
sem 7 dia(s): o tempo cai 36%
sem 30 dia(s): o tempo cai 59%
```

As porcentagens são desta máquina, com tudo já na memória. Nas suas, mudam. O que se leva para a decisão é a **quantidade de histórico**: a janela de 30 dias lê 60 dias por conta, contra 14 da janela de 7. Num banco de verdade, essa diferença é o custo.

## O que concluir

- A janela de **1 dia** não acrescentou nada. Sai sem discussão.
- As de **7 e 30 dias** são os dois violões. Tirar uma custa milésimos, porque a outra conta quase a mesma história.
- “Sozinha ela vai mal” e “ela não faz falta” são perguntas diferentes. A de 1 dia perdeu nas duas.
- As mudanças de 7 e 30 dias são pequenas, mas as faixas não passam pelo zero: o efeito existe. Se ele **vale o custo** é outra conversa.
- Ficar só com 7 dias perde 0,006 de AUC e lê 14 dias de histórico em vez de 60. Em muitos produtos, é a melhor troca.

## Limitação

O mundo inventado muda devagar e de forma suave, o que favorece janelas do tamanho certo para essa velocidade. No seu produto, a resposta pode ser outra. A ablação também depende do **modelo**: um boosting aproveitaria melhor as combinações. E a validação tem só três cortes, todos do mesmo mês.

## Vá além

1. Retire **dois** grupos por vez, como já fizemos com as linhas “só”. Quais pares se substituem?
2. Repita com `HistGradientBoostingClassifier`.
3. Acrescente a recência (dias desde o último uso) e veja qual janela ela torna dispensável.

> [!atencao] Pouca falta não é pouca importância
>
> “Tirar X não mudou nada” quer dizer “**com os outros presentes**, X não acrescenta”. Se você tirar todos os que “não fazem falta” de uma vez, pode derrubar o modelo. Tire um, meça de novo, e só então pense no próximo.
