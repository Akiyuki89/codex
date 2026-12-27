> [!definicao]
>
> Nesta prática, você lê **dez falsos positivos** e **dez falsos negativos**, dá uma causa a cada um, conta as causas e transforma a mais frequente em um **teste**.

> [!analogia] A caixa de devoluções
>
> A loja recebeu vinte celulares de volta. O gerente apressado troca o fornecedor. A gerente boa **abre os vinte**: onze com o mesmo **cabo frouxo**, quatro com tela riscada pelo cliente, três que **funcionam** e dois mistérios. Não era o fornecedor, era o cabo. E ela só soube porque abriu a caixa em vez de ler “20 devoluções”.

```animacao
caixa-de-devolucoes-ml
```

## O desafio

Revise dez falsos positivos e dez falsos negativos. Proponha um teste para a causa mais frequente e evite interpretar importância como causalidade.

## 1. O modelo e os erros

Vamos prever contas que param de usar o sistema. O mundo tem um detalhe que o modelo não recebe: algumas contas são de **escolas** e somem nas **férias**, sem ir embora:

```py vinte_erros.py
import numpy as np, pandas as pd
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import permutation_importance
from sklearn.metrics import average_precision_score

rng = np.random.default_rng(29)
n = 12000
d = pd.DataFrame(
    {
        "tipo": rng.choice(["empresa", "escola"], n, p=[0.78, 0.22]),
        "mes": rng.integers(1, 13, n),
        "usuarios": rng.integers(1, 60, n),
        "chamados": rng.poisson(1.5, n),
        "aviso_cobranca": rng.random(n) < 0.12,
    }
)
ferias = (d["tipo"] == "escola") & d["mes"].isin([1, 7])
risco = -2.6 + 0.35 * d["chamados"] + 2.2 * d["aviso_cobranca"] - 0.02 * d["usuarios"]
d["parou"] = (rng.random(n) < 1 / (1 + np.exp(-risco.where(~ferias, -4)))).astype(int)
d["dias_parado"] = (
    np.where((d["parou"] == 1) | ferias, rng.normal(18, 5, n), rng.exponential(3, n))
    .clip(0, 30)
    .round()
)

pistas = ["dias_parado", "chamados", "usuarios"]
a, v = d[:6000], d[6000:].copy()
m = HistGradientBoostingClassifier(
    max_iter=80, max_leaf_nodes=6, learning_rate=0.06, random_state=0
).fit(a[pistas], a["parou"])
v["p"] = m.predict_proba(v[pistas])[:, 1].round(2)
v["disse"] = (v["p"] >= 0.5).astype(int)
fp, fn = v[(v["disse"] == 1) & (v["parou"] == 0)], v[(v["disse"] == 0) & (v["parou"] == 1)]
print(
    f"falsos positivos: {len(fp)} | falsos negativos: {len(fn)} | AP {average_precision_score(v['parou'], v['p']):.3f}"
)
```

```text
falsos positivos: 218 | falsos negativos: 103 | AP 0.749
```

## 2. Sortear, e não escolher

```py vinte_erros.py
colunas = ["tipo", "mes", "dias_parado", "chamados", "aviso_cobranca", "p"]
fp10, fn10 = fp.sample(10, random_state=3), fn.sample(10, random_state=3)
print("FALSOS POSITIVOS: o modelo avisou, e a conta ficou")
print(fp10[colunas].to_string(index=False))
print("\nFALSOS NEGATIVOS: o modelo calou, e a conta parou")
print(fn10[colunas].to_string(index=False))
```

```text
FALSOS POSITIVOS: o modelo avisou, e a conta ficou
   tipo  mes  dias_parado  chamados  aviso_cobranca    p
 escola    7         23.0         2           False 0.58
 escola    7         20.0         2           False 0.72
 escola    7         28.0         3           False 0.78
 escola    1         18.0         3           False 0.74
 escola    7         14.0         1           False 0.53
 escola    1         14.0         3           False 0.65
 escola    7         21.0         2           False 0.83
 escola    7         16.0         2           False 0.67
 escola   10         25.0         2           False 0.72
empresa    7         14.0         3           False 0.65

FALSOS NEGATIVOS: o modelo calou, e a conta parou
   tipo  mes  dias_parado  chamados  aviso_cobranca    p
 escola    2         10.0         1           False 0.22
 escola   10          8.0         1           False 0.04
empresa    8          8.0         2           False 0.05
empresa    3         13.0         1            True 0.32
 escola    6         14.0         3           False 0.36
empresa    7         12.0         1           False 0.32
empresa   12          9.0         1           False 0.14
empresa   11         10.0         3            True 0.36
empresa    5          8.0         4           False 0.09
empresa    5          6.0         1            True 0.01
```

`tipo`, `mes` e `aviso_cobranca` **não** estavam no modelo. Fomos buscá-los no cadastro para ler os casos. Metade da análise de erros é isto: juntar ao caso o que o modelo não viu.

## 3. Uma causa para cada um

Leia as duas listas antes de seguir.

- **Falsos positivos:** oito dos dez são **escolas**, em **janeiro ou julho**. Ficaram paradas umas semanas e voltaram. Férias!
- **Falsos negativos:** mais misturados. Em três havia um **aviso de cobrança** que o modelo não recebe. Quatro foram embora com menos de 10 dias parados: não havia sinal ainda.

