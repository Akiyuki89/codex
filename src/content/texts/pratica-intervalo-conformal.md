> [!definicao]
>
> Nesta prática, você constrói um intervalo de previsão de **90%** com dados de **calibração** separados e confere, **segmento por segmento**, se a promessa vale para todos.

> [!analogia] A folga para a escola
>
> O caminho leva 20 minutos. Você marcou quanto atrasou nos últimos cem dias e descobriu que, saindo **8 minutos** antes, chega na hora em 90 deles. Ótimo, na média. Só que, olhando melhor, em dia **seco** você chega sempre, e em dia de **chuva**, mais da metade das vezes atrasa. O número certo são **dois**: 4 no seco, 20 na chuva.

```animacao
folga-para-a-escola-ml
```

## O desafio

Construa um intervalo preditivo de 90% com dados de calibração separados. Verifique cobertura e largura por segmento.

## 1. Os dados e a separação

São tempos de resolução de chamados, em horas, para três planos. O plano **grátis** é maioria e previsível. O **gigante** é raro e varia muito:

```py folga.py
import numpy as np, pandas as pd

rng = np.random.default_rng(26)
n = 16000
d = pd.DataFrame(
    {
        "plano": rng.choice(["grátis", "pro", "gigante"], n, p=[0.70, 0.25, 0.05]),
        "fila": rng.uniform(0, 30, n),
        "anexos": rng.poisson(1, n),
    }
)
base = d["plano"].map({"grátis": 4, "pro": 8, "gigante": 14})
varia = d["plano"].map({"grátis": 1.5, "pro": 3, "gigante": 8})
d["horas"] = base + 0.3 * d["fila"] + 1.0 * d["anexos"] + rng.normal(0, 1, n) * varia
d["plano"] = d["plano"].astype("category")
treino, calib, teste = d[:4000], d[4000:8000], d[8000:]
print(calib["plano"].value_counts().to_dict(), "na calibração")
```

```text
{'grátis': 2781, 'pro': 1008, 'gigante': 211} na calibração
```

As linhas foram geradas **sem ordem no tempo**, então cortar por posição equivale a sortear. Com datas, a calibração deve ser o período **mais recente** antes do teste.

## 2. A folga geral

```py folga.py
from sklearn.ensemble import HistGradientBoostingRegressor

pistas = ["plano", "fila", "anexos"]
m = HistGradientBoostingRegressor(
    max_iter=100, learning_rate=0.08, max_leaf_nodes=8, random_state=0
).fit(treino[pistas], treino["horas"])

def folga(erros, alvo=0.90):
    e = np.sort(np.abs(erros))
    k = int(np.ceil((len(e) + 1) * alvo))
    return np.inf if k > len(e) else e[k - 1]  # poucos casos: não dá para prometer

erro_c = calib["horas"] - m.predict(calib[pistas])
erro_t = teste["horas"] - m.predict(teste[pistas])
f = folga(erro_c)
print(f"folga: ± {f:.2f} h | cobertura no teste: {(erro_t.abs() <= f).mean():.1%}")
print(
    f"e se calibrasse no próprio treino? folga ± {folga(treino['horas'] - m.predict(treino[pistas])):.2f} h"
)
```

```text
folga: ± 3.70 h | cobertura no teste: 90.2%
e se calibrasse no próprio treino? folga ± 3.60 h
```

A promessa foi cumprida. Fim? Ainda não.

## 3. Por segmento

```py folga.py
def tabela(largura):  # largura: a folga de cada linha do teste
    t = pd.DataFrame(
        {"plano": teste["plano"], "dentro": erro_t.abs() <= largura, "largura": 2 * largura}
    )
    r = t.groupby("plano", observed=True).agg(
        casos=("dentro", "size"), cobertura=("dentro", "mean"), largura=("largura", "mean")
    )
    r.loc["todos"] = [len(t), t["dentro"].mean(), t["largura"].mean()]
    return r.assign(casos=r["casos"].astype(int)).round(3)

print(tabela(pd.Series(f, index=teste.index)))
```

```text
         casos  cobertura  largura
plano                             
gigante    414      0.362      7.4
grátis    5612      0.985      7.4
pro       1974      0.779      7.4
todos     8000      0.902      7.4
```

A última linha diz 90%. A primeira diz **36%**. Para o plano gigante, o intervalo erra quase duas vezes em cada três, e o grátis, que é maioria, compensa com 98,5%. A largura é a mesma para todos, e a dificuldade, não. Justo o cliente que paga mais recebe a pior promessa, e o número geral escondia isso.

## 4. Uma folga para cada um

```py folga.py
por_plano = erro_c.groupby(calib["plano"], observed=True).agg(folga)
print("folgas:", por_plano.round(2).to_dict())
print(tabela(teste["plano"].map(por_plano).astype(float)))
```

```text
folgas: {'gigante': 13.78, 'grátis': 2.44, 'pro': 5.24}
         casos  cobertura  largura
plano                             
gigante    414      0.899   27.556
grátis    5612      0.890    4.872
pro       1974      0.909   10.488
todos     8000      0.895    7.432
```

É o conformal **por grupo** (em inglês, *Mondrian*). Cada segmento tem a sua fila de erros.

## 5. Quanto confiar na folga do segmento pequeno?

```py folga.py
g = erro_c[calib["plano"] == "gigante"].to_numpy()
r = np.random.default_rng(0)
for n_casos in (15, 50, len(g)):
    fs = [folga(r.choice(g, n_casos)) for _ in range(1000)]
    print(
        f"com {n_casos:3} casos, a folga fica entre {np.percentile(fs, 5):.1f} e {np.percentile(fs, 95):.1f} h"
    )
print("com 8 casos:", folga(g[:8]))
```

```text
com  15 casos, a folga fica entre 10.2 e 20.8 h
com  50 casos, a folga fica entre 10.3 e 16.0 h
com 211 casos, a folga fica entre 11.0 e 14.8 h
com 8 casos: inf
```

Com poucos casos, a folga balança muito. Com 8, a conta se **recusa**: não dá para falar do “pior em cada dez” com oito exemplos. É melhor que inventar.

## O que concluir

- A folga única cumpriu 90% **no total** e deixou o plano gigante com 36%.
- Com uma folga por plano, os três ficaram perto de 90%, entre 0,89 e 0,91.
- A largura média quase não mudou, de 7,4 h para 7,4 h. Ela só foi **redistribuída**: 4,9 h no grátis e 27,6 h no gigante.
- Calibrar no treino daria uma folga menor. Aqui a diferença foi pequena, porque o modelo é modesto. Com um que decora, seria grande.

## Limitação

A garantia supõe que o teste é **do mesmo tipo** que a calibração. Se amanhã o plano gigante mudar de regras, a folga velha não vale. Ela também é uma média **dentro** de cada segmento: entre os gigantes com fila enorme, a cobertura pode ser outra. E os segmentos foram escolhidos **antes** de olhar os resultados. Procurar o pior grupo depois e calibrar só para ele é um jeito de se enganar.

## Vá além

1. Faça o CQR do [artigo anterior](/conceitos/intervalos-de-previsao) e compare a largura por plano.
2. Peça 99% em vez de 90%. Quanto a largura cresce? Quantos casos o plano gigante precisaria?
3. Mude o mundo do teste, com a variação do plano pro dobrada, e veja qual número denuncia primeiro.

> [!atencao] O que mostrar ao cliente
>
> “Entre 9 h e 36 h” assusta e é honesto para o plano gigante. Se a faixa é larga demais para ser útil, o problema não é o intervalo. É que falta informação, e agora você sabe **em qual segmento** buscá-la.
