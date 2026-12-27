> [!definicao]
>
> Nesta prática, você faz um pipeline **idempotente**: rodar duas vezes dá o mesmo resultado que rodar uma. E prova que um lote inválido **não** chega ao modelo publicado.

> [!analogia] O ingresso já usado
>
> Na porta do cinema, o leitor apita e acende verde. Você passa de novo o mesmo ingresso: luz vermelha, “**já utilizado**”. A sala não ganha uma pessoa a mais. E o ingresso rasgado, sem o código, nem entra na conta: volta para a bilheteria, e a sessão continua normal.

```animacao
ingresso-ja-usado-ml
```

## O desafio

Reprocesse o mesmo lote duas vezes sem duplicar registros. Injete uma coluna inválida e comprove que a promoção foi bloqueada.

## 1. O pipeline

Três tabelas: os eventos, os lotes já vistos e o modelo publicado. A chave do evento vem da **origem**: é o código que o sistema de tickets deu a ele.

```py pipeline.py
import hashlib, json, sqlite3
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression

ESQUEMA = {
    "evento": "int64",
    "conta": "int64",
    "dias": "float64",
    "acessos": "float64",
    "parou": "int64",
}

def abrir():
    b = sqlite3.connect(":memory:")
    b.executescript(
        """CREATE TABLE eventos (evento INTEGER PRIMARY KEY, conta INT, dias REAL, acessos REAL, parou INT);
        CREATE TABLE lotes (digital TEXT PRIMARY KEY, linhas INT);
        CREATE TABLE publicado (id INTEGER PRIMARY KEY CHECK (id = 1), versao TEXT, pesos TEXT);"""
    )
    return b

def lote(semente, inicio, n=1500):  # imita o arquivo do dia
    r = np.random.default_rng(semente)
    dias, acessos = r.exponential(6, n), r.poisson(12, n).astype(float)
    parou = (r.random(n) < 1 / (1 + np.exp(-(0.3 * dias - 0.2 * acessos)))).astype(int)
    return pd.DataFrame(
        {
            "evento": np.arange(inicio, inicio + n),
            "conta": r.integers(0, 400, n),
            "dias": dias,
            "acessos": acessos,
            "parou": parou,
        }
    )

def validar(d):
    if list(d.columns) != list(ESQUEMA):
        raise ValueError(f"colunas diferentes: {sorted(set(d.columns) ^ set(ESQUEMA))}")
    errados = [f"{c} é {d[c].dtype}" for c, t in ESQUEMA.items() if str(d[c].dtype) != t]
    if errados:
        raise ValueError("tipo errado: " + ", ".join(errados))
    if d.isna().any().any() or (d.dias < 0).any() or not d.parou.isin([0, 1]).all():
        raise ValueError("valores fora do contrato")

def carregar(b, d):
    digital = hashlib.sha256(d.to_csv(index=False).encode()).hexdigest()[:12]
    with b:  # tudo ou nada
        antes = b.total_changes
        b.executemany(
            "INSERT INTO eventos VALUES (?, ?, ?, ?, ?) ON CONFLICT (evento) DO NOTHING",
            d.itertuples(index=False, name=None),
        )
        novas = b.total_changes - antes
        b.execute("INSERT INTO lotes VALUES (?, ?) ON CONFLICT DO NOTHING", (digital, len(d)))
    return digital, novas

def treinar(b):
    d = pd.read_sql("SELECT * FROM eventos ORDER BY evento", b)
    m = LogisticRegression().fit(d[["dias", "acessos"]], d.parou)
    pesos = json.dumps([round(v, 6) for v in [*m.coef_[0], *m.intercept_]])
    return hashlib.sha256(pesos.encode()).hexdigest()[:8], pesos

def rodar(b, d):
    try:
        validar(d)
    except ValueError as e:
        return f"BLOQUEADO antes do banco | {e}"
    digital, novas = carregar(b, d)
    versao, pesos = treinar(b)
    antes = b.execute("SELECT versao FROM publicado").fetchone()
    if antes and antes[0] == versao:
        return f"lote {digital} | {novas} linhas novas | nada a publicar"
    with b:
        b.execute(
            "INSERT INTO publicado VALUES (1, ?, ?) ON CONFLICT (id) DO UPDATE SET versao = excluded.versao, pesos = excluded.pesos",
            (versao, pesos),
        )
    return f"lote {digital} | {novas} linhas novas | publicou {versao}"
```

Para não alongar, a promoção aqui é direta: treinou com dados válidos, publica. Num sistema de verdade, entre as duas há a [disputa com o campeão](/conceitos/pipelines-de-treino).

## 2. O mesmo lote, duas vezes

