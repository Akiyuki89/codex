> [!definicao]
>
> Nesta prática, você agrupa **colecionadores de cartas** por comportamento, repete **mês a mês** e verifica se as pessoas **continuam** no mesmo grupo.

> [!analogia] Os grupos no recreio
>
> Na segunda, uns jogam bola, outros trocam figurinha, e uma turma conversa na escada. São “tipos de aluno”? Volte na terça. **O pessoal da bola** é o mesmo todo dia. Já **a escada** muda sempre: quem está lá é quem brigou, ou esqueceu o lanche. O primeiro é um **tipo**. O segundo é um **momento**.

```animacao
grupos-no-recreio-ml
```

## O desafio

Agrupe colecionadores por atividade, cartas mantidas e revendidas. Repita por mês e verifique se o comportamento de cada grupo persiste.

## 1. Os dados

Uma linha por pessoa **e** mês. São três jeitos de colecionar. De propósito, os revendedores são firmes, e muita gente alterna entre casual e guardião:

```py colecao.py
import numpy as np, pandas as pd

rng = np.random.default_rng(31)
N, MESES = 800, 6
tipos = ["casual", "guardião", "revendedor"]
tipo = np.zeros((N, MESES), int)
tipo[:, 0] = rng.choice(3, N, p=[0.55, 0.30, 0.15])
passa = np.array(
    [[0.70, 0.28, 0.02], [0.45, 0.53, 0.02], [0.03, 0.02, 0.95]]
)  # chance de mudar de um mês para o outro
for m in range(1, MESES):
    tipo[:, m] = [rng.choice(3, p=passa[t]) for t in tipo[:, m - 1]]
T = tipo.ravel()
d = pd.DataFrame(
    {
        "pessoa": np.repeat(np.arange(N), MESES),
        "mes": np.tile(np.arange(1, MESES + 1), N),
        "dias_ativos": rng.binomial(30, np.array([0.12, 0.45, 0.60])[T]),
        "mantidas": rng.poisson(np.array([3, 25, 6])[T]),
        "revendidas": rng.poisson(np.array([0.5, 1.5, 30])[T]),
    }
)
print(d.groupby("mes")[["dias_ativos", "mantidas", "revendidas"]].mean().round(1).head(3))
```

```text
     dias_ativos  mantidas  revendidas
mes                                   
1            8.9      10.2         5.6
2            9.3      10.3         6.0
3            9.5      10.6         6.2
```

## 2. Agrupar o primeiro mês

Contagens têm cauda longa: uma pessoa com 60 cartas puxaria o centro. O **log** aproxima, e a padronização põe todos na mesma escala:

```py colecao.py
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, StandardScaler

pistas = ["dias_ativos", "mantidas", "revendidas"]
prep = make_pipeline(FunctionTransformer(np.log1p), StandardScaler())
m1 = d[d["mes"] == 1]
Z = prep.fit_transform(m1[pistas])
print(
    "silhueta por k:",
    {
        k: round(silhouette_score(Z, KMeans(k, n_init=10, random_state=0).fit_predict(Z)), 2)
        for k in range(2, 7)
    },
)
km = KMeans(3, n_init=10, random_state=0).fit(Z)
perfil = m1.groupby(km.labels_)[pistas].mean().round(1)
perfil["pessoas"] = np.bincount(km.labels_)
print(perfil)
```

```text
silhueta por k: {2: 0.56, 3: 0.67, 4: 0.53, 5: 0.52, 6: 0.41}
   dias_ativos  mantidas  revendidas  pessoas
0         18.0       5.8        29.8      131
1          3.5       2.9         0.5      425
2         13.3      25.4         1.6      244
```

O índice prefere 3, e os três têm nome fácil: o **revendedor** (30 cartas revendidas), o **casual** (entra 3 ou 4 dias e quase não junta) e o **guardião** (junta 25 e quase não revende).

## 3. A mesma régua em todos os meses

Se você agrupasse cada mês do zero, os números trocariam (o 0 viraria 2), e os centros também. Para saber se a **pessoa** mudou, congele a régua do primeiro mês:

```py colecao.py
nome = {perfil["revendidas"].idxmax(): "revendedor", perfil["dias_ativos"].idxmin(): "casual"}
nome = {g: nome.get(g, "guardião") for g in range(3)}
d["grupo"] = pd.Series(km.predict(prep.transform(d[pistas])), index=d.index).map(nome)
print(pd.crosstab(d["mes"], d["grupo"], normalize="index").round(2))
```

