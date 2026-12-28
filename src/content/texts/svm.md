> [!definicao]
>
> A **SVM** (*support vector machine*, máquina de vetores de suporte) é um classificador que procura a fronteira com a **maior folga** até os dois grupos. Essa folga se chama **margem**.

> [!analogia] O corredor entre as torcidas
>
> A polícia separa duas torcidas com um corredor. Dá para passar a fita em muitos lugares. A melhor posição é a que deixa o corredor **mais largo**, porque qualquer empurrão não encosta no outro lado. Quem define o corredor são **só os torcedores da beirada**. Quem está lá no fundo pode ir comprar pipoca, que a fita não se move.

```animacao
corredor-entre-torcidas-ml
```

## Hiperplano e vetores de suporte

Com duas pistas, a fronteira é uma **reta**. Com três, uma **folha de papel** no ar. Com mais, o nome geral é **hiperplano**: a mesma ideia, sem desenho.

Muitas retas separam os grupos. A SVM fica com a de margem máxima, e os pontos que **tocam** a margem são os **vetores de suporte**:

```py
import numpy as np
from sklearn.svm import SVC

X = np.array([[1, 1], [2, 1], [1, 2], [0, 0], [5, 5], [6, 5], [5, 6], [8, 8]])
y = np.array([0, 0, 0, 0, 1, 1, 1, 1])
m = SVC(kernel="linear", C=1000).fit(X, y)
print("vetores de suporte:", m.support_vectors_.tolist())
print("largura da rua:", round(2 / np.linalg.norm(m.coef_), 2))

sem_fundo = SVC(kernel="linear", C=1000).fit(X[[1, 2, 4]], y[[1, 2, 4]])
print("só com os da beirada, a mesma fronteira?", np.allclose(m.coef_, sem_fundo.coef_, atol=1e-2))
```

```text
vetores de suporte: [[2.0, 1.0], [1.0, 2.0], [5.0, 5.0]]
largura da rua: 4.95
só com os da beirada, a mesma fronteira? True
```

Oito pontos, e só os da beirada seguram a fronteira. Treinar sem os outros dá o **mesmo** modelo.

## Margem flexível, hinge loss e C

Na vida real, os grupos se **misturam**, e nenhuma rua fica vazia. A **margem flexível** aceita invasores, mas cobra multa de cada um. A multa é a ***hinge loss*** (perda de dobradiça):

```text
multa = máximo entre 0 e (1 − lado × nota)          lado é +1 ou −1

nota  2, lado certo:   máx(0, 1 − 2)   = 0      longe da rua, sem multa
nota  0,3, lado certo: máx(0, 1 − 0,3) = 0,7    lado certo, mas dentro da rua
nota −1, lado errado:  máx(0, 1 + 1)   = 2      do outro lado
```

O `C` é o **preço** da multa. Alto: “ninguém entra na rua”, e ela fica estreita. Baixo: rua larga, com alguns invasores.

```py
from sklearn.datasets import make_blobs

Xb, yb = make_blobs(300, centers=[[0, 0], [2.5, 2.5]], cluster_std=1.2, random_state=22)
for C in (0.001, 0.01, 1):
    m = SVC(kernel="linear", C=C).fit(Xb, yb)
    print(
        f"C = {C:<5} rua de {2 / np.linalg.norm(m.coef_):.2f} | vetores de suporte: {m.n_support_.sum():3} | acerto no treino {m.score(Xb, yb):.3f}"
    )
```

```text
C = 0.001 rua de 5.74 | vetores de suporte: 252 | acerto no treino 0.910
C = 0.01  rua de 2.89 | vetores de suporte: 122 | acerto no treino 0.910
C = 1     rua de 1.78 | vetores de suporte:  65 | acerto no treino 0.907
```

Atenção ao sentido: aqui, `C` **maior** é regularização **menor**. É o contrário do `alpha` do [Ridge](/conceitos/regularizacao-ridge-e-lasso).

## Kernel linear, polinomial e RBF

E quando nenhuma reta serve? Imagine um grupo no centro e outro em anel, em volta. No papel, não há reta que separe. Mas suba cada ponto a uma altura igual à distância até o centro: o miolo fica embaixo, o anel fica em cima, e uma **folha** passa no meio.

O **kernel** faz isso sem construir a altura. Ele é uma função que diz o quanto dois pontos são **parecidos**, como se já estivessem lá em cima:

| Kernel | Ideia | Fronteira |
| --- | --- | --- |
| Linear | Produto escalar comum | Reta |
| Polinomial | Combina pistas entre si, até um grau | Curva suave |
| **RBF** | Perto vale quase 1, e longe vale quase 0 | Qualquer formato |

```py
from sklearn.datasets import make_circles
from sklearn.model_selection import cross_val_score

Xc, yc = make_circles(400, noise=0.12, factor=0.4, random_state=22)
for k in ("linear", "poly", "rbf"):
    print(f"{k:7}", cross_val_score(SVC(kernel=k, degree=2), Xc, yc, cv=5).mean().round(3))

a, b, c = np.array([0, 0]), np.array([0.5, 0]), np.array([3, 0])
rbf = lambda u, v, gamma=1: np.exp(-gamma * ((u - v) ** 2).sum())
print("semelhança RBF: perto", rbf(a, b).round(2), "| longe", rbf(a, c).round(4))
```

```text
linear  0.555
poly    0.992
rbf     0.992
semelhança RBF: perto 0.78 | longe 0.0001
```

A reta fica perto do cara ou coroa. O polinomial de grau 2 e o RBF resolvem, porque um círculo é exatamente uma soma de quadrados.

A nota final é uma soma sobre os vetores de suporte: “pareço com estes do sim, e pouco com aqueles do não”. Lembra o [KNN](/conceitos/knn), com um grupo de vizinhos escolhido no treino.

> [!sim] Padronize as pistas
>
> A margem e o RBF são feitos de distância. Uma pista em reais esmaga uma em dias.

> [!nao] Tratar a saída como probabilidade
>
> `decision_function` diz de que lado e quão longe. Para ter chance, envolva em `CalibratedClassifierCV`. O antigo `probability=True` foi descontinuado no scikit-learn 1.10.

> [!atencao] SVM hoje
>
> Ela brilhou por anos e segue ótima com **poucos exemplos e muitas pistas**, como textos curtos com `LinearSVC`. Em tabelas grandes, o [boosting](/conceitos/gradient-boosting) costuma dar menos trabalho e treinar mais rápido.