```py
from pipeline import *

b = abrir()

def situacao():
    return (
        b.execute("SELECT count(*) FROM eventos").fetchone()[0],
        b.execute("SELECT versao FROM publicado").fetchone()[0],
    )

segunda, terca = lote(1, inicio=0), lote(2, inicio=1500)
for nome, d in (("segunda", segunda), ("segunda, de novo", segunda), ("terça", terca)):
    print(f"{nome:<17} {rodar(b, d)}")
print("no banco e publicado:", situacao())
```

```text
segunda           lote f6f65c4d7d1d | 1500 linhas novas | publicou f52c267a
segunda, de novo  lote f6f65c4d7d1d | 0 linhas novas | nada a publicar
terça             lote eab7183d3282 | 1500 linhas novas | publicou 8b258c43
no banco e publicado: (3000, '8b258c43')
```

Na repetição, zero linhas novas, e o modelo nem foi trocado.

Um caso mais comum que o lote idêntico é o lote que **se sobrepõe**: o arquivo de quarta traz de novo um pedaço de terça.

```py
quarta = pd.concat([terca.tail(300), lote(3, inicio=3000)])
print("quarta, com 300 repetidas:", len(quarta), "linhas |", rodar(b, quarta))
```

```text
quarta, com 300 repetidas: 1800 linhas | lote 0bf95b530af0 | 1500 linhas novas | publicou 960d3467
```

É por isso que a chave fica em cada **linha**. Só a digital do arquivo diria “lote novo” e duplicaria as 300.

## 3. A coluna inválida

Alguém mudou o sistema de origem, e os dias passaram a vir como texto:

```py
antes = situacao()
quebrados = {
    "texto no lugar de número": lote(4, 4500).assign(
        dias=lambda d: d.dias.round().astype(int).astype(str) + " dias"
    ),
    "coluna renomeada": lote(4, 4500).rename(columns={"dias": "dias_parado"}),
    "dias negativos": lote(4, 4500).assign(dias=lambda d: -d.dias),
}
for nome, d in quebrados.items():
    print(f"{nome:<25} {rodar(b, d)}")
print("antes: ", antes)
print("depois:", situacao())
assert situacao() == antes, "o lote quebrado deixou rastro!"
```

```text
texto no lugar de número  BLOQUEADO antes do banco | tipo errado: dias é str
coluna renomeada          BLOQUEADO antes do banco | colunas diferentes: ['dias', 'dias_parado']
dias negativos            BLOQUEADO antes do banco | valores fora do contrato
antes:  (4500, '960d3467')
depois: (4500, '960d3467')
```

Nenhuma linha entrou, e a versão publicada é **a mesma**. O cliente continua atendido pelo modelo de ontem.

## 4. E se cair no meio?

A transação promete “tudo ou nada”. Prove, com uma linha que o banco recusa no fim do lote:

```py
d = lote(5, 6000)
linhas = list(d.itertuples(index=False, name=None))
linhas[-1] = ("isto não é um número", *linhas[-1][1:])  # estoura na última linha
try:
    with b:
        b.executemany(
            "INSERT INTO eventos VALUES (?, ?, ?, ?, ?) ON CONFLICT (evento) DO NOTHING", linhas
        )
except sqlite3.IntegrityError as e:
    print("caiu no fim:", e)
print("linhas no banco:", situacao()[0], "| igual a antes:", situacao() == antes)
```

```text
caiu no fim: datatype mismatch
linhas no banco: 4500 | igual a antes: True
```

As 1.499 linhas boas também voltaram atrás. Depois do conserto, basta rodar o lote inteiro de novo.

## O que concluir

- A repetição deixou de dar medo. Diante de uma dúvida, qualquer pessoa pode rodar outra vez.
- A **chave da origem** protege até de lotes que se sobrepõem. A digital do arquivo serve para o registro, e não para evitar cópias.
- A validação vem **antes** do banco e do treino. O modelo publicado só muda no último passo, e por isso tudo o que falha antes é inofensivo.
- Como o treino lê os dados sempre na **mesma ordem**, o mesmo conteúdo gera a mesma versão.

## Limitação

`DO NOTHING` ignora a segunda chegada, inclusive quando ela traz uma **correção** legítima do mesmo evento. Se a origem corrige registros, use `DO UPDATE` com a data da alteração, e decida o que fazer com o modelo treinado no valor antigo. E um único processo escreveu aqui: com vários ao mesmo tempo, publicar exige uma trava ou uma conferência da versão esperada.

## Vá além

1. Faça a origem mandar uma correção do evento 10. Como o pipeline deve reagir?
2. Aceite o lote com poucas linhas ruins: separe-as numa tabela de quarentena e siga com o resto. Qual é o limite razoável?
3. Reescreva o passo 1 com duas etapas de um orquestrador. O que muda se só a segunda falhar?

> [!atencao] Idempotente não é “não faz nada”
>
> Rodar de novo refaz o trabalho e chega ao **mesmo estado**. É essa propriedade que permite ao orquestrador repetir sem perguntar. Antes de ligar as repetições automáticas, faça este teste.
