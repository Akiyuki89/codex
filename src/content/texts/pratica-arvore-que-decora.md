> [!definicao]
>
> Nesta prática, você faz uma árvore **memorizar** o treino, inclusive respostas **falsas**. Depois, aumenta o tamanho mínimo das folhas, vê a distância entre treino e validação encolher e compara com uma **floresta**.

> [!analogia] O terno sob medida
>
> O alfaiate ajustou o terno em cada curva do cliente: o ombro caído, a barriga do almoço, a carteira no bolso. **Nele**, ficou perfeito. No irmão, que tem quase o mesmo corpo, sobra pano e falta manga. Um terno com um pouco de **folga** fica bom nos dois. E um **saco de batata** serve em todo mundo, e não veste ninguém.

```animacao
terno-sob-medida-ml
```

## O desafio

Faça uma árvore memorizar o treino. Restrinja as folhas e compare a diferença entre treino e validação com uma floresta.

## 1. Memorizar até o que é mentira

```py decora.py
import numpy as np
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

X, y = make_classification(
    3000, n_features=15, n_informative=5, flip_y=0.15, class_sep=0.9, random_state=5
)
Xa, Xv, ya, yv = train_test_split(X, y, test_size=0.5, random_state=0, stratify=y)

sorteadas = np.random.default_rng(0).integers(0, 2, len(ya))  # respostas sem sentido nenhum
for nome, alvo in (("respostas certas", ya), ("respostas sorteadas", sorteadas)):
    a = DecisionTreeClassifier(random_state=0).fit(Xa, alvo)
    print(
        f"{nome:20} treino {a.score(Xa, alvo):.3f} | validação {a.score(Xv, yv):.3f} | {a.get_n_leaves()} folhas, {a.get_depth()} níveis"
    )
```

```text
respostas certas     treino 1.000 | validação 0.781 | 191 folhas, 22 níveis
respostas sorteadas  treino 1.000 | validação 0.491 | 312 folhas, 31 níveis
```

Ela acertou **100% de um sorteio**. Nota de treino perfeita não prova que algo foi aprendido. Prova que sobrou espaço para decorar.

## 2. Apertar as folhas

```py decora.py
print("mínimo por folha   folhas   treino   validação   distância")
for k in (1, 3, 10, 30, 100, 300, 700):
    a = DecisionTreeClassifier(min_samples_leaf=k, random_state=0).fit(Xa, ya)
    t, v = a.score(Xa, ya), a.score(Xv, yv)
    print(f"{k:>10} {a.get_n_leaves():>13} {t:>8.3f} {v:>9.3f} {t - v:>11.3f}")
```

```text
mínimo por folha   folhas   treino   validação   distância
         1           191    1.000     0.781       0.219
         3           145    0.953     0.782       0.171
        10            75    0.883     0.839       0.044
        30            38    0.849     0.819       0.029
       100            12    0.821     0.799       0.022
       300             4    0.755     0.733       0.023
       700             2    0.751     0.728       0.023
```

A distância encolhe linha a linha. A validação faz outro desenho: **sobe** até folhas de 10 e depois **cai**. São as três fases do terno:

- **Folha de 1 ou 3:** justo demais. Decora.
- **Folha de 10 a 30:** com folga.
- **Folha de 300 ou mais:** saco de batata. Treino e validação são **iguais e ruins**.

## 3. A floresta

```py decora.py
from sklearn.ensemble import RandomForestClassifier

for k in (1, 10):
    f = RandomForestClassifier(300, min_samples_leaf=k, n_jobs=4, random_state=0).fit(Xa, ya)
    t, v = f.score(Xa, ya), f.score(Xv, yv)
    print(f"floresta, mínimo {k:2}: treino {t:.3f} | validação {v:.3f} | distância {t - v:.3f}")
```

```text
floresta, mínimo  1: treino 1.000 | validação 0.871 | distância 0.129
floresta, mínimo 10: treino 0.911 | validação 0.856 | distância 0.055
```

Surpresa: a floresta tem uma distância **grande** (0,129) e a **melhor** validação de todas. Cada árvore decora coisas diferentes, e a média apaga a decoreba. Apertar as folhas da floresta diminuiu a distância e **piorou** a validação.

## 4. O resultado depende da partição?

Repetimos tudo com dez partições, comparando **par a par**:

```py decora.py
dif = []
for s in range(10):
    A, V, a_, v_ = train_test_split(X, y, test_size=0.5, random_state=s, stratify=y)
    melhor = DecisionTreeClassifier(min_samples_leaf=10, random_state=0).fit(A, a_).score(V, v_)
    dif.append(
        RandomForestClassifier(200, n_jobs=4, random_state=0).fit(A, a_).score(V, v_) - melhor
    )
print("floresta − árvore com folga:", np.round(sorted(dif), 3))
```

```text
floresta − árvore com folga: [0.019 0.033 0.041 0.044 0.047 0.051 0.054 0.055 0.058 0.071]
```

## O que concluir

- A árvore livre decorou 100% de respostas sorteadas. Nota de treino não é prova de aprendizado.
- Limitar a folha a 10 exemplos levou a validação de 0,781 para 0,839, de graça.
- A floresta chegou a 0,871 e ganhou da árvore com folga nas **dez** partições, por 2 a 7 pontos percentuais. É uma diferença consistente.
- O preço: 300 árvores no lugar de uma, e nenhuma pessoa consegue ler o conjunto. Se for preciso explicar cada decisão, a árvore de folhas largas pode ser a escolha certa.

## Limitação

Escolhemos o tamanho da folha olhando para a mesma validação que reportamos, então a nota da melhor árvore está um pouco inflada. Para um número final, use um teste que não participou da escolha. Além disso, 15% dos rótulos foram trocados de propósito. Em dados limpos, a árvore sem limite perde por menos.

## Vá além

1. Troque `flip_y` por 0 e por 0,3. O melhor tamanho de folha muda?
2. Em vez de `min_samples_leaf`, use `ccp_alpha`. Chega ao mesmo lugar?
3. Dobre o treino, de 1.500 para 3.000 exemplos. A distância diminui sozinha?

> [!atencao] Distância não é o alvo
>
> O objetivo é a **validação alta**. A árvore de uma pergunta só tem distância zero e é ruim. A floresta tem distância grande e é a melhor daqui. A distância serve para saber **o que tentar**: grande, simplifique ou traga dados. Pequena, com as duas notas baixas, dê mais liberdade ao modelo.
