> [!definicao]
>
> Toda redução **joga algo fora**. Avaliar é descobrir **o quê**, com três provas: dá para **refazer** o original? Os **vizinhos** continuam vizinhos? E o resultado **aguenta** uma mudança de escala ou de semente?

> [!analogia] O papel dobrado no bolso
>
> Você dobra um desenho para caber no bolso. Em casa, **desdobra**. Se ficaram só os vincos, a dobra foi boa. Se um pedaço rasgou, foi demais. E repare no papel **ainda dobrado**: dois cantos que se encostam ali podem estar em pontas **opostas** da folha. Quem só olha o papel dobrado acha que eles são vizinhos.

```animacao
papel-dobrado-ml
```

## Erro de reconstrução

Comprima, descomprima e meça a diferença. Faça isso em dados **novos**:

```py
import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

X, y = load_digits(return_X_y=True)
X = X / 16
Xa, Xt, ya, yt = train_test_split(X, y, test_size=0.4, random_state=0, stratify=y)
nada = ((Xt - Xa.mean(axis=0)) ** 2).mean()
print("componentes   variância guardada   erro ao refazer   acerto de um classificador")
for k in (2, 5, 10, 20, 40, 64):
    p = PCA(k).fit(Xa)
    Z = p.transform(Xt)
    erro = ((p.inverse_transform(Z) - Xt) ** 2).mean()
    print(
        f"{k:>7} {p.explained_variance_ratio_.sum():>18.0%} {erro / nada:>19.0%} {LogisticRegression(max_iter=2000).fit(p.transform(Xa), ya).score(Z, yt):>18.3f}"
    )
```

```text
componentes   variância guardada   erro ao refazer   acerto de um classificador
      2                28%                 71%              0.587
      5                54%                 46%              0.858
     10                74%                 27%              0.929
     20                90%                 11%              0.951
     40                99%                  1%              0.971
     64               100%                  0%              0.972
```

Com 20 componentes, perde-se 11% do desenho e só 2 pontos percentuais do acerto. De 40 para 64, nada muda: o que sobrava era quase só ruído e bordas vazias. Já com 2, o classificador desaba.

O erro só cai quando você põe mais componentes. Ele não diz onde parar: diz o **preço** de cada parada.

## Preservação de vizinhança

Num mapa, ninguém quer refazer o original. A pergunta é outra: **quem está perto no mapa está perto de verdade?** A *trustworthiness* (confiabilidade) vai de 0 a 1 e desconta pontos quando o mapa põe lado a lado gente que era distante: os cantos do papel dobrado.

```py
from sklearn.manifold import TSNE, trustworthiness
from sklearn.neighbors import NearestNeighbors

A = X[:900]
rng = np.random.default_rng(32)
mapas = {
    "sorteio": rng.normal(size=(900, 2)),
    "PCA": PCA(2).fit_transform(A),
    "t-SNE": TSNE(random_state=0).fit_transform(A),
}
viz = (
    lambda M: NearestNeighbors(n_neighbors=11).fit(M).kneighbors(return_distance=False)[:, :10]
)

def mantidos(M):  # dos 10 vizinhos reais, quantos seguem entre os 10 do mapa?
    a, b = viz(A), viz(M)
    return np.mean([len(set(i) & set(j)) / 10 for i, j in zip(a, b)])

def ordem_geral(M):  # as distâncias grandes também se mantêm?
    i, j = rng.integers(0, 900, (2, 5000))
    d = lambda Z: np.linalg.norm(Z[i] - Z[j], axis=1)
    return np.corrcoef(d(A), d(M))[0, 1]

for nome, M in mapas.items():
    print(
        f"{nome:8} confiabilidade {trustworthiness(A, M, n_neighbors=10):.2f} | vizinhos mantidos {mantidos(M):.0%} | distâncias gerais {ordem_geral(M):.2f}"
    )
```

```text
sorteio  confiabilidade 0.51 | vizinhos mantidos 1% | distâncias gerais 0.02
PCA      confiabilidade 0.80 | vizinhos mantidos 18% | distâncias gerais 0.61
t-SNE    confiabilidade 0.99 | vizinhos mantidos 67% | distâncias gerais 0.50
```

O t-SNE mantém **67%** dos vizinhos em duas colunas, e o PCA, 18%. Olhe a última coluna: nas distâncias **gerais**, quem ganha é o PCA. Cada um preserva uma coisa. Escolha pelo que você vai afirmar: “estes dois são parecidos” ou “este grupo está longe daquele”.

## Sensibilidade à escala e à semente

Antes de mostrar um mapa a alguém, tente **quebrá-lo**. Mude uma coisa que não deveria importar e veja se a conclusão muda:

```py
from scipy.spatial import procrustes

base = TSNE(init="random", random_state=0).fit_transform(A)
dif = lambda M: procrustes(base, M)[2]  # 0: mesmo desenho, girado ou esticado; 1: nada a ver
print(
    "t-SNE com outra semente: desenho",
    [
        round(float(dif(TSNE(init="random", random_state=s).fit_transform(A))), 2)
        for s in (1, 2, 3)
    ],
    "| vizinhos mantidos",
    f"{mantidos(TSNE(init='random', random_state=1).fit_transform(A)):.0%}",
)
b = PCA(2).fit_transform(A)
q = PCA(2, random_state=1).fit_transform(A)
print("PCA com outra semente:  ", round(procrustes(b, q)[2], 2))
estragado = A.copy()
estragado[:, 20] *= 50  # uma coluna em outra unidade
print(
    "PCA com uma coluna em outra unidade: vizinhos mantidos de",
    f"{mantidos(b):.0%} para {mantidos(PCA(2).fit_transform(estragado)):.0%}",
)
```

```text
t-SNE com outra semente: desenho [0.6, 0.65, 0.58] | vizinhos mantidos 67%
PCA com outra semente:   0.0
PCA com uma coluna em outra unidade: vizinhos mantidos de 18% para 10%
```

Com outra semente, o desenho do t-SNE muda **muito** (0,6 numa escala em que 1 é “nada a ver”). E a vizinhança continua com os mesmos 67%. É exatamente o que se pode afirmar dele: quem está ao lado, sim. Onde fica o grupo, não. O PCA não depende de semente, e uma unidade trocada quase corta pela metade os vizinhos que ele mantinha.

(Aqui usamos `init="random"` para deixar a semente agir. O padrão do scikit-learn começa pelo PCA e varia menos.)

| Mexa em | Se a conclusão mudar |
| --- | --- |
| Semente | A posição dos grupos no mapa não queria dizer nada |
| Perplexidade ou vizinhos | O grupo só existe numa escala. Investigue |
| Escala das colunas | Padronize, ou explique por que não |
| Metade dos dados | O padrão era frágil |

> [!sim] Avalie pela tarefa seguinte
>
> Se a redução serve a um classificador, a nota é a **do classificador**. Se serve a uma pessoa olhando um mapa, a nota é a vizinhança.

> [!nao] Escolher o mapa mais bonito entre vinte
>
> É a mesma armadilha de [tentar muitas vezes](/conceitos/incerteza-na-comparacao-de-modelos). Mostre um e diga o que se repetiu nos outros.

> [!atencao] Um mapa é uma pergunta
>
> “Este grupinho aqui em cima é o quê?” é um ótimo uso. “Há sete tipos de cliente, veja o mapa” não é. Toda conclusão tirada de um mapa se confirma de volta nas colunas originais.
