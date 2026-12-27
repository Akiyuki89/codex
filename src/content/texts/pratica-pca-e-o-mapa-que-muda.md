> [!definicao]
>
> Nesta prática, você mede o que o **PCA** faz com um classificador e depois mostra que um **mapa 2D** muda com a semente, e cria ilhas até onde não há **grupo nenhum**.

> [!analogia] A nuvem em forma de coelho
>
> Deitado na grama, você vê um **coelho** na nuvem. Seu amigo, do lado, vê um **barco**. Cinco minutos depois, o vento muda, e não há nem um nem outro. Se fosse um coelho de verdade, continuaria coelho visto de outro lugar. A pergunta para todo mapa bonito é: “**e de outro ângulo?**”.

```animacao
nuvem-de-coelho-ml
```

## O desafio

Compare a classificação antes e depois do PCA. Mostre como o mapa 2D muda com a semente antes de concluir que há grupos.

## 1. Classificar com menos colunas

Dígitos escritos à mão, 64 colunas. O PCA fica **dentro** da pipeline, para ser refeito em cada dobra:

```py mapa.py
import numpy as np, pandas as pd
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import StratifiedKFold, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

X, y = load_digits(return_X_y=True)
cv = StratifiedKFold(5, shuffle=True, random_state=0)
linhas = []
for k in (None, 30, 15, 5, 2):
    m = make_pipeline(StandardScaler(), *([PCA(k, random_state=0)] if k else []), SVC())
    notas = cross_val_score(m, X, y, cv=cv)
    linhas.append(
        {
            "colunas": k or 64,
            "acerto": notas.mean().round(3),
            "pior dobra": notas.min().round(3),
            "melhor dobra": notas.max().round(3),
        }
    )
print(pd.DataFrame(linhas).to_string(index=False))
```

```text
 colunas  acerto  pior dobra  melhor dobra
      64   0.981       0.969         0.989
      30   0.979       0.964         0.986
      15   0.970       0.947         0.983
       5   0.876       0.842         0.894
       2   0.570       0.546         0.591
```

Com **15** colunas em vez de 64, o acerto cai 1 ponto percentual, menos que a distância entre a pior e a melhor dobra. Com 5, a perda já é clara. Com 2, o classificador erra quatro em cada dez. O PCA **não melhorou** o acerto em nenhuma linha. O ganho dele é outro: menos colunas para guardar, mover e calcular.

## 2. O mesmo mapa, três sementes

Marcamos onde cai o centro de três dígitos, num mapa que vai de −1 a 1:

```py mapa.py
from sklearn.manifold import TSNE

A, ya = X[:800] / 16, y[:800]

def mapa(D, semente):
    M = TSNE(init="random", random_state=semente).fit_transform(D)
    return M / np.abs(M).max()

M = {s: mapa(A, s) for s in (0, 1, 2)}
print("centro do dígito no mapa (horizontal, vertical)")
for d in (0, 1, 7):
    print(
        f"  dígito {d}:",
        "  ".join(
            f"semente {s}: ({M[s][ya == d].mean(axis=0)[0]:+.1f}, {M[s][ya == d].mean(axis=0)[1]:+.1f})"
            for s in M
        ),
    )
```

```text
centro do dígito no mapa (horizontal, vertical)
  dígito 0: semente 0: (-0.1, -0.9)  semente 1: (-0.9, -0.1)  semente 2: (+0.9, +0.0)
  dígito 1: semente 0: (+0.2, +0.2)  semente 1: (+0.3, -0.1)  semente 2: (-0.2, +0.2)
  dígito 7: semente 0: (+0.1, +0.7)  semente 1: (+0.5, +0.3)  semente 2: (-0.7, -0.2)
```

O 0 está embaixo num mapa, à esquerda no outro e à direita no terceiro. “O grupo do 0 fica embaixo” não quer dizer nada.

## 3. O que sobreviveu?

