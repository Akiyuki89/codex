> [!definicao]
>
> Sem resposta certa, não há acurácia. **Validar clusters** é fazer três perguntas: os grupos são **separados**? Aparecem **de novo** com outros dados? E **servem** para decidir alguma coisa?

> [!analogia] A gaveta de talheres
>
> Garfos, facas, colheres. Você arruma, e a sua irmã, noutro dia, arruma **igual**: os grupos existem. Agora junte uma caixa de **botões** de todos os tamanhos e cores. Você separa por cor, ela, por tamanho. Os dois jeitos ficam bonitos e não concordam. E uma gaveta separada por “cor do cabo” é possível, e não ajuda **ninguém** a pôr a mesa.

```animacao
gaveta-de-talheres-ml
```

## Silhueta e Davies–Bouldin

A **silhueta** de um ponto usa duas distâncias médias: **a**, até os colegas do próprio grupo, e **b**, até o grupo vizinho mais próximo.

```text
silhueta = (b − a) ÷ o maior dos dois          vai de −1 a 1

a = 1, b = 5:   4 ÷ 5 = 0,8      bem no lugar
a = 3, b = 3:   0                 em cima do muro
a = 5, b = 2:  −0,6               parece estar no grupo errado
```

O **Davies–Bouldin** compara o tamanho dos grupos com a distância entre eles. Para ele, **menor** é melhor.

```py
import numpy as np
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score, davies_bouldin_score, silhouette_score

rng = np.random.default_rng(31)
com = np.vstack(
    [rng.normal(c, 0.9, (150, 2)) for c in ([0, 0], [6, 0], [0, 6], [6, 6])]
)  # quatro grupos de verdade
sem = rng.normal(3, 2, (600, 2))  # um borrão só, sem grupos
print("k    com grupos: silhueta  D-B    sem grupos: silhueta  D-B")
for k in range(2, 7):
    v = [
        f(X, KMeans(k, n_init=10, random_state=0).fit_predict(X))
        for X in (com, sem)
        for f in (silhouette_score, davies_bouldin_score)
    ]
    print(f"{k} {v[0]:>19.2f} {v[1]:>6.2f} {v[2]:>21.2f} {v[3]:>6.2f}")
```

```text
k    com grupos: silhueta  D-B    sem grupos: silhueta  D-B
2                0.47   1.03                  0.32   1.21
3                0.55   0.62                  0.35   0.90
4                0.70   0.40                  0.34   0.93
5                0.61   0.69                  0.34   0.88
6                0.51   0.88                  0.34   0.84
```

Com grupos de verdade, há um pico claro em **k = 4**. Sem grupo nenhum, a silhueta fica morna em todos os k, e **algum** sempre é o maior. O índice compara opções. Ele não diz se há grupos.

Outro cuidado: os dois gostam de grupos **redondos**. Para [duas luas](/conceitos/clusterizacao-hierarquica-e-dbscan) bem separadas, o k-means errado pode tirar nota maior que o DBSCAN certo.

## Estabilidade em reamostragens

Se os grupos existem, devem reaparecer em outra amostra. Sorteie metade dos dados, agrupe. Sorteie outra metade, agrupe. Nos pontos comuns, os dois concordam?

O **índice de Rand ajustado** (ARI) mede a concordância sem ligar para os números dos grupos: 1 é igual, e perto de 0 é acaso.

```py
def estabilidade(X, k, vezes=30):
    r = np.random.default_rng(0)
    notas = []
    for _ in range(vezes):
        i, j = r.choice(len(X), len(X) // 2, replace=False), r.choice(
            len(X), len(X) // 2, replace=False
        )
        a, b = KMeans(k, n_init=5, random_state=0).fit(X[i]), KMeans(
            k, n_init=5, random_state=1
        ).fit(X[j])
        notas.append(
            adjusted_rand_score(a.predict(X), b.predict(X))
        )  # os dois rotulam todo mundo
    return np.mean(notas)

print("k   com grupos   sem grupos")
for k in (2, 3, 4, 5, 6):
    print(f"{k} {estabilidade(com, k):>10.2f} {estabilidade(sem, k):>12.2f}")
```

```text
k   com grupos   sem grupos
2       0.63         0.51
3       0.80         0.75
4       1.00         0.72
5       0.85         0.61
6       0.78         0.63
```

Com grupos de verdade e k certo, a concordância é **1,00**. No borrão, nenhum k passa de 0,75: cada amostra corta o bolo num lugar diferente. Um valor alto não basta como prova, mas um baixo é um bom motivo para desistir.

Com datas, a prova mais dura é outra: agrupe **janeiro**, agrupe **fevereiro** e compare.

## Perfil, cobertura e ação por segmento

A última prova é humana. Monte uma tabela com três colunas:

```py
import pandas as pd

n = 900
tipo = rng.choice(3, n, p=[0.6, 0.3, 0.1])
t = pd.DataFrame(
    {
        "visitas": rng.poisson(np.array([2, 12, 9])[tipo]),
        "compras": rng.poisson(np.array([1, 2, 9])[tipo]),
        "ticket": rng.normal(np.array([40, 50, 45])[tipo], 10),
    }
)
z = (t - t.mean()) / t.std()
t["grupo"] = KMeans(3, n_init=10, random_state=0).fit_predict(z)
perfil = t.groupby("grupo").mean().round(1)
perfil["cobertura"] = t["grupo"].value_counts(normalize=True).round(2)
print(perfil.sort_values("compras").to_string())
print("média geral:", t.drop(columns="grupo").mean().round(1).to_dict())
```

```text
       visitas  compras  ticket  cobertura
grupo                                     
0          2.1      1.0    40.4       0.60
1         12.3      2.0    51.3       0.30
2          8.8      9.6    45.4       0.09
média geral: {'visitas': 5.8, 'compras': 2.1, 'ticket': 44.2}
```

Compare cada linha com a **média geral** e pergunte:

- **Perfil:** dá para descrever o grupo em uma frase?
- **Cobertura:** que fatia da base ele tem? Um grupo com 0,3% dos clientes raramente paga uma campanha.
- **Ação:** o que você faria **diferente** com ele? Se dois grupos recebem o mesmo tratamento, junte-os.

Aqui, a leitura sai fácil: “entra pouco e compra pouco” (60%), “entra muito e só olha” (30%) e “compra muito” (9%). O `ticket` é quase igual em todos: essa pista não separa ninguém e pode sair. E as ações são três: reativar, dar um empurrão, cuidar bem.

> [!sim] Comece pela ação
>
> “Temos três tipos de e-mail para mandar.” Então, três grupos bastam, mesmo que o índice prefira cinco.

> [!nao] Testar se os grupos são diferentes nas pistas que os criaram
>
> Claro que são: foram separados por elas. O teste honesto usa algo que **não** entrou no agrupamento, como a renovação três meses depois.

> [!atencao] Às vezes, a resposta é “não há grupos”
>
> Muitos dados são um borrão contínuo, dos que usam pouco aos que usam muito. Cortar em faixas (“baixo, médio, alto”) é útil e honesto. Só não chame as faixas de descoberta.
