> [!definicao]
>
> **Selecionar atributos** é ficar com o conjunto **menor** que ainda decide bem. Menos colunas querem dizer menos coisas para coletar, para quebrar e para explicar.

> [!analogia] A mochila de trilha
>
> Na sala de casa, tudo parece útil: três casacos, duas lanternas, o livro. No quilômetro 12, **cada grama** aparece. Quem tem experiência não pergunta “isto pode ser útil?”. Pergunta “**vou sentir falta?**”. E não leva duas lanternas pelo mesmo motivo.

```animacao
mochila-de-trilha-ml
```

## Filtros por variância e informação mútua

Um **filtro** dá nota a cada coluna **sem** treinar o modelo final. É rápido e serve de primeira peneira.

- **Variância**: uma coluna que nunca muda não informa nada.
- **[Informação mútua](/conceitos/entropia-e-divergencia-kl)**: quanto saber da coluna reduz a dúvida sobre o alvo, em qualquer formato de relação.

```py
import numpy as np, pandas as pd
from sklearn.feature_selection import VarianceThreshold, mutual_info_classif

rng = np.random.default_rng(3)
n = 3000
X = pd.DataFrame({
    "recencia": rng.exponential(10, n),
    "usos_30d": rng.poisson(12, n).astype(float),
    "a": rng.choice([-1.0, 1.0], n), "b": rng.choice([-1.0, 1.0], n),   # só valem juntas
    "sorteio": rng.normal(size=n),
    "pais": np.ones(n),                                                  # todos iguais
})
X["recencia_h"] = X["recencia"] * 24 + rng.normal(0, 1, n)               # a mesma, em horas
nota = 0.15 * X["recencia"] - 0.3 * X["usos_30d"] + 2.5 * X["a"] * X["b"] + 2.1
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)

fica = VarianceThreshold().fit(X).get_support()
print("sem variação:", X.columns[~fica].tolist())
im = mutual_info_classif(X.loc[:, fica], y, random_state=0)
print(pd.Series(im, X.columns[fica]).sort_values(ascending=False).round(3).to_string())
```

```text
sem variação: ['pais']
recencia      0.024
recencia_h    0.022
usos_30d      0.018
b             0.009
sorteio       0.008
a             0.008
```

O filtro pôs `a` e `b` perto do sorteio. **Sozinhas**, elas não dizem nada. **Juntas**, decidem bastante. É o ponto cego de todo filtro que olha uma coluna por vez.

## Seleção recursiva e regularização

**Seleção recursiva** (*RFE*): treine com tudo, descarte a menos importante, repita. Como usa um modelo, ela enxerga combinações, se o modelo enxergar:

```py
from sklearn.ensemble import RandomForestClassifier
from sklearn.feature_selection import RFE

Xv = X.drop(columns="pais")
rfe = RFE(
    RandomForestClassifier(150, min_samples_leaf=10, n_jobs=4, random_state=0),
    n_features_to_select=1,
).fit(Xv, y)
ordem = pd.Series(rfe.ranking_, Xv.columns).sort_values()
print("da última a sair até a primeira:", ordem.index.tolist())
```

```text
da última a sair até a primeira: ['a', 'b', 'recencia', 'recencia_h', 'usos_30d', 'sorteio']
```

O sorteio foi o primeiro a sair, e `a` e `b`, que o filtro teria jogado fora, ficaram até o fim.

**Regularização L1** (*lasso*): um [pedágio](/conceitos/funcao-objetivo-e-convexidade) por peso, que empurra os inúteis para **exatamente zero**. A seleção acontece durante o treino. Aqui, damos o produto `a × b` pronto, porque o modelo é linear:

```py
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

Xl = Xv.assign(a_vezes_b=Xv["a"] * Xv["b"])
Z = StandardScaler().fit_transform(Xl)
for alpha in (0.01, 50, 200):
    m = LogisticRegression(l1_ratio=1, solver="newton-cd", alpha=alpha).fit(Z, y)
    print(
        f"força {alpha}:",
        {c: float(p.round(2)) for c, p in zip(Xl.columns, m.coef_[0]) if abs(p) > 0.005},
    )
```

```text
força 0.01: {'recencia': 1.5, 'usos_30d': -0.98, 'a': 0.02, 'b': 0.02, 'sorteio': 0.02, 'recencia_h': -0.12, 'a_vezes_b': 2.39}
força 50: {'recencia': 0.96, 'usos_30d': -0.66, 'a_vezes_b': 1.92}
força 200: {'recencia': 0.38, 'usos_30d': -0.17, 'a_vezes_b': 1.29}
```

Quanto mais forte o pedágio, menos colunas sobram.

| Jeito | Custo | Vê combinações? |
| --- | --- | --- |
| Filtro | Baixo | Não |
| L1 | Médio | Só as que você criar |
| Recursiva | Alto | Sim, se o modelo vê |

## Redundância, custo e estabilidade

**Redundância**: `recencia` em dias e em horas são a mesma pista. Juntas, elas **dividem** a importância, e cada uma parece menos útil do que é. Ache os pares e fique com uma:

```py
c = Xv.corr("spearman").abs()
pares = [
    (i, j, round(float(c.loc[i, j]), 3))
    for k, i in enumerate(c)
    for j in c.columns[k + 1 :]
    if c.loc[i, j] > 0.95
]
print(pares)
```

```text
[('recencia', 'recencia_h', 1.0)]
```

**Estabilidade**: refaça a escolha com amostras diferentes dos mesmos dados. O que aparece sempre merece confiança:

```py
vezes = {"recencia": 0, "recencia_h": 0}
for s in range(20):
    i = np.random.default_rng(s).integers(0, n, n)
    rf = RandomForestClassifier(60, min_samples_leaf=10, n_jobs=4, random_state=s).fit(
        Xv.iloc[i], y[i]
    )
    imp = dict(zip(Xv.columns, rf.feature_importances_))
    vezes[max(vezes, key=imp.get)] += 1
print("qual das duas pareceu mais importante, em 20 reamostras:", vezes)
```

```text
qual das duas pareceu mais importante, em 20 reamostras: {'recencia': 9, 'recencia_h': 11}
```

As duas versões da recência **se revezam**. Se você ler só uma rodada, dirá que uma é essencial e a outra, nem tanto. Elas são a mesma.

**Custo**: um atributo que depende de um sistema externo, demora 300 ms ou exige um dado sensível precisa render **mais** que outro que já está na mão. Escreva o custo ao lado do ganho.

> [!sim] Prefira tirar grupos
>
> “Tudo o que vem do sistema de cobrança” é uma decisão real: vale a pena manter essa integração? Coluna por coluna, a pergunta se perde. A [prática](/conceitos/pratica-ablacao-de-atributos) faz isso.

> [!nao] Selecionar antes de separar
>
> A escolha também aprende com o alvo. Feita com todos os dados, ela [vaza](/conceitos/vazamento-de-dados-em-ml). Coloque o seletor dentro do pipeline.

> [!atencao] Coloque uma coluna sorteada na disputa
>
> Acrescente um atributo de puro ruído e veja em que posição ele fica. Tudo o que perder para o sorteio é candidato a sair. É um detector de enganos que custa uma linha.
