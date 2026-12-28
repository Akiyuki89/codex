> [!definicao]
>
> Treinar um modelo é entregar a ele uma tabela de **pistas** (`X`) e uma lista de **respostas** (`y`). Ele ajusta seus números internos (`fit`). Depois, recebe pistas novas e devolve um palpite (`predict`).

> [!analogia] A autoescola
>
> Nas **aulas**, o instrutor mostra a situação e diz o que fazer: “carro freou, pise no freio”. É o `fit`. Na **rua**, a situação é nova e não há instrutor ao lado: você decide. É o `predict`. E há o quanto você está **seguro**: “acho que dá para passar… 60%”. É o `predict_proba`.

```animacao
autoescola-ml
```

## Matriz X e vetor y

Cada **linha** é uma conta de cliente. Cada **coluna** é uma pista. O `y` tem uma resposta por linha, **na mesma ordem**: 1 se a conta parou de usar, 0 se continuou.

```py
import numpy as np

#              dias sem usar, dias de uso no mês
X = np.array([[1, 22], [2, 15], [0, 28], [3, 12], [11, 7],
              [12, 4], [20, 2], [15, 6], [25, 1], [4, 11]])
y = np.array([0, 0, 0, 0, 0, 1, 1, 1, 1, 1])
print("X:", X.shape, "| y:", y.shape)
```

```text
X: (10, 2) | y: (10,)
```

`(10, 2)` se lê “10 linhas, 2 colunas”. O `y` tem 10 itens. O nome `X` é maiúsculo porque é uma tabela (matriz), e `y` é minúsculo porque é uma lista (vetor).

O erro mais comum do primeiro dia é passar **uma** pista só como lista:

```py
from sklearn.linear_model import LogisticRegression
LogisticRegression().fit(X[:, 0], y)
```

```text
ValueError: Expected 2D array, got 1D array instead:
array=[ 1.  2.  0.  3. 11. 12. 20. 15. 25.  4.].
Reshape your data either using array.reshape(-1, 1) if your data has a single feature or array.reshape(1, -1) if it contains a single sample.
```

O modelo quer sempre uma **tabela**, mesmo com uma coluna. Use `X[:, [0]]`, com dois colchetes.

## Estimador, ajuste e predição

**Estimador** é o nome que o scikit-learn dá a qualquer objeto que aprende com dados. Todos seguem os mesmos três passos:

```py
from sklearn.linear_model import LogisticRegression

modelo = LogisticRegression()          # 1. escolher, com as configurações
modelo.fit(X, y)                       # 2. aprender
novas = np.array([[18, 3], [1, 20]])
print("respostas:", modelo.predict(novas))       # 3. responder
print("o que aprendeu:", modelo.coef_.round(2), modelo.intercept_.round(2))
```

```text
respostas: [1 0]
o que aprendeu: [[ 0.01 -0.39]] [3.48]
```

A primeira conta está parada há 18 dias: o modelo diz 1, “vai parar”. A segunda usou ontem: 0.

O que termina com `_`, como `coef_`, foi **aprendido** no `fit`. O que você passou nos parênteses, ao criar, foi **escolhido** por você: são os hiperparâmetros.

Trocar de modelo é trocar uma linha. O resto não muda:

```py
from sklearn.tree import DecisionTreeClassifier
print("árvore:", DecisionTreeClassifier(max_depth=1).fit(X, y).predict(novas))
```

```text
árvore: [1 0]
```

## predict_proba e decision_function

`predict` esconde a **dúvida**. Uma conta com 51% e outra com 99% recebem o mesmo 1. As notas mostram a diferença:

```py
casos = np.array([[18, 3], [8, 8], [1, 20]])
print("probabilidades:\n", modelo.predict_proba(casos).round(3))
print("nota crua:", modelo.decision_function(casos).round(2))
print("classes:", modelo.classes_)
```

```text
probabilidades:
 [[0.072 0.928]
 [0.378 0.622]
 [0.986 0.014]]
nota crua: [ 2.56  0.5  -4.22]
classes: [0 1]
```

- `predict_proba` devolve **uma coluna por classe**, na ordem de `classes_`. A segunda, `[:, 1]`, é a chance de parar. Cada linha soma 1.
- `decision_function` devolve uma nota **sem limite**. Positiva pende para a classe 1. Quanto mais longe do zero, mais seguro.

Na regressão logística, a nota crua vira probabilidade pela [sigmoide](/conceitos/funcoes-e-derivadas-para-ml). Nem todo modelo tem os dois métodos: a SVM, por exemplo, só oferece a nota crua.

O `predict` faz uma conta que você pode fazer à mão, com o **corte** que quiser:

```py
p = modelo.predict_proba(X)[:, 1]
print("corte 0,5:", (p >= 0.5).astype(int))
print("corte 0,3:", (p >= 0.3).astype(int))
print("resposta: ", y)
```

```text
corte 0,5: [0 0 0 0 1 1 1 1 1 0]
corte 0,3: [0 0 0 0 1 1 1 1 1 1]
resposta:  [0 0 0 0 0 1 1 1 1 1]
```

Com o corte menor, a última conta, que escapava, passou a ser avisada. Baixar o corte faz o modelo avisar mais. Escolher esse número é uma decisão de negócio, em [limiar e custo do erro](/conceitos/limiar-e-custo-do-erro).

> [!sim] Guarde a nota, decida depois
>
> Salve a probabilidade, e não só o 0 ou 1. O corte pode mudar na semana que vem, sem treinar de novo.

> [!nao] Chamar de probabilidade o que é só uma nota
>
> Um 0,8 só quer dizer “8 em cada 10” se o modelo for [calibrado](/conceitos/calibracao-de-probabilidades). Antes de medir, trate como nota de ordenação.

> [!atencao] Acertou tudo no treino?
>
> Aqui, treinamos e testamos com as mesmas dez contas, para mostrar os verbos. Isso não mede nada. Para medir, separe dados que o `fit` nunca viu. É o [próximo passo](/conceitos/registrar-o-primeiro-resultado).
