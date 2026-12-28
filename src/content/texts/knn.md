> [!definicao]
>
> **KNN** (*k-nearest neighbors*, os k vizinhos mais próximos) responde a um caso novo olhando os **k exemplos mais parecidos**. Em classificação, os vizinhos **votam**. Em regressão, ele tira a **média** deles.

> [!analogia] A rua que alaga
>
> Você vai alugar uma casa e quer saber se ali **alaga**. Não estuda o relevo: bate na porta dos **vizinhos mais próximos** e pergunta. Um vizinho só pode ser exagerado. Cinco dão uma boa ideia. Perguntar à **cidade inteira** não serve: a resposta vira a da cidade, e não a da sua rua.

```animacao
rua-que-alaga-ml
```

## Escolha de k e ponderação

O **k** é quantos vizinhos consultar. Vamos variar:

```py
import numpy as np
from sklearn.datasets import make_moons
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

X, y = make_moons(600, noise=0.35, random_state=22)
Xt, yt = make_moons(5000, noise=0.35, random_state=99)
print("k     treino   teste")
for k in (1, 5, 25, 100, 500):
    m = KNeighborsClassifier(n_neighbors=k).fit(X, y)
    print(f"{k:<4} {m.score(X, y):>7.3f} {m.score(Xt, yt):>7.3f}")
```

```text
k     treino   teste
1      1.000   0.846
5      0.917   0.868
25     0.905   0.881
100    0.897   0.883
500    0.733   0.737
```

- **k = 1:** acerta 100% do treino, porque o vizinho mais próximo de cada ponto é **ele mesmo**. É pura decoreba.
- **k no meio:** o ruído de um vizinho é compensado pelos outros.
- **k enorme:** quase todo mundo vota em tudo, e a rua vira a cidade.

Escolha o k por [validação cruzada](/conceitos/validacao-cruzada). Com duas classes, um k **ímpar** evita empate.

A **ponderação** dá mais voz a quem está mais perto. Com `weights="distance"`, um vizinho na metade da distância vale o dobro:

```py
for peso in ("uniform", "distance"):
    m = KNeighborsClassifier(25, weights=peso).fit(
        [[0], [0.1]] + [[2 + i / 100] for i in range(23)], [1, 1] + [0] * 23
    )
    print(
        f"{peso:9} em x = 0,05: classe {m.predict([[0.05]])[0]}, chance da classe 1: {m.predict_proba([[0.05]])[0, 1]:.2f}"
    )
```

```text
uniform   em x = 0,05: classe 0, chance da classe 1: 0.08
distance  em x = 0,05: classe 1, chance da classe 1: 0.78
```

Dois vizinhos colados dizem 1. Vinte e três, distantes, dizem 0. Sem peso, a multidão distante ganha.

## Distâncias e normalização

“Perto” depende de como se mede. As opções estão em [vetores e distâncias](/conceitos/vetores-e-distancias): em linha reta (euclidiana), andando por quarteirões (Manhattan) ou pelo ângulo (cosseno).

A **unidade** pesa ainda mais. Compare três contas:

```py
from sklearn.preprocessing import StandardScaler

#                 gasto (R$)  dias sem usar
contas = np.array([[5000, 1], [5010, 29], [5200, 1]])
d = lambda a, b: round(float(np.linalg.norm(a - b)), 1)
print("sem escala: até a 2ª", d(contas[0], contas[1]), "| até a 3ª", d(contas[0], contas[2]))

base = np.random.default_rng(0).normal([5000, 15], [2000, 8], (1000, 2))
z = StandardScaler().fit(base).transform(contas)
print("com escala: até a 2ª", d(z[0], z[1]), "| até a 3ª", d(z[0], z[2]))
```

```text
sem escala: até a 2ª 29.7 | até a 3ª 200.0
com escala: até a 2ª 3.6 | até a 3ª 0.1
```

A primeira conta usou ontem e gasta 5.000. A terceira usou ontem e gasta 5.200: é a parecida. A segunda sumiu há um mês. Sem escala, o KNN escolhe a **segunda**, porque os reais são números maiores que os dias. **Padronize sempre.**

## Maldição da dimensionalidade

E se houver 100 pistas, quase todas inúteis? Cada pista inútil soma um pouco de distância ao acaso. Somadas, elas afogam as que importam:

```py
rng = np.random.default_rng(22)
print("pistas inúteis   acerto   o mais perto ÷ o mais longe")
for extra in (0, 5, 50, 500):
    lixo = rng.normal(0, 0.8, (600, extra))
    Z = np.hstack([X, lixo])
    dist = np.linalg.norm(Z[1:] - Z[0], axis=1)
    print(
        f"{extra:<15} {cross_val_score(KNeighborsClassifier(25), Z, y, cv=5).mean():>7.3f} {dist.min() / dist.max():>15.2f}"
    )
```

```text
pistas inúteis   acerto   o mais perto ÷ o mais longe
0                 0.908            0.02
5                 0.823            0.23
50                0.720            0.59
500               0.583            0.83
```

Olhe a última coluna. Com 2 pistas, o vizinho mais próximo está **muito** mais perto que o mais distante. Com 500, ele está quase tão longe quanto qualquer um. Quando todos são igualmente distantes, perguntar ao “vizinho” é perguntar a um desconhecido.

As saídas: tirar pistas inúteis ou comprimir com [PCA](/conceitos/pca).

> [!sim] Mostre os vizinhos
>
> “Esta conta está em risco porque se parece com estas cinco, e quatro foram embora.” Poucos modelos se explicam tão bem.

> [!nao] Usar com pistas categóricas viradas em número
>
> “Plano 3” não está a duas ruas do “plano 1”. Use one-hot ou uma distância própria para categorias.

> [!atencao] Você já usa KNN sem saber
>
> A busca por significado, dos sistemas com IA, é KNN em vetores de texto. Lá as pistas são centenas e **não** são lixo: foram treinadas para que distância pequena queira dizer assunto parecido. Veja [busca vetorial exata](/conceitos/busca-vetorial-exata).
