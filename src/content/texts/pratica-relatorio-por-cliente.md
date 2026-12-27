> [!definicao]
>
> Nesta prática, você monta um relatório com **uma linha por cliente**: volume por dia, **percentis** de latência e a **taxa de campos vazios**. No fim, **reconcilia**: prova que nada sumiu no caminho.

> [!analogia] Fechar o caixa
>
> No fim do dia, a loja soma as vendas de cada vendedor. A soma precisa bater com o dinheiro da gaveta. Se faltam 30 reais, ninguém vai embora dizendo “deve ser arredondamento”. O relatório só vale depois que o **caixa fecha**.

```animacao
fechar-o-caixa-ml
```

## O desafio

Produza um relatório por cliente com volume diário, percentis de latência e taxa de campos ausentes. Reconcilie o total com a fonte.

**Latência** é o tempo de resposta. O **percentil 95** (p95) é o valor que 95% dos pedidos não ultrapassam. Ele conta como é a vida de quem espera mais. Há um artigo só sobre [percentis](/conceitos/percentis-de-latencia).

## 1. A fonte, com defeitos de propósito

```py relatorio.py
import numpy as np, pandas as pd

rng = np.random.default_rng(11)
n = 5_000
fonte = pd.DataFrame({
    "conta": rng.choice(["acme", "beta", "zeta"], n, p=[0.6, 0.3, 0.1]),
    "dia": pd.Timestamp("2026-03-01") + pd.to_timedelta(rng.integers(0, 10, n), "D"),
    "ms": rng.lognormal(5, 0.5, n).round(1),
    "rota": rng.choice(["/login", "/busca", "/relatorio"], n),
})
fonte.loc[rng.choice(n, 40, replace=False), "conta"] = None     # sem dono
fonte.loc[rng.choice(n, 200, replace=False), "ms"] = np.nan     # sem medida
fonte.loc[(fonte["conta"] == "beta") & (rng.random(n) < 0.3), "rota"] = None
fonte = fonte[~((fonte["conta"] == "zeta") & (fonte["dia"] == "2026-03-04"))]
fonte.to_csv("fonte.csv", index=False)
print(len(fonte), "linhas gravadas")
```

```text
4960 linhas gravadas
```

A última regra apagou todos os pedidos da `zeta` no dia 4. Foi um dia parado.

## 2. O relatório ingênuo não fecha

```py relatorio.py
total_da_fonte = sum(1 for _ in open("fonte.csv")) - 1      # conta sem o pandas
dados = pd.read_csv("fonte.csv", parse_dates=["dia"])

ingenuo = dados.groupby("conta").size()
print(ingenuo)
print("relatório:", ingenuo.sum(), "| fonte:", total_da_fonte)
```

```text
conta
acme    2995
beta    1486
zeta     439
dtype: int64
relatório: 4920 | fonte: 4960
```

Faltam 40. O `groupby` **descarta** a linha em que a chave está vazia, sem avisar.

Note que o total foi contado **no arquivo**, sem usar o pandas. Conferir uma conta com a própria conta não confere nada.

## 3. O relatório que fecha

```py relatorio.py
dias = pd.date_range(dados["dia"].min(), dados["dia"].max())
p = lambda q: lambda s: s.quantile(q)

rel = dados.groupby("conta", dropna=False).agg(
    pedidos=("dia", "size"),
    p50=("ms", p(0.50)), p95=("ms", p(0.95)), p99=("ms", p(0.99)),
    sem_ms=("ms", lambda s: s.isna().mean()),
    sem_rota=("rota", lambda s: s.isna().mean()),
)
rel.insert(1, "por_dia", rel["pedidos"] / len(dias))
rel.index = rel.index.fillna("(sem conta)")
print(rel.round({"por_dia": 1, "p50": 0, "p95": 0, "p99": 0,
                 "sem_ms": 3, "sem_rota": 3}))
```

```text
             pedidos  por_dia    p50    p95    p99  sem_ms  sem_rota
conta                                                               
acme            2995    299.5  146.0  324.0  458.0   0.043     0.000
beta            1486    148.6  150.0  345.0  470.0   0.038     0.311
zeta             439     43.9  145.0  344.0  504.0   0.025     0.000
(sem conta)       40      4.0  148.0  420.0  471.0   0.075     0.000
```

A rota vazia é um problema **da beta**: perto de 30% lá e zero nas outras. Uma taxa geral teria escondido isso.

## 4. Volume diário, com o dia zerado

```py relatorio.py
diario = (dados.groupby(["conta", "dia"], dropna=False).size()
          .unstack("dia").reindex(columns=dias).fillna(0).astype(int))
diario.columns = [d.strftime("%d") for d in diario.columns]
diario.index = diario.index.fillna("(sem conta)")
print(diario)
```

```text
              01   02   03   04   05   06   07   08   09   10
conta                                                        
acme         325  302  301  331  270  285  301  282  313  285
beta         165  141  145  134  147  132  147  159  135  181
zeta          43   46   49    0   58   52   53   41   51   46
(sem conta)    1    3    6    3    4    4    6    1    8    4
```

O `reindex` com todos os dias garante que um dia sem **nenhum** pedido também apareça. Sem o zero, a média diária da `zeta` ficaria alta demais.

## 5. Fechar o caixa

```py relatorio.py
assert rel["pedidos"].sum() == total_da_fonte, "o relatório perdeu linhas"
assert diario.to_numpy().sum() == total_da_fonte, "o diário perdeu linhas"
print("caixa fechado:", rel["pedidos"].sum(), "=", total_da_fonte)

print("média dos p95:", round(rel["p95"].mean(), 1))
print("p95 de todos: ", round(dados["ms"].quantile(0.95), 1))
```

```text
caixa fechado: 4960 = 4960
média dos p95: 358.1
p95 de todos:  334.9
```

As duas últimas linhas são um alerta. A média dos p95 **não é** o p95 geral. Para o total, volte aos dados originais.

## O que concluir

- Um `groupby` comum perdeu 40 linhas sem dizer nada. Só a conferência mostrou.
- A falta de `rota` está concentrada em um cliente. Isso pede uma conversa sobre a integração dele, e não uma limpeza geral.
- O p99 da linha “(sem conta)” sai de cerca de 40 pedidos. É quase o pior caso, e não uma estatística confiável.

## Limitação

O total fecha em **quantidade**, e isso não garante que cada linha foi para o cliente certo. Os percentis ignoram os pedidos sem medida. Se eles forem justamente os que travaram, a latência real é pior que a mostrada.

## Vá além

1. Reconcilie também a **soma** de `ms`, além da contagem.
2. Desenhe um boxplot por cliente com escala logarítmica.
3. Refaça o passo 3 em SQL com o DuckDB e compare os números.

> [!atencao] Deixe a sobra à vista
>
> A linha “(sem conta)” incomoda, e é para incomodar. Quem recebe o relatório vê que há 40 pedidos sem dono e pergunta por quê. Escondê-la numa nota de rodapé é o jeito mais seguro de nunca consertar a origem.
