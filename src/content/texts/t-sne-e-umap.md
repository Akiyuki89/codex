> [!definicao]
>
> **t-SNE** e **UMAP** desenham dados de muitas colunas num **mapa 2D**, preservando **quem é vizinho de quem**. O **autoencoder** é uma rede neural que aprende a **comprimir e descomprimir**. Os três fazem curvas, coisa que o [PCA](/conceitos/pca) não faz.

> [!analogia] O mapa do metrô
>
> No mapa do metrô, a ordem das estações está **certa**: depois da Sé, vem a Liberdade. Já as **distâncias** são mentira: duas estações vizinhas no papel podem estar a cinco quilômetros. Ninguém usa aquele mapa para medir uma caminhada. O t-SNE é um mapa de metrô: confie nos **vizinhos**, e não na régua.

```animacao
mapa-do-metro-ml
```

## t-SNE e perplexidade

Vamos usar dígitos escritos à mão: cada imagem tem 64 colunas, uma por ponto. Quanto cada mapa mantém os vizinhos com o mesmo dígito?

```py
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

X, y = load_digits(return_X_y=True)
X, y = X[:1000] / 16, y[:1000]
vizinho = lambda M: cross_val_score(KNeighborsClassifier(5), M, y, cv=5).mean()
print(
    f"64 colunas originais: {vizinho(X):.2f} | PCA em 2D: {vizinho(PCA(2).fit_transform(X)):.2f}"
)
for perp in (2, 30, 200):
    M = TSNE(perplexity=perp, random_state=0).fit_transform(X)
    print(f"t-SNE em 2D, perplexidade {perp:3}: {vizinho(M):.2f}")
```

```text
64 colunas originais: 0.94 | PCA em 2D: 0.56
t-SNE em 2D, perplexidade   2: 0.93
t-SNE em 2D, perplexidade  30: 0.94
t-SNE em 2D, perplexidade 200: 0.92
```

O número é o acerto de um [KNN](/conceitos/knn) que só enxerga o mapa. Com duas colunas, o t-SNE guarda quase tudo o que as 64 diziam sobre vizinhança. O PCA, reto, amontoa os dígitos uns sobre os outros.

A **perplexidade** é, por alto, **quantos vizinhos** cada ponto considera. Baixa: só os mais íntimos, e o mapa se parte em migalhas. Alta: olha a multidão, e os grupos pequenos se misturam. Entre 5 e 50 é o comum. Teste dois ou três valores: o que aparece em todos merece crédito.

Agora, a mentira. Fabricamos dois grupos com **tamanhos** muito diferentes e um terceiro **dez vezes mais longe**:

```py
rng = np.random.default_rng(32)
G = np.vstack(
    [
        rng.normal(0, 0.3, (150, 10)),
        rng.normal(0, 3, (150, 10)) + 20,
        rng.normal(0, 0.3, (150, 10)) + 200,
    ]
)
g = np.repeat([0, 1, 2], 150)
M = TSNE(perplexity=30, random_state=0).fit_transform(G)
largo = lambda Z: [round(float(Z[g == i].std(axis=0).mean()), 1) for i in range(3)]
centro = lambda Z: [
    round(float(np.linalg.norm(Z[g == 0].mean(axis=0) - Z[g == i].mean(axis=0))))
    for i in (1, 2)
]
print("largura dos grupos: de verdade", largo(G), "| no mapa", largo(M))
print("distância do 1º ao 2º e ao 3º: de verdade", centro(G), "| no mapa", centro(M))
```

```text
largura dos grupos: de verdade [0.3, 3.0, 0.3] | no mapa [3.3, 3.3, 3.4]
distância do 1º ao 2º e ao 3º: de verdade [63, 632] | no mapa [40, 80]
```

O grupo do meio é **dez vezes** mais largo e, no mapa, os três têm o mesmo tamanho. O terceiro está dez vezes mais longe que o segundo e aparece só **duas** vezes mais longe. Tamanho e distância foram apagados. Restou a vizinhança.

## UMAP e vizinhanças

