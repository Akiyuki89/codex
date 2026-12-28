> [!definicao]
>
> Estes modelos olham **várias colunas juntas** e dão a cada caso uma **nota de estranheza**, sem precisar de exemplos marcados. Servem quando cada coluna, sozinha, parece normal, e a **combinação** não é.

> [!analogia] A ovelha longe do rebanho
>
> De longe, o pastor não conta orelhas nem mede lã. Ele vê um bolo de ovelhas e **uma** lá no canto do pasto. Para cercar só ela, bastam duas estacas. Para cercar uma do meio do bolo, seriam precisas dezenas. E há a ovelha que se afastou só uns passos de um grupinho **muito apertado**: longe para aquele grupo, embora perto para o resto.

```animacao
ovelha-longe-do-rebanho-ml
```

## Isolation Forest

A floresta escolhe uma coluna ao acaso e um corte ao acaso. Repete até separar cada ponto. Quem está longe de todos fica sozinho **em poucos cortes**. É a ovelha das duas estacas.

```py
import numpy as np
from sklearn.ensemble import IsolationForest

rng = np.random.default_rng(33)
minutos = rng.uniform(5, 60, 1000)
normal = np.c_[minutos, minutos * 3 + rng.normal(0, 8, 1000)]  # páginas ~ 3 por minuto
estranhos = np.array(
    [[30, 400], [10, 160], [55, 20], [120, 360]]
)  # robô, robô, aba esquecida, maratona
X = np.vstack([normal, estranhos])
fl = IsolationForest(n_estimators=300, random_state=0).fit(X)
nota = -fl.score_samples(X)
pos = (-nota).argsort().argsort() + 1  # nota alta = mais estranho
for (m, p), n_, q in zip(estranhos, nota[-4:], pos[-4:]):
    print(f"{m:>4} min, {p:>3} páginas: nota {n_:.2f} | {q}º mais estranho de {len(X)}")
print("nota mediana de todos:", np.median(nota).round(2))
```

```text
  30 min, 400 páginas: nota 0.72 | 2º mais estranho de 1004
  10 min, 160 páginas: nota 0.64 | 7º mais estranho de 1004
  55 min,  20 páginas: nota 0.66 | 4º mais estranho de 1004
 120 min, 360 páginas: nota 0.76 | 1º mais estranho de 1004
nota mediana de todos: 0.47
```

A maratona ficou em primeiro, porque está longe em tudo. Só que ela tem 3 páginas por minuto, como todo mundo: é **rara**, e não errada. Já a aba esquecida (55 minutos, 20 páginas) não é extrema em nenhuma das duas colunas, e mesmo assim ficou em quarto lugar.

Ela é rápida, aguenta muitas linhas e não precisa de padronização. O fraco é este: os cortes são sempre **retos**, coluna por coluna, então ela demora a ver quem está fora de uma relação **inclinada** e dentro dos limites de cada coluna.

## Local Outlier Factor

O **LOF** pergunta: em volta deste ponto há tanto aperto quanto em volta dos **vizinhos dele**? Uma nota perto de 1 quer dizer “igual à vizinhança”. Bem acima de 1, “isolado para os padrões daqui”.

```py
from sklearn.neighbors import LocalOutlierFactor

apertado = rng.normal(0, 0.1, (200, 2))
solto = rng.normal(3, 1.2, (200, 2))
perto_do_apertado = [[0.7, 0.7]]
Y = np.vstack([apertado, solto, perto_do_apertado])
lof = LocalOutlierFactor(n_neighbors=20).fit(Y)
nl = -lof.negative_outlier_factor_
nf = -IsolationForest(n_estimators=300, random_state=0).fit(Y).score_samples(Y)
print(
    "LOF:              nota do ponto",
    nl[-1].round(1),
    "| maior nota entre os outros",
    nl[:-1].max().round(1),
    "| posição",
    int((nl > nl[-1]).sum()) + 1,
)
print("Isolation Forest: posição", int((nf > nf[-1]).sum()) + 1, "de", len(Y))
```

