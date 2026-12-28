> [!definicao]
>
> **Clusterizar** é juntar casos parecidos em **grupos** (*clusters*) sem ter uma resposta certa para copiar. O **k-means** é o jeito mais usado: você diz **quantos** grupos quer (k), e ele procura os centros.

> [!analogia] Os carrinhos de sorvete na praia
>
> São três carrinhos e uma praia cheia. Cada banhista vai ao **mais próximo**. No fim do dia, cada sorveteiro percebe onde estavam os seus fregueses e, amanhã, para no **meio deles**. Alguns banhistas trocam de carrinho, e os sorveteiros se ajeitam de novo. Em poucos dias, ninguém mais se mexe.

```animacao
carrinhos-de-sorvete-ml
```

## K-means, inicialização e inércia

São só dois passos, repetidos:

```py
import numpy as np

rng = np.random.default_rng(31)
X = np.vstack([rng.normal(c, 0.8, (100, 2)) for c in ([0, 0], [6, 0], [3, 5])])  # a praia
centros = X[rng.choice(300, 3, replace=False)]  # largada
for dia in range(1, 20):
    dist = ((X[:, None] - centros) ** 2).sum(axis=2)
    dono = dist.argmin(axis=1)  # 1. cada um vai ao mais próximo
    novos = np.array(
        [X[dono == k].mean(axis=0) for k in range(3)]
    )  # 2. o centro vai para o meio
    print(
        f"dia {dia}: soma das distâncias² {dist.min(axis=1).sum():6.1f} | centros andaram {np.abs(novos - centros).max():.2f}"
    )
    if np.allclose(novos, centros):
        break
    centros = novos
print("tamanhos:", np.bincount(dono).tolist())
```

```text
dia 1: soma das distâncias²  838.3 | centros andaram 1.37
dia 2: soma das distâncias²  387.6 | centros andaram 0.07
dia 3: soma das distâncias²  386.8 | centros andaram 0.00
tamanhos: [99, 100, 101]
```

A **inércia** é essa soma das distâncias ao quadrado até o centro de cada um. É o que ele tenta diminuir.

**A largada importa.** Se dois carrinhos começam colados, podem dividir um grupo só, e o terceiro cuida de dois:

```py
from sklearn.cluster import KMeans, MiniBatchKMeans

grupos = np.vstack(
    [rng.normal(c, 0.5, (100, 2)) for c in [(x, y) for x in (0, 5, 10) for y in (0, 5, 10)]]
)
for jeito in ("random", "k-means++"):
    q = [
        KMeans(9, init=jeito, n_init=1, random_state=s).fit(grupos).inertia_ for s in range(50)
    ]
    print(
        f"{jeito:10} melhor {min(q):.0f} | pior {max(q):.0f} | chegou ao melhor em {np.mean(np.array(q) < min(q) * 1.05):.0%} das largadas"
    )
print("com 10 largadas:", round(KMeans(9, n_init=10, random_state=0).fit(grupos).inertia_))
```

```text
random     melhor 467 | pior 4188 | chegou ao melhor em 28% das largadas
k-means++  melhor 467 | pior 467 | chegou ao melhor em 100% das largadas
com 10 largadas: 467
```

O **k-means++** espalha os centros logo na largada, e aqui acertou sempre. Em dados menos arrumados, uma tentativa só ainda pode cair num resultado ruim. No scikit-learn, o padrão com k-means++ é **uma** largada: passe `n_init=10`.

E quantos grupos? A inércia não responde, porque mais centros sempre deixam alguém mais perto. No limite, um grupo por ponto dá inércia **zero**. Procure onde a queda perde força (o “cotovelo”) e, melhor ainda, use as medidas de [validar clusters](/conceitos/validar-clusters).

```py
print({k: round(KMeans(k, n_init=10, random_state=0).fit(X).inertia_) for k in range(1, 7)})
```

```text
{1: 4037, 2: 2177, 3: 387, 4: 332, 5: 288, 6: 247}
```

O que ele supõe, sem avisar: grupos **redondos**, de tamanho parecido, e pistas na **mesma escala**. Padronize antes.