A leitura à mão vira regra, para contar sem se enganar:

```py vinte_erros.py
def causa(l):
    if l["tipo"] == "escola" and l["mes"] in (1, 7):
        return "férias escolares"
    if l["parou"] == 1 and l["aviso_cobranca"]:
        return "aviso de cobrança, que o modelo não vê"
    if l["parou"] == 1 and l["dias_parado"] < 10:
        return "ainda usava, sem sinal nas pistas"
    return "caso no limite"

print("nos falsos positivos:", fp10.apply(causa, axis=1).value_counts().to_dict())
print("nos falsos negativos:", fn10.apply(causa, axis=1).value_counts().to_dict())
print(
    "em TODOS os falsos positivos:",
    fp.apply(causa, axis=1).value_counts(normalize=True).round(2).to_dict(),
)
```

```text
nos falsos positivos: {'férias escolares': 8, 'caso no limite': 2}
nos falsos negativos: {'ainda usava, sem sinal nas pistas': 4, 'caso no limite': 3, 'aviso de cobrança, que o modelo não vê': 3}
em TODOS os falsos positivos: {'férias escolares': 0.71, 'caso no limite': 0.29}
```

## 4. A hipótese e o teste

**Hipótese:** “boa parte dos falsos positivos são escolas em férias. Se o modelo souber o tipo da conta e o mês, eles caem pela metade, sem perder recall.” Escrita antes, com número. Agora, em dados que não usamos na leitura:

```py vinte_erros.py
com_tipo = lambda t: t[pistas].assign(escola=(t["tipo"] == "escola") * 1, mes=t["mes"])
novos = v.drop(fp10.index).drop(fn10.index)  # os vinte lidos ficam de fora
m2 = HistGradientBoostingClassifier(
    max_iter=80, max_leaf_nodes=6, learning_rate=0.06, random_state=0
).fit(com_tipo(a), a["parou"])
for nome, p in (
    ("antes", m.predict_proba(novos[pistas])[:, 1]),
    ("tipo e mês", m2.predict_proba(com_tipo(novos))[:, 1]),
):
    disse = p >= 0.5
    print(
        f"{nome:11} falsos positivos {(disse & (novos['parou'] == 0)).sum():3} | recall {disse[novos['parou'] == 1].mean():.3f} | AP {average_precision_score(novos['parou'], p):.3f}"
    )
```

```text
antes       falsos positivos 208 | recall 0.846 | AP 0.763
tipo e mês  falsos positivos  80 | recall 0.879 | AP 0.927
```

Os falsos positivos caíram de 208 para 80, **mais** que a metade prometida, e o recall ainda subiu um pouco. A hipótese passou, em casos que não participaram da leitura.

## 5. Importância não é causa

```py vinte_erros.py
pi = permutation_importance(
    m2,
    com_tipo(novos),
    novos["parou"],
    scoring="average_precision",
    n_repeats=10,
    random_state=0,
)
print(
    dict(
        sorted(
            zip(com_tipo(novos).columns, pi.importances_mean.round(3).tolist()),
            key=lambda t: -t[1],
        )
    )
)
```

```text
{'dias_parado': 0.821, 'escola': 0.102, 'mes': 0.07, 'usuarios': 0.004, 'chamados': 0.003}
```

`dias_parado` domina. Quer dizer que devemos fazer os clientes abrirem o sistema todo dia? **Não.** Neste mundo, que nós escrevemos, a ordem é a contrária: a conta decide parar e, **por isso**, os dias parados crescem. Um lembrete diário baixaria a pista, enganaria o modelo e não seguraria ninguém. O aviso de cobrança, esse sim, entra na fórmula do risco, e o modelo nem o recebia.

## O que concluir

- A causa mais comum dos alarmes falsos era **falta de informação**, e não falta de modelo. Duas pistas do cadastro cortaram 62% deles.
- A amostra de dez apontou 80% de férias. Na população, eram 71%. Vinte casos bastam para achar a causa **grande**, e não para cravar porcentagens.
- Os falsos negativos têm outra história e pedem outro teste.
- `dias_parado` ajuda a **prever** quem vai sair. Isso não faz dele um botão para **segurar** o cliente.

## Limitação

Vinte casos mostram as causas **grandes** e deixam escapar as raras. Nós conhecíamos o mundo e reconhecemos as férias na hora. Num problema real, isso sai de uma conversa com quem atende o cliente. A causa que demos a cada caso também é uma opinião: peça a outra pessoa que classifique os mesmos vinte.

## Vá além

1. Acrescente `aviso_cobranca` como pista. Quantos falsos negativos somem?
2. Leia dez **verdadeiros** positivos. O modelo acerta pelo motivo certo?
3. Troque a pista `escola` por uma que o modelo possa deduzir sozinho, como “sumiu também em janeiro do ano passado”.

> [!atencao] O tempo de leitura cabe na agenda
>
> Vinte casos, a três minutos cada, dão uma hora. É menos do que uma busca de hiperparâmetros leva rodando, e costuma indicar uma pista que nenhuma busca encontraria.
