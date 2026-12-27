> [!definicao]
>
> Nesta prática, você cria **duas luas** entrelaçadas, treina três classificadores **com e sem padronização** e **desenha** onde cada um muda de ideia.

> [!analogia] A cerca entre dois jardins
>
> Dois vizinhos plantaram canteiros em meia-lua, um **encaixado** no outro. Uma cerca **reta** corta flores dos dois. Uma cerca que **acompanha a curva** resolve. Agora imagine que o cercador mede o comprimento em passos e a largura em **milímetros**: ele acha que o terreno é uma tripa, e a cerca sai toda torta.

```animacao
cerca-entre-jardins-ml
```

## O desafio

Gere duas luas artificiais. Compare KNN, SVM linear e RBF com e sem padronização e desenhe as fronteiras.

## 1. As luas

Para ter um problema de escala, multiplicamos a primeira pista por 1.000, como se uma estivesse em metros e a outra em quilômetros:

```py luas.py
import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import train_test_split

X, y = make_moons(600, noise=0.22, random_state=22)
X[:, 0] *= 1000
Xa, Xt, ya, yt = train_test_split(X, y, test_size=0.5, random_state=0, stratify=y)
print(
    "pista 1: de",
    X[:, 0].min().round(),
    "a",
    X[:, 0].max().round(),
    "| pista 2: de",
    X[:, 1].min().round(2),
    "a",
    X[:, 1].max().round(2),
)
```

```text
pista 1: de -1446.0 a 2415.0 | pista 2: de -0.98 a 1.47
```

## 2. Seis modelos

```py luas.py
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.svm import SVC

receitas = {
    "KNN, k = 15": lambda: KNeighborsClassifier(15),
    "SVM linear": lambda: SVC(kernel="linear"),
    "SVM RBF": lambda: SVC(),
}
prontos = {}
print(f"{'':12} sem escala   com escala")
for nome, faz in receitas.items():
    cru, pad = faz().fit(Xa, ya), make_pipeline(StandardScaler(), faz()).fit(Xa, ya)
    prontos[nome, "sem"], prontos[nome, "com"] = cru, pad
    print(f"{nome:12} {cru.score(Xt, yt):>10.3f} {pad.score(Xt, yt):>12.3f}")
```

```text
             sem escala   com escala
KNN, k = 15       0.723        0.963
SVM linear        0.873        0.870
SVM RBF           0.723        0.937
```

## 3. O desenho, em texto

Faça uma grade de pontos cobrindo o plano e pergunte ao modelo a classe de cada um. Onde a resposta muda, passa a fronteira:

```py luas.py
def desenhar(m, colunas=46, linhas=13):
    gx = np.linspace(-1500, 2500, colunas)
    gy = np.linspace(1.6, -1.1, linhas)
    grade = np.array([[a, b] for b in gy for a in gx])
    p = m.predict(grade).reshape(linhas, colunas)
    return "\n".join("".join("·█"[v] for v in linha) for linha in p)

for chave in [
    ("SVM linear", "com"),
    ("SVM RBF", "com"),
    ("KNN, k = 15", "com"),
    ("KNN, k = 15", "sem"),
]:
    print(f"{chave[0]}, {chave[1]} escala")
    print(desenhar(prontos[chave]), "\n")
```

```text
SVM linear, com escala
··············································
··············································
··············································
··············································
·······································███████
······························████████████████
·····················█████████████████████████
············██████████████████████████████████
···███████████████████████████████████████████
██████████████████████████████████████████████
██████████████████████████████████████████████
██████████████████████████████████████████████
██████████████████████████████████████████████ 

SVM RBF, com escala
····································██████████
···································███████████
··································████████████
···································███████████
···································███████████
···································███████████
············███████████··········█████████████
···········███████████████████████████████████
··········████████████████████████████████████
·········█████████████████████████████████████
·········█████████████████████████████████████
·········█████████████████████████████████████
········██████████████████████████████████████ 

KNN, k = 15, com escala
·············································█
··········································████
········································██████
·····································█████████
···································███████████
···············██████············█████████████
·············██████████··········█████████████
············█████████████·····████████████████
···········███████████████████████████████████
··········████████████████████████████████████
········██████████████████████████████████████
·······███████████████████████████████████████
·····█████████████████████████████████████████ 

KNN, k = 15, sem escala
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
················██·██···██····████████████████
```

Leia os quatro desenhos:

- **SVM linear:** uma rampa. Corta a ponta das duas luas.
- **RBF e KNN com escala:** o dente no meio é a curva de uma lua entrando na outra.
- **KNN sem escala:** listras **verticais**. De cima a baixo, a resposta é a mesma: a pista 2 deixou de existir. O modelo só enxerga a pista 1, que tem números mil vezes maiores.

## 4. O desenho, em figura

O scikit-learn desenha em cores, com os pontos por cima:

```py luas.py
import matplotlib.pyplot as plt
from sklearn.inspection import DecisionBoundaryDisplay

fig, eixos = plt.subplots(2, 3, figsize=(12, 7), sharex=True, sharey=True)
for ax, (chave, m) in zip(eixos.T.flat, prontos.items()):
    DecisionBoundaryDisplay.from_estimator(
        m, X, response_method="predict", alpha=0.3, ax=ax, grid_resolution=200
    )
    ax.scatter(Xt[:, 0], Xt[:, 1], c=yt, s=8)
    ax.set_title(f"{chave[0]}, {chave[1]} escala: {m.score(Xt, yt):.2f}")
fig.savefig("fronteiras.png", dpi=110)
print("fronteiras.png gravado")
```

```text
fronteiras.png gravado
```

## O que concluir

- Com escala, KNN (0,963) e RBF (0,937) ganham da reta (0,870).
- Sem escala, os dois caem para 0,723 e ficam **piores que a reta**. Um modelo sofisticado mal alimentado perde para um simples.
- A SVM linear quase não mudou: ela pode dar um peso mil vezes menor à pista grande. Em problemas mais difíceis, a escala atrapalha até ela, porque a multa sobre os pesos deixa de ser justa.
- O número 0,723 dizia “está ruim”. As listras disseram **por quê**.

## Limitação

As luas têm duas pistas e formato conhecido, um cenário raro. Não ajustamos `k`, `C` nem `gamma`, então isto compara os **padrões**, e não o melhor de cada família. E é uma partição só: com 300 pontos de teste, uma diferença de um ou dois pontos percentuais entre os dois primeiros pode ser sorte.

## Vá além

1. Suba o ruído de 0,22 para 0,5 e desenhe de novo. O k ideal cresce?
2. Desenhe o RBF com `gamma=100`. Procure as ilhas.
3. Dê ao SVM linear as pistas `x²`, `x³` e `x × y`, com `PolynomialFeatures`. Ele aprende a curva?

> [!atencao] Em mais de duas pistas, desenhe fatias
>
> Fixe todas as outras na mediana e varie só duas. É uma foto parcial, e já mostra se a fronteira faz sentido para quem conhece o assunto.
