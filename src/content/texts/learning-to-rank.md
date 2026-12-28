> [!definicao]
>
> **Learning to rank** (LTR) é treinar um modelo para **ordenar** uma lista: resultados de busca, produtos, candidatos de recomendação. O número que ele dá a cada item não importa. Importa **quem fica acima de quem**.

> [!analogia] A vitrine da loja
>
> Cabem cinco sapatos na vitrine. A vendedora não dá nota de 0 a 10 para cada um. Ela põe dois lado a lado e pergunta: “qual destes vai na frente?”. Trocar o primeiro com o quinto muda o dia da loja. Trocar o 80º com o 81º, no depósito, não muda nada. E cuidado com o sapato que “vende muito”: ele passou o mês **no lugar mais iluminado**.

```animacao
vitrine-da-loja-ml
```

## Abordagens pointwise, pairwise e listwise

- **Pointwise**: para cada item, preveja a nota. Depois, ordene. É regressão comum.
- **Pairwise**: para cada **par** da mesma consulta, preveja quem vence. Acertar a ordem é a meta.
- **Listwise**: olhe a **lista toda** e melhore uma medida dela, como o [NDCG](/conceitos/qualidade-da-recomendacao).

## Grupos de consulta e graus de relevância

Os dados têm uma linha por par **consulta e item**. A consulta forma um **grupo**. E a resposta é um **grau de relevância**: 0 (nada a ver), 1 (serve), 2 (bom), 3 (exatamente isto).

Aqui, 600 buscas com 20 produtos cada. Um detalhe comum: há buscas em que **todos** os textos batem bem, e outras em que nenhum bate. O número só tem sentido **dentro** da busca.

```py ordenar.py
import numpy as np, pandas as pd
from lightgbm import LGBMRanker, LGBMRegressor
from sklearn.metrics import ndcg_score

rng = np.random.default_rng(36)
B, N = 600, 20
busca = np.repeat(np.arange(B), N)
texto, fama, preco = rng.normal(size=(3, B * N))
facil, exig = np.repeat(rng.normal(0, 2, B), N), np.repeat(
    rng.normal(0, 1.5, B), N
)  # o jeito de cada busca
util = 1.2 * texto + 0.6 * fama - 0.5 * preco * (texto > 0) + rng.normal(0, 0.6, B * N)
grau = np.digitize(util + exig, [0.8, 2.0, 3.0])  # 0, 1, 2 ou 3
X = pd.DataFrame({"texto": texto + facil, "fama": fama, "preco": preco})
tr, te = busca < 450, busca >= 450
print(
    "graus:",
    np.bincount(grau).tolist(),
    "| buscas em que nada serve:",
    int((grau.reshape(B, N).max(axis=1) == 0).sum()),
)

def ndcg(nota, k=5):
    g, s = grau[te].reshape(-1, N), nota.reshape(-1, N)
    ok = g.max(axis=1) > 0
    return round(float(ndcg_score(g[ok], s[ok], k=k)), 3)
```

```text
graus: [7863, 2054, 1150, 933] | buscas em que nada serve: 76
```

As buscas em que nada serve ficam fora da conta: ali, toda ordem é igual.

Na divisão entre treino e teste, a busca vai **inteira** para um lado. Metade dos itens de cada lado seria vazamento.

## LambdaMART e vieses de posição

O **LambdaMART** é [boosting](/conceitos/ferramentas-de-boosting) treinado por pares, com um toque: cada par pesa conforme **quanto o NDCG mudaria** se os dois trocassem de lugar. Errar no topo custa caro. No fundo, quase nada. No LightGBM é o objetivo `lambdarank`, e o `rank_xendcg` é um primo que olha a lista inteira:

```py ordenar.py
kw = dict(
    n_estimators=150,
    learning_rate=0.05,
    num_leaves=8,
    min_child_samples=40,
    verbose=-1,
    random_state=0,
    n_jobs=4,
)
grupos = [N] * 450  # tamanho de cada busca, na ordem das linhas
print("só pelo texto        ", ndcg(X.texto[te].to_numpy()))
print("pointwise (regressão)", ndcg(LGBMRegressor(**kw).fit(X[tr], grau[tr]).predict(X[te])))
for nome, obj in (
    ("LambdaMART (pares)   ", "lambdarank"),
    ("listwise (xendcg)    ", "rank_xendcg"),
):
    print(
        nome,
        ndcg(LGBMRanker(objective=obj, **kw).fit(X[tr], grau[tr], group=grupos).predict(X[te])),
    )
```

```text
só pelo texto         0.791
pointwise (regressão) 0.744
LambdaMART (pares)    0.897
listwise (xendcg)     0.9
```

O pointwise perdeu até para a **ordenação só pelo texto**. Ele gastou esforço descobrindo quais buscas são fáceis, o que não muda a ordem de ninguém. Os que comparam dentro da busca foram a 0,90.

Raramente há pessoas dando graus. O que há são **cliques**, e eles têm um defeito: o que está no topo é clicado porque **está no topo**. É o **viés de posição**.

```py ordenar.py
from sklearn.linear_model import LogisticRegression

ordem = np.argsort(
    np.argsort(-fama.reshape(B, N), axis=1), axis=1
).ravel()  # a vitrine antiga: por fama
olha = 1 / (1 + ordem)  # chance de a pessoa olhar aquela posição
Z = X.assign(texto=texto)[tr]
quer = np.clip(grau[tr] / 3, 0, 1)
vezes = 30
clique = rng.binomial(vezes, olha[tr] * quer)  # 30 pessoas por busca

def treina(peso_clique):  # cada clique vira um positivo com peso
    A = pd.concat([Z, Z])
    y = np.r_[np.ones(len(Z)), np.zeros(len(Z))]
    w = np.r_[peso_clique, np.maximum(vezes - peso_clique, 0)]
    return LogisticRegression().fit(A, y, sample_weight=w)

Zt = X.assign(texto=texto)[te]
for nome, w in (
    ("cliques crus", clique),
    ("cliques corrigidos pela posição", clique / olha[tr]),
):
    m = treina(w)
    print(
        f"{nome:32} pesos: texto {m.coef_[0][0]:.2f}, fama {m.coef_[0][1]:.2f} | NDCG@5 {ndcg(m.decision_function(Zt))}"
    )
```

```text
cliques crus                     pesos: texto 0.80, fama 1.45 | NDCG@5 0.766
cliques corrigidos pela posição  pesos: texto 1.11, fama 0.55 | NDCG@5 0.918
```

Com cliques crus, a fama virou a pista **mais forte** (1,45), só porque a vitrine antiga já mostrava os famosos em cima. Dividir cada clique pela chance de a posição ser vista devolve o peso ao texto, e o NDCG sobe de 0,766 para 0,918. Aqui a chance era conhecida, porque nós a inventamos. Na vida real, ela precisa ser **medida**.

> [!sim] Meça a chance de olhar
>
> Troque de lugar, ao acaso, dois itens vizinhos para uma fatia pequena das visitas. A diferença de cliques no mesmo item, em posições diferentes, mostra quanto vale cada lugar.

> [!nao] Embaralhar as linhas antes do treino
>
> O `group` do LightGBM só diz **quantas** linhas tem cada busca, na ordem. Embaralhou, misturou as buscas, e nenhum erro aparece.

> [!atencao] Comece pelo pointwise
>
> Se você já tem um modelo que prevê a chance de compra, ordenar por ela é um bom primeiro passo. Só vale trocar por um ranqueador se o NDCG subir **nas suas buscas**.