```py mapa.py
from sklearn.neighbors import KNeighborsClassifier, NearestNeighbors

viz = lambda P: NearestNeighbors(n_neighbors=10).fit(P).kneighbors(return_distance=False)
comum = lambda P, Q: np.mean([len(set(a) & set(b)) / 10 for a, b in zip(viz(P), viz(Q))])
print("vizinhos em comum entre duas sementes:", f"{comum(M[0], M[1]):.0%}")
print(
    "acerto de um KNN em cada mapa:",
    {
        s: round(float(cross_val_score(KNeighborsClassifier(5), M[s], ya, cv=5).mean()), 2)
        for s in M
    },
)
```

```text
vizinhos em comum entre duas sementes: 86%
acerto de um KNN em cada mapa: {0: 0.93, 1: 0.92, 2: 0.92}
```

As posições mudaram, e 86% dos vizinhos são os mesmos. Os grupos de dígitos aparecem nos três mapas, e um KNN acerta igual em todos. **Isto** é o que se pode levar do mapa.

## 4. A prova do coelho

Agora, 800 pontos **sem grupo nenhum**: puro ruído em 30 colunas. O mapa sai com ilhas? Medimos agrupando o mapa e perguntando se outra semente concorda:

```py mapa.py
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score, silhouette_score

R = np.random.default_rng(32).normal(size=(800, 30))

def ilhas(D, k, perp):
    P = [TSNE(init="random", perplexity=perp, random_state=s).fit_transform(D) for s in (0, 1)]
    g = [KMeans(k, n_init=10, random_state=0).fit_predict(p) for p in P]
    return silhouette_score(P[0], g[0]), adjusted_rand_score(g[0], g[1])

for nome, D, perp in (
    ("dígitos", A, 30),
    ("ruído, perplexidade 30", R, 30),
    ("ruído, perplexidade 3", R, 3),
):
    s, c = ilhas(D, 10, perp)
    print(f"{nome:24} silhueta no mapa {s:.2f} | outra semente concorda {c:.2f}")
```

```text
dígitos                  silhueta no mapa 0.63 | outra semente concorda 0.90
ruído, perplexidade 30   silhueta no mapa 0.33 | outra semente concorda 0.19
ruído, perplexidade 3    silhueta no mapa 0.34 | outra semente concorda 0.13
```

No ruído, a silhueta do mapa ainda dá 0,33: quem recorta dez pedaços sempre acha dez pedaços. Só que a segunda semente recorta **outros** (0,19 e 0,13 de concordância). Nos dígitos, as duas concordam em 0,90. O coelho não resiste ao segundo olhar.

## O que concluir

- Para classificar, 15 componentes guardaram quase todo o acerto das 64 colunas. Se o seu modelo já é rápido, talvez nem precise do PCA.
- No mapa, a **posição** muda com a semente, e a **vizinhança** fica.
- Um grupo só merece o nome se aparecer em **várias sementes** e também nas **colunas originais**.
- A prova mais barata contra ilusões é rodar o mesmo processo em ruído e ver se ele também “descobre” alguma coisa.

## Limitação

Os dígitos **têm** grupos conhecidos, e isso facilitou a conferência. Em dados seus, você não terá o `y` para pintar o mapa. A concordância entre sementes ajuda e não resolve tudo: um defeito dos dados, como duas fontes misturadas, também é estável. E 0,3 de silhueta num mapa não se compara com 0,3 nas colunas originais.

## Vá além

1. Troque a SVM por uma regressão logística. O PCA custa mais ou menos acerto?
2. Refaça o passo 2 com o padrão `init="pca"`. O mapa ficou mais estável? Isso o torna mais verdadeiro?
3. Rode o passo 4 com UMAP, `n_neighbors=5`, no mesmo ruído.

> [!atencao] A frase que protege você
>
> Embaixo de todo mapa que for para uma apresentação, escreva: “posições e distâncias entre grupos não têm significado; o que vale é quem está ao lado de quem”. É uma linha, e evita uma reunião inteira sobre “por que o grupo azul está longe”.
