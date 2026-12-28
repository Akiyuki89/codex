> [!definicao]
>
> Estes métodos não pedem centros. O **hierárquico** vai **juntando** os mais próximos. O **DBSCAN** e o **HDBSCAN** procuram regiões **apertadas** de pontos, separadas por vazios, e admitem que alguns pontos **não são de grupo nenhum**.

> [!analogia] As rodas de conversa na festa
>
> De cima da escada, você vê as rodas. Ninguém mede “o centro” de uma roda: ela é gente **perto de gente que está perto de gente**. Uma fila comprida até a cozinha também é um grupo, e nem é redonda. E há o sujeito sozinho na varanda. Ele não é um grupo de um. Ele está **sozinho**, e tudo bem.

```animacao
rodas-de-conversa-ml
```

## Hierárquico, linkage e dendrogramas

Comece com cada ponto num grupo só dele. Junte os dois mais próximos. Repita até sobrar um:

```py
import numpy as np
from scipy.cluster.hierarchy import fcluster, linkage

nomes = ["ana", "bia", "caio", "davi", "eva"]
idade = np.array([[20], [22], [30], [31], [60]])
passos = linkage(idade, method="average")
rotulo = {i: n for i, n in enumerate(nomes)}
for i, (a, b, d, _) in enumerate(passos):
    rotulo[5 + i] = f"({rotulo[int(a)]}+{rotulo[int(b)]})"
    print(f"distância {d:4.1f}: junta {rotulo[int(a)]} e {rotulo[int(b)]}")
print("cortando em 15:", dict(zip(nomes, fcluster(passos, 15, criterion="distance").tolist())))
```

```text
distância  1.0: junta caio e davi
distância  2.0: junta ana e bia
distância  9.5: junta (caio+davi) e (ana+bia)
distância 34.2: junta eva e ((caio+davi)+(ana+bia))
cortando em 15: {'ana': 1, 'bia': 1, 'caio': 1, 'davi': 1, 'eva': 2}
```

O desenho dessa história é o **dendrograma**, uma árvore de cabeça para baixo. A altura de cada junção é a distância. Você **corta** na altura que quiser e lê os grupos: não precisa decidir a quantidade antes. Um salto grande entre duas junções, como o último, sugere onde cortar.

E a distância entre dois **grupos**? É o ***linkage***:

| Ligação | Distância entre grupos | Tendência |
| --- | --- | --- |
| `single` | Entre os dois mais **próximos** | Faz correntes compridas |
| `complete` | Entre os dois mais **distantes** | Grupos compactos |
| `average` | A média de todos os pares | Meio-termo |
| `ward` | Quanto a bagunça interna aumenta | Parecido com o k-means |

O preço: ele guarda a distância de **todos os pares**. Com 50 mil pontos, são mais de um bilhão de números. É para bases pequenas.

## DBSCAN, densidade e ruído

O **DBSCAN** tem dois botões: um **raio** (`eps`) e um **mínimo de gente** (`min_samples`). Um ponto com vizinhos suficientes dentro do raio está no **miolo** de um grupo. O grupo cresce de vizinho em vizinho. Quem não alcança ninguém vira **ruído**, com o rótulo −1.

```py
from sklearn.cluster import DBSCAN, HDBSCAN, KMeans
from sklearn.datasets import make_moons
from sklearn.metrics import adjusted_rand_score

rng = np.random.default_rng(31)
luas, certo = make_moons(400, noise=0.06, random_state=31)
X = np.vstack([luas, rng.uniform([-1.5, -1], [2.5, 1.5], (25, 2))])  # mais 25 pontos soltos
resumo = lambda r: f"{len(set(r) - {-1})} grupos, {(r == -1).sum()} sem grupo"
db = DBSCAN(eps=0.15, min_samples=6).fit_predict(X)
print(
    "k-means:",
    round(
        adjusted_rand_score(certo, KMeans(2, n_init=10, random_state=0).fit_predict(X)[:400]), 2
    ),
    "de concordância com as luas",
)
print("DBSCAN: ", round(adjusted_rand_score(certo, db[:400]), 2), "|", resumo(db))
for eps in (0.05, 0.15, 0.5):
    print(f"  raio {eps}:", resumo(DBSCAN(eps=eps, min_samples=6).fit_predict(X)))
```

```text
k-means: 0.23 de concordância com as luas
DBSCAN:  1.0 | 2 grupos, 19 sem grupo
  raio 0.05: 11 grupos, 346 sem grupo
  raio 0.15: 2 grupos, 19 sem grupo
  raio 0.5: 1 grupos, 7 sem grupo
```

O k-means corta as luas com uma reta. O DBSCAN segue cada uma pela curva e deixa soltos quase todos os pontos avulsos. As três últimas linhas mostram o preço: com o raio pequeno demais, tudo vira pedacinho e ruído. Grande demais, as duas luas se **colam** num grupo só.

## HDBSCAN e densidades variáveis

E se uma roda está apertada e outra, folgada? **Um** raio não serve para as duas: o pequeno desfaz a folgada, e o grande cola as apertadas. O **HDBSCAN** experimenta todos os raios e fica com os grupos que **duram** enquanto o raio muda. Você só diz o tamanho mínimo de um grupo:

```py
D = np.vstack(
    [
        rng.normal([0, 0], 0.15, (150, 2)),
        rng.normal([1.2, 0], 0.15, (150, 2)),
        rng.normal([8, 0], 1.5, (150, 2)),
    ]
)
cd = np.repeat([0, 1, 2], 150)
for nome, m in {
    "DBSCAN raio 0,2": DBSCAN(eps=0.2, min_samples=8),
    "DBSCAN raio 1,0": DBSCAN(eps=1.0, min_samples=8),
    "HDBSCAN": HDBSCAN(min_cluster_size=25),
}.items():
    r = m.fit_predict(D)
    print(f"{nome:16} {resumo(r):26} concordância {adjusted_rand_score(cd, r):.2f}")
```

```text
DBSCAN raio 0,2  2 grupos, 155 sem grupo    concordância 0.97
DBSCAN raio 1,0  2 grupos, 11 sem grupo     concordância 0.54
HDBSCAN          3 grupos, 11 sem grupo     concordância 0.96
```

O raio pequeno jogou a roda folgada inteira no ruído (155 sem grupo). O grande colou as duas apertadas. O HDBSCAN achou as **três**. Repare numa pegadinha: a concordância do primeiro é alta, 0,97, porque o ruído contou como se fosse um grupo. Leia sempre as duas colunas.

| Situação | Comece por |
| --- | --- |
| Muitos dados, grupos arredondados, k conhecido | [K-means](/conceitos/k-means-e-misturas-gaussianas) |
| Poucos dados, e você quer ver a árvore | Hierárquico |
| Formatos estranhos, com ruído | HDBSCAN |
| O raio tem sentido no problema, como 200 metros | DBSCAN |

> [!sim] Olhe quantos ficaram sem grupo
>
> 5% de ruído é normal. 60% quer dizer que o raio está pequeno, ou que os grupos não existem.

> [!nao] Usar densidade com dezenas de pistas
>
> Em muitas dimensões, todos ficam [quase à mesma distância](/conceitos/knn), e não há região “apertada”. Reduza antes.

> [!atencao] Ruído também é resposta
>
> Os pontos −1 podem ser os mais interessantes: a conta que não se parece com ninguém. É uma ponte para a [detecção de anomalias](/conceitos/modelos-de-anomalia).