## MiniBatchKMeans para grandes bases

Com milhões de linhas, olhar todas a cada passo cansa. O **MiniBatchKMeans** olha um punhado por vez e ajeita os centros um pouquinho:

```py
import time

G = (
    rng.normal(size=(400000, 8)) + rng.integers(0, 3, (400000, 8)) * 1.5
)  # 400 mil pontos embolados
for nome, m in {
    "k-means": KMeans(60, n_init=1, random_state=0),
    "em lotes": MiniBatchKMeans(60, n_init=1, batch_size=4096, random_state=0),
}.items():
    t = time.perf_counter()
    m.fit(G)
    print(
        f"{nome:9} inércia por ponto {m.inertia_ / len(G):.2f} | {time.perf_counter() - t:.2f} s"
    )
```

```text
k-means   inércia por ponto 8.46 | 2.93 s
em lotes  inércia por ponto 8.70 | 0.52 s
```

Várias vezes mais rápido, com grupos um pouco piores (inércia 3% maior). Em bases que cabem com folga na memória, fique com o k-means comum.

## Misturas gaussianas e algoritmo EM

O k-means obriga cada ponto a ter **um** dono e desenha fronteiras retas. A **mistura gaussiana** (GMM) imagina que os dados saíram de várias **nuvens ovais** misturadas e responde com **chances**: “70% desta, 30% daquela”.

O treino é o **EM**, uma versão suave dos dois passos do sorvete:

- **E** (esperança): com as nuvens atuais, qual é a chance de cada ponto ser de cada uma?
- **M** (maximização): com essas chances, refaça o centro, o tamanho e a inclinação de cada nuvem.

```py
from sklearn.metrics import adjusted_rand_score
from sklearn.mixture import GaussianMixture

inclinada = np.array([[1, 0.95], [0.95, 1]]) * 4
A = np.vstack(
    [
        rng.multivariate_normal([0, 0], inclinada, 300),
        rng.multivariate_normal([2, -2], inclinada, 300),
    ]
)
certo = np.repeat([0, 1], 300)
nuvens = lambda k: GaussianMixture(
    k, init_params="random_from_data", n_init=20, random_state=0
).fit(A)
g = nuvens(2)
print(
    "concordância com os grupos reais: k-means",
    round(adjusted_rand_score(certo, KMeans(2, n_init=10, random_state=0).fit_predict(A)), 2),
    "| mistura",
    round(adjusted_rand_score(certo, g.predict(A)), 2),
)
print("um ponto no meio do caminho:", g.predict_proba([[1, -1]]).round(2)[0])
print("BIC por número de nuvens:", {k: round(nuvens(k).bic(A)) for k in (1, 2, 3, 4)})
```

```text
concordância com os grupos reais: k-means -0.0 | mistura 1.0
um ponto no meio do caminho: [0.61 0.39]
BIC por número de nuvens: {1: 5143, 2: 4576, 3: 4596, 4: 4625}
```

As duas nuvens são compridas e paralelas. O k-means corta as duas ao meio, na largura, e acerta tanto quanto o acaso. A mistura vê a inclinação e separa certo. E, para um ponto no meio do caminho, ela **admite a dúvida**.

O **BIC** ajuda a escolher quantas nuvens: ele premia explicar bem os dados e cobra por nuvem a mais. Menor é melhor, e ele apontou 2. Aqui a largada também importa: usamos 20 (`n_init=20`), porque com poucas ela parou num resultado ruim.

> [!sim] Dê nome aos grupos olhando os centros
>
> “Entram muito e revendem pouco” é um grupo. “Cluster 2” não é nada. Se você não consegue descrever, talvez não haja o que descrever.

> [!nao] Tratar o grupo como verdade
>
> O k-means **sempre** devolve k grupos, até em pontos sorteados ao acaso. Achar grupos não prova que eles existem.

> [!atencao] O número do grupo não quer dizer nada
>
> O grupo 0 de hoje pode ser o 2 de amanhã, com os mesmos dados. Nunca guarde “cluster = 2” como regra. Guarde o **modelo** e um nome ligado ao perfil.