```text
LOF:              nota do ponto 9.1 | maior nota entre os outros 9.0 | posição 1
Isolation Forest: posição 11 de 401
```

O ponto está a um passo do grupo apertado, e um passo ali é enorme. O LOF o pôs em **primeiro**. A floresta, que olha a base inteira, o deixou em 11º, atrás de pontos que só estavam na beirada do grupo solto.

O LOF usa distância, logo **padronize** as colunas. E ele não dá nota a casos novos no modo comum. Para isso, crie com `novelty=True`, treine só com o normal e use `score_samples` nos novos.

## One-Class SVM e erro de reconstrução

O **One-Class SVM** desenha um contorno em volta do que é normal. O `nu` diz, mais ou menos, que fração do treino pode ficar para fora.

A **reconstrução** usa outra ideia: treine um resumo (PCA ou [autoencoder](/conceitos/t-sne-e-umap)) **só com o normal**. Ele aprende a refazer o normal. O que ele refaz mal é suspeito.

Os quatro no mesmo teste: 8 colunas movidas por 2 causas, e casos estranhos que **quebram a relação** entre elas, sem que nenhuma coluna tenha um valor fora do comum:

```py
from sklearn.decomposition import PCA
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import OneClassSVM

M = rng.normal(size=(2, 8))
gera = lambda n: rng.normal(size=(n, 2)) @ M + rng.normal(0, 0.2, (n, 8))
treino, bons = gera(1500), gera(950)
ruins = np.column_stack(
    [rng.permutation(gera(50)[:, j]) for j in range(8)]
)  # cada coluna veio de uma linha diferente
T = np.vstack([bons, ruins])
y = np.r_[np.zeros(950), np.ones(50)]
esc = StandardScaler().fit(treino)
A, B = esc.transform(treino), esc.transform(T)
pca = PCA(2).fit(A)
notas = {
    "uma coluna por vez (|z| máximo)": np.abs(B).max(axis=1),
    "Isolation Forest": -IsolationForest(n_estimators=300, random_state=0)
    .fit(A)
    .score_samples(B),
    "LOF (novelty=True)": -LocalOutlierFactor(20, novelty=True).fit(A).score_samples(B),
    "One-Class SVM": -OneClassSVM(nu=0.02, gamma="scale").fit(A).score_samples(B),
    "reconstrução com PCA": ((B - pca.inverse_transform(pca.transform(B))) ** 2).sum(axis=1),
}
for nome, s in notas.items():
    top = np.argsort(-s)[:50]
    print(
        f"{nome:32} PR-AUC {average_precision_score(y, s):.2f} | reais entre os 50 primeiros: {int(y[top].sum())}"
    )
```

```text
uma coluna por vez (|z| máximo)  PR-AUC 0.12 | reais entre os 50 primeiros: 5
Isolation Forest                 PR-AUC 0.10 | reais entre os 50 primeiros: 0
LOF (novelty=True)               PR-AUC 0.98 | reais entre os 50 primeiros: 46
One-Class SVM                    PR-AUC 0.97 | reais entre os 50 primeiros: 46
reconstrução com PCA             PR-AUC 0.99 | reais entre os 50 primeiros: 47
```

Duas lições. A régua coluna por coluna é cega aqui, como planejamos. E o **Isolation Forest também ficou cego**: ele corta uma coluna por vez, e nada estava fora do comum em nenhuma. LOF, One-Class SVM e reconstrução acharam 46 ou 47 dos 50. O modelo mais famoso da lista era o errado para este tipo de estranheza.

> [!sim] Teste com estranhos inventados por você
>
> Sem rótulos, fabrique anomalias parecidas com as que teme e veja quem as encontra. É pouco, e é bem melhor que confiar no nome do modelo.

> [!nao] Ler contamination como descoberta
>
> `contamination=0.01` não acha 1% de anomalias. Você **mandou** marcar 1%. Ele marca 1% até num conjunto perfeito.

> [!atencao] Anomalia não é fraude
>
> O modelo encontra o **raro**. Fraude é uma acusação, e pede prova. No caminho entre os dois existe uma pessoa que olha o caso.