O **UMAP** segue ideia parecida: monta uma rede de quem é vizinho de quem e procura um desenho plano que a respeite. Costuma ser mais rápido em bases grandes e tem uma vantagem prática: sabe colocar pontos **novos** num mapa pronto, com `transform`.

```py
import warnings

warnings.filterwarnings("ignore")  # ele avisa que, com semente fixa, usa um núcleo só
import umap

for viz in (5, 30):
    u = umap.UMAP(n_neighbors=viz, min_dist=0.1, random_state=0).fit(X[:800])
    novos = (
        KNeighborsClassifier(5).fit(u.embedding_, y[:800]).score(u.transform(X[800:]), y[800:])
    )
    print(
        f"UMAP com {viz:2} vizinhos: no mapa {cross_val_score(KNeighborsClassifier(5), u.embedding_, y[:800], cv=5).mean():.2f} | 200 pontos novos, colocados depois: {novos:.2f}"
    )
```

```text
UMAP com  5 vizinhos: no mapa 0.95 | 200 pontos novos, colocados depois: 0.94
UMAP com 30 vizinhos: no mapa 0.92 | 200 pontos novos, colocados depois: 0.93
```

`n_neighbors` faz o papel da perplexidade. `min_dist` diz o quanto os pontos podem se apertar no desenho: é estética, e não dado.

## Autoencoders e espaço latente

Um **autoencoder** é uma rede com um **gargalo**. A primeira metade espreme 64 números em poucos. A segunda tenta refazer os 64 a partir deles. Se consegue, o essencial passou pelo gargalo. Os números do meio são o **espaço latente**:

```py
import torch
from torch import nn

torch.manual_seed(0)
torch.set_num_threads(4)
D = torch.tensor(X, dtype=torch.float32)

def rede(gargalo):
    return nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, gargalo)), nn.Sequential(
        nn.Linear(gargalo, 32), nn.ReLU(), nn.Linear(32, 64)
    )

for g in (2, 8):
    cod, dec = rede(g)
    o = torch.optim.Adam([*cod.parameters(), *dec.parameters()], lr=0.005)
    for _ in range(1500):
        o.zero_grad()
        erro = ((dec(cod(D[:800])) - D[:800]) ** 2).mean()
        erro.backward()
        o.step()
    with torch.no_grad():
        e = ((dec(cod(D[800:])) - D[800:]) ** 2).mean().item()
    pca = PCA(g).fit(X[:800])
    ep = ((pca.inverse_transform(pca.transform(X[800:])) - X[800:]) ** 2).mean()
    print(f"gargalo de {g}: erro ao refazer imagens novas {e:.4f} | PCA com {g}: {ep:.4f}")
```

```text
gargalo de 2: erro ao refazer imagens novas 0.0442 | PCA com 2: 0.0553
gargalo de 8: erro ao refazer imagens novas 0.0196 | PCA com 8: 0.0261
```

Com o mesmo tamanho de resumo, o autoencoder refaz as imagens com menos erro, porque pode dobrar o papel. O preço é treinar uma rede, com semente, taxa e parada para escolher. Com poucos dados, o PCA costuma bastar.

Se você tirar as curvas (os `ReLU`), o autoencoder aprende praticamente a mesma coisa que o PCA. As redes são vistas com calma em [rede neural densa](/conceitos/rede-neural-densa).

| Quero… | Use |
| --- | --- |
| Menos colunas para outro modelo | PCA |
| Um mapa para **olhar** | UMAP ou t-SNE |
| Comprimir imagens ou sinais, com muitos dados | Autoencoder |

> [!sim] Pinte o mapa com o que você já sabe
>
> Cor por plano, por data, por fonte do arquivo. Se os grupos do mapa seguem a **fonte**, você descobriu um defeito de coleta, e não um segmento.

> [!nao] Agrupar em cima do t-SNE
>
> Ele separa até o que não tem grupo. Rode a clusterização nos dados, ou no PCA, e use o mapa só para mostrar.

> [!atencao] O t-SNE não aceita pontos novos
>
> Ele não aprende uma regra, só ajeita aquele conjunto. Chegou gente nova, o mapa é refeito, e todos mudam de lugar. Para um painel que atualiza toda semana, isso confunde quem olha: prefira PCA ou UMAP salvo.
