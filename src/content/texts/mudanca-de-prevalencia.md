> [!definicao]
>
> **Prevalência** é a proporção de casos positivos. Quando ela muda, entre o treino e o uso, as **probabilidades** do modelo ficam erradas, mesmo que ele continue reconhecendo bem os casos.

> [!analogia] A caixa de morangos
>
> Um conferente aprendeu a trabalhar na **seca**, com 2 morangos ruins em cada 100. Vê uma manchinha e pensa: “deve ser só terra”. Chega a época de **chuva**, com 20 ruins em cada 100. A **mesma manchinha** agora quer dizer outra coisa. Os olhos dele continuam bons. O que mudou foi o que esperar **antes de olhar**.

```animacao
caixa-de-morangos-ml
```

## Alteração da prevalência

Um exame de fraude tem nota “alta” em 80% das fraudes e em 5% das compras boas. Isso é do **exame** e não muda. Veja o que a mesma nota alta significa em dois lugares, pela regra de [Bayes](/conceitos/probabilidade-condicional-e-bayes):

```py
import numpy as np

for lugar, prev in (("loja calma", 0.01), ("dia de ataque", 0.20)):
    vp, fp = prev * 0.80, (1 - prev) * 0.05
    print(
        f"{lugar:14} {prev:.0%} de fraude: nota alta quer dizer {vp / (vp + fp):.0%} de chance de fraude"
    )
```

```text
loja calma     1% de fraude: nota alta quer dizer 14% de chance de fraude
dia de ataque  20% de fraude: nota alta quer dizer 80% de chance de fraude
```

É esse o caso mais simples de mudança, e tem nome: ***prior shift*** ou *label shift*. Muda **quantos** são positivos, e cada tipo continua com a mesma cara. Se a **cara** da fraude também mudou, a correção desta página não basta: é preciso treinar de novo.

## Efeito de reamostrar nas probabilidades

Você já faz isso de propósito quando [subamostra](/conceitos/classes-desbalanceadas) os comuns. O modelo aprende num mundo de mentira, com metade de fraudes, e fala como se vivesse nele:

```py
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import log_loss, roc_auc_score

rng = np.random.default_rng(27)
n = 60000
X = rng.normal(size=(n, 3))
y = (rng.random(n) < 1 / (1 + np.exp(-(-4.8 + X @ [1.0, 0.8, -0.6])))).astype(int)
Xa, ya, Xt, yt = X[:30000], y[:30000], X[30000:], y[30000:]
raros = np.flatnonzero(ya == 1)
comuns = rng.choice(np.flatnonzero(ya == 0), len(raros), replace=False)
i = np.r_[raros, comuns]

inteiro = LogisticRegression().fit(Xa, ya).predict_proba(Xt)[:, 1]
meio = LogisticRegression().fit(Xa[i], ya[i]).predict_proba(Xt)[:, 1]
print(
    f"real no teste: {yt.mean():.1%} | treino inteiro diz {inteiro.mean():.1%} | meio a meio diz {meio.mean():.1%}"
)
print(f"AUC: {roc_auc_score(yt, inteiro):.3f} e {roc_auc_score(yt, meio):.3f}")
```

```text
real no teste: 2.0% | treino inteiro diz 2.1% | meio a meio diz 34.4%
AUC: 0.828 e 0.828
```

A **ordem** ficou igual. A **escala** ficou absurda: em média, ele diz que mais de um terço das compras é fraude.

A correção é uma multiplicação nas *odds* (chance de sim ÷ chance de não), da [regressão logística](/conceitos/regressao-logistica):

```text
odds corrigidas = odds do modelo × (odds do mundo real ÷ odds do treino)
```

```py
def corrigir(p, prev_treino, prev_real):
    o = lambda q: q / (1 - q)
    c = o(p) * o(prev_real) / o(prev_treino)
    return c / (1 + c)

certo = corrigir(meio, 0.5, ya.mean())
print(
    "0,50 vira",
    corrigir(0.5, 0.5, ya.mean()).round(3),
    "| 0,95 vira",
    corrigir(0.95, 0.5, ya.mean()).round(3),
)
print(
    f"média corrigida: {certo.mean():.1%} | log loss: meio a meio {log_loss(yt, meio):.3f}, corrigido {log_loss(yt, certo):.3f}, treino inteiro {log_loss(yt, inteiro):.3f}"
)
```

```text
0,50 vira 0.02 | 0,95 vira 0.282
média corrigida: 2.0% | log loss: meio a meio 0.509, corrigido 0.081, treino inteiro 0.081
```

Uma linha de conta, e o modelo treinado com 4% das linhas empatou com o do treino inteiro. Pesos por classe fazem o **mesmo** estrago na escala, e a mesma conta ajuda.

## Revisão de limiares e custo esperado

Mudou a proporção, mudou o trabalho da equipe. Suponha que cada análise custe R$ 10, cada fraude perdida, R$ 200, e que chegue um ataque que multiplica as fraudes por oito:

```py
FP, FN = 10, 200
corte = FP / (FP + FN)

def custo(y, p):
    d = p >= corte
    return (FP * (d & (y == 0)).sum() + FN * (~d & (y == 1)).sum()) / len(y)

calmo_pos, calmo_neg = np.flatnonzero(yt == 1), np.flatnonzero(yt == 0)
at = np.r_[rng.choice(calmo_pos, len(calmo_pos) * 8), calmo_neg]  # mesma cara, oito vezes mais
Xq, yq = Xt[at], yt[at]
velho = inteiro[at]
novo = corrigir(velho, ya.mean(), yq.mean())
print(f"corte pelo custo: {corte:.3f} | fraudes no ataque: {yq.mean():.1%}")
print(
    f"dia calmo:             avisa {(inteiro >= corte).mean():.0%}, custo R$ {custo(yt, inteiro):.2f} por compra"
)
print(
    f"ataque, sem corrigir:  avisa {(velho >= corte).mean():.0%}, custo R$ {custo(yq, velho):.2f} por compra"
)
print(
    f"ataque, corrigido:     avisa {(novo >= corte).mean():.0%}, custo R$ {custo(yq, novo):.2f} por compra"
)
```

```text
corte pelo custo: 0.048 | fraudes no ataque: 14.0%
dia calmo:             avisa 10%, custo R$ 2.97 por compra
ataque, sem corrigir:  avisa 15%, custo R$ 14.98 por compra
ataque, corrigido:     avisa 62%, custo R$ 6.72 por compra
```

O corte em **reais** continua 0,048. O que muda é a **probabilidade** que se compara com ele. Corrigida, ela manda avisar muito mais gente, e com razão. O custo cai, e a equipe precisa saber que o volume vai subir.

Como descobrir a prevalência nova antes de os rótulos chegarem? Uma pista é a **média das notas**: se ela saltou de um dia para o outro, algo mudou. É sinal para investigar, e uma amostra revisada à mão confirma.

> [!sim] Anote a prevalência do treino junto do modelo
>
> Sem ela, ninguém consegue corrigir depois. Ela é parte do modelo, como a versão.

> [!nao] Comparar precisão de meses com prevalências diferentes
>
> A precisão sobe só porque há mais fraude. Compare o recall e a taxa de alarme falso, que são do modelo.

> [!atencao] A correção não faz milagre
>
> Ela conserta a **escala**, e não a **ordem**. Se a AUC caiu, o problema é outro: o modelo deixou de reconhecer os casos. Olhe as duas coisas, nesta ordem: ordem primeiro, escala depois.
