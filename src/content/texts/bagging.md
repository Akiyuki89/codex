> [!definicao]
>
> **Bagging** (de *bootstrap aggregating*) é treinar o **mesmo** tipo de modelo muitas vezes, cada vez com um **sorteio diferente** dos dados, e juntar as respostas. Um exagero de uma árvore é compensado pelo exagero contrário de outra.

> [!analogia] Quantas balas há no pote?
>
> Na festa da escola, cada pessoa chuta quantas balas há no pote de vidro. Um diz 150, outro diz 900. Quase todos erram **feio**. A **média** dos cem palpites costuma chegar bem perto. Os exageros para cima e para baixo se cancelam. Com uma condição: se todos copiarem o palpite do primeiro, a média é só o erro **dele**, repetido cem vezes.

```animacao
balas-no-pote-ml
```

## Amostras bootstrap

O **bootstrap** sorteia, do treino, uma amostra do **mesmo tamanho, com repetição**. Alguns exemplos saem duas ou três vezes. Outros, nenhuma. Está em [amostragem e bootstrap](/conceitos/amostragem-e-bootstrap).

```py
import numpy as np
rng = np.random.default_rng(23)
print("um sorteio de 10:", sorted(rng.integers(0, 10, 10).tolist()))
fora = [1 - len(np.unique(rng.integers(0, 1000, 1000))) / 1000 for _ in range(200)]
print(f"em média, {np.mean(fora):.1%} dos exemplos ficam de fora")
```

```text
um sorteio de 10: [0, 1, 1, 1, 2, 4, 6, 6, 6, 6]
em média, 36.8% dos exemplos ficam de fora
```

Pouco mais de **um terço** fica de fora de cada sorteio. Guarde essa informação.

Agora, uma árvore sem limite contra a média de muitas:

```py
from sklearn.datasets import make_classification
from sklearn.ensemble import BaggingClassifier
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(4000, n_features=20, n_informative=6, flip_y=0.1, random_state=23)
Xa, ya, Xt, yt = X[:1000], y[:1000], X[1000:], y[1000:]
print(
    "uma árvore:", DecisionTreeClassifier(random_state=0).fit(Xa, ya).score(Xt, yt).__round__(3)
)
for n in (5, 25, 100, 400):
    b = BaggingClassifier(
        DecisionTreeClassifier(), n_estimators=n, n_jobs=4, random_state=0
    ).fit(Xa, ya)
    print(f"{n:3} árvores:  {b.score(Xt, yt):.3f}")
```

```text
uma árvore: 0.766
  5 árvores:  0.823
 25 árvores:  0.851
100 árvores:  0.858
400 árvores:  0.859
```

O ganho grande vem nas primeiras dezenas. Depois, ele **estaciona**. Mais árvores não fazem decorar: só custam tempo e memória.

## Diversidade e correlação entre árvores

A média só cancela o que é **diferente**. Suponha que cada árvore tenha um erro que balança com variância 1, e que duas árvores quaisquer concordem no erro com **correlação** ρ (lê-se “rô”: 0 é independente, 1 é idêntica). A variância da média de *n* árvores é:

```text
variância da média = ρ + (1 − ρ) ÷ n

n = 100, ρ = 0:    0 + 1 ÷ 100      = 0,01      quase sumiu
n = 100, ρ = 0,5:  0,5 + 0,5 ÷ 100  = 0,505     travou na metade
```

Por mais árvores que você ponha, sobra o ρ. Conferindo com números sorteados:

```py
for rho in (0, 0.2, 0.5, 0.9):
    comum = rng.normal(size=(20000, 1))
    proprio = rng.normal(size=(20000, 100))
    erros = np.sqrt(rho) * comum + np.sqrt(1 - rho) * proprio
    print(
        f"correlação {rho}: uma árvore {erros[:, 0].var():.2f} | média de 100 {erros.mean(axis=1).var():.3f}"
    )
```

```text
correlação 0: uma árvore 1.01 | média de 100 0.010
correlação 0.2: uma árvore 1.00 | média de 100 0.210
correlação 0.5: uma árvore 1.01 | média de 100 0.511
correlação 0.9: uma árvore 1.02 | média de 100 0.914
```

No bagging, as árvores veem sorteios do **mesmo** treino. Se há uma pista muito forte, quase todas começam por ela e ficam parecidas. A [Random Forest](/conceitos/random-forest) nasceu para atacar esse ρ.

Repare também no que a média **não** conserta: se todas as árvores erram para o **mesmo** lado, a média erra junto. Bagging reduz a instabilidade (*variância*), e não o erro sistemático (*viés*). Por isso, use árvores fundas, que erram para todo lado.

## Erro out-of-bag e suas limitações

Cada exemplo ficou de fora do sorteio de cerca de um terço das árvores. Essas árvores **nunca o viram**. Pergunte só a elas, e você tem uma avaliação sem separar validação. É o erro ***out-of-bag*** (OOB, “fora do saco”):

```py
b = BaggingClassifier(
    DecisionTreeClassifier(), n_estimators=300, oob_score=True, n_jobs=4, random_state=0
).fit(Xa, ya)
print(
    f"treino {b.score(Xa, ya):.3f} | out-of-bag {b.oob_score_:.3f} | teste {b.score(Xt, yt):.3f}"
)
```

```text
treino 1.000 | out-of-bag 0.844 | teste 0.860
```

No treino, a nota perfeita não diz nada. O OOB deu 0,844, perto dos 0,860 do teste, sem gastar um exemplo. Ele tende a sair um pouco **pessimista**: para cada exemplo, só um terço das árvores vota, e um júri menor erra mais.

Os limites dele:

- **Supõe linhas independentes.** Se a mesma conta tem dez linhas, umas caem dentro e outras fora do sorteio, e a árvore já conhece a conta. O OOB fica otimista, como no [vazamento por grupo](/conceitos/vazamento-de-dados-em-ml).
- **Ignora o tempo.** Ele mistura passado e futuro.
- **Gasta-se com o uso.** Se você escolher configurações olhando para ele, ele deixa de ser neutro.
- **Precisa de muitas árvores.** Com dez, alguns exemplos nunca ficam de fora.

> [!sim] Use o OOB para checagens rápidas
>
> Ele sai de graça no `fit`. A decisão final fica com uma validação feita do jeito que o modelo será usado.

> [!nao] Fazer bagging de modelo estável
>
> A média de cem regressões lineares é quase a mesma regressão linear. Só ganha quem muda muito de um sorteio para outro.

> [!atencao] Vale para mais que árvores
>
> O `BaggingClassifier` aceita qualquer modelo, e `max_samples` e `max_features` controlam o tamanho dos sorteios. Um uso esperto: treinar cada cópia com um sorteio **equilibrado** das classes, quando uma é rara.