```text
grupo  casual  guardião  revendedor
mes                                
1        0.53      0.30        0.16
2        0.51      0.32        0.18
3        0.50      0.32        0.18
4        0.48      0.34        0.19
5        0.51      0.30        0.19
6        0.50      0.31        0.20
```

O tamanho de cada grupo quase não muda. Parece estável. Parece.

## 4. As pessoas continuam lá?

```py colecao.py
g = d.pivot(index="pessoa", columns="mes", values="grupo")
antes, depois = g.iloc[:, :-1].to_numpy().ravel(), g.iloc[:, 1:].to_numpy().ravel()
troca = pd.crosstab(
    pd.Series(antes, name="neste mês"),
    pd.Series(depois, name="no mês seguinte"),
    normalize="index",
).round(2)
print(troca)
acaso = pd.Series(depois).value_counts(normalize=True)
print("\nfica no grupo × o que o acaso daria:")
for t in troca.index:
    print(f"  {t:11} {troca.loc[t, t]:.2f} × {acaso[t]:.2f}")
print(
    "seis meses no mesmo grupo:",
    {t: round(float((g[g[1] == t].nunique(axis=1) == 1).mean()), 2) for t in troca.index},
)
```

```text
no mês seguinte  casual  guardião  revendedor
neste mês                                    
casual             0.69      0.29        0.02
guardião           0.45      0.53        0.02
revendedor         0.04      0.02        0.94

fica no grupo × o que o acaso daria:
  casual      0.69 × 0.50
  guardião    0.53 × 0.32
  revendedor  0.94 × 0.19
seis meses no mesmo grupo: {'casual': 0.17, 'guardião': 0.02, 'revendedor': 0.74}
```

Agora a história muda.

- **Revendedor:** 94% continuam no mês seguinte, e 74% passaram os seis meses ali. É um **tipo de pessoa**.
- **Guardião:** só 53% continuam. É mais que o acaso (32%), e apenas 2% ficaram os seis meses. É mais uma **fase** que um tipo.
- **Casual:** no meio do caminho.

O tamanho dos grupos era estável porque quem saía era substituído por quem entrava. Como na escada do recreio.

## 5. E se agrupássemos do zero todo mês?

É a prova de que os **grupos**, e não as pessoas, se repetem:

```py colecao.py
for m in (2, 6):
    x = d[d["mes"] == m]
    novo = KMeans(3, n_init=10, random_state=m).fit(prep.transform(x[pistas]))
    ordem = np.argsort(novo.cluster_centers_[:, 2] * 10 + novo.cluster_centers_[:, 0])
    base = np.argsort(km.cluster_centers_[:, 2] * 10 + km.cluster_centers_[:, 0])
    print(
        f"mês {m}: maior distância entre centros velhos e novos: {np.linalg.norm(novo.cluster_centers_[ordem] - km.cluster_centers_[base], axis=1).max():.2f} desvios"
    )
```

```text
mês 2: maior distância entre centros velhos e novos: 0.08 desvios
mês 6: maior distância entre centros velhos e novos: 0.08 desvios
```

## O que concluir

- Os **grupos** se repetem: agrupando do zero, os centros caem quase no mesmo lugar (0,08 desvio).
- As **pessoas**, nem sempre. Só o revendedor é estável o bastante para uma ação de longo prazo, como um plano próprio.
- Para o guardião, aja **rápido**, com base no mês atual: metade não estará lá no próximo.
- Olhar só a silhueta (0,67) e o tamanho dos grupos teria aprovado os três do mesmo jeito.

## Limitação

O mundo tinha três tipos, e pedimos três grupos. Na vida real, ninguém sabe o número, e as fronteiras são borradas. Um mês é uma janela arbitrária: em janelas de três meses, o “guardião” poderia ser firme. E as pessoas que largaram a coleção não aparecem aqui, embora sejam uma mudança importante.

## Vá além

1. Agrupe por **trimestre** em vez de mês. A persistência do guardião sobe?
2. Acrescente a pista “variação em relação ao mês anterior” e veja se surge um grupo de quem está esfriando.
3. Troque o k-means por HDBSCAN. Quantas pessoas ficam sem grupo?

> [!atencao] Segmento por pessoa ou por mês?
>
> A pergunta certa muda a linha da tabela. “Que tipo de pessoa é esta?” pede uma linha por **pessoa**, com o histórico todo. “Como ela está agora?” pede uma linha por **pessoa e mês**. É a decisão do [grão](/conceitos/grao-da-observacao), e ela vem antes do algoritmo.
