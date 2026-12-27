> [!definicao]
>
> O **formato** é o jeito de arrumar a tabela dentro do arquivo. Ele decide se os **tipos** sobrevivem, quanto **espaço** ocupa e se dá para ler **só uma parte**.

> [!analogia] O guarda-roupa
>
> Dá para guardar a roupa por **look**: cada cabide com calça, camisa e meia do dia. Ótimo para vestir um dia inteiro. Agora, “quantas meias eu tenho?” obriga a abrir **todos** os cabides. Guardando por **peça**, você abre só a gaveta das meias. CSV é por look. Parquet é por peça.

```animacao
guarda-roupa-por-peca-ml
```

## CSV, JSONL e Parquet

Vamos gravar a mesma tabela nos três formatos:

```py
import os
import numpy as np, pandas as pd

rng = np.random.default_rng(0)
n = 200_000
df = pd.DataFrame({
    "conta": rng.integers(1, 500, n).astype(str),
    "quando": pd.Timestamp("2026-01-01") + pd.to_timedelta(rng.integers(0, 90 * 86400, n), "s"),
    "canal": rng.choice(["chat", "email", "telefone"], n),
    "ms": rng.lognormal(5, 0.6, n).round(1),
})
df["conta"] = df["conta"].str.zfill(5)          # "00042": código, não número

df.to_csv("e.csv", index=False)
df.to_json("e.jsonl", orient="records", lines=True, date_format="iso")
df.to_parquet("e.parquet")
for nome in ("e.csv", "e.jsonl", "e.parquet"):
    print(f"{nome:<10}{os.path.getsize(nome) / 1e6:5.1f} MB")
```

```text
e.csv       7.7 MB
e.jsonl    16.1 MB
e.parquet   2.4 MB
```

O tamanho é a diferença visível. A invisível é pior:

```py
print("original:", df["conta"].iloc[0], "|", df["quando"].dtype)
volta = pd.read_csv("e.csv")
print("CSV:     ", volta["conta"].iloc[0], "|", volta["quando"].dtype)
volta = pd.read_parquet("e.parquet")
print("Parquet: ", volta["conta"].iloc[0], "|", volta["quando"].dtype)
```

```text
original: 00425 | datetime64[us]
CSV:      425 | str
Parquet:  00425 | datetime64[us]
```

O CSV é só texto. Na volta, o pandas **adivinhou**: o código da conta perdeu os zeros, e a data virou texto. O Parquet guarda o tipo de cada coluna junto com os dados.

| Formato | Bom para | Cuidado |
| --- | --- | --- |
| **CSV** | Trocar com gente e planilhas | Sem tipos. Vírgula, acento e data dão trabalho |
| **JSONL** | Registrar eventos, com campos que variam | Repete o nome dos campos em toda linha |
| **Parquet** | Analisar e treinar | Não abre num editor de texto. Acrescentar uma linha exige outro arquivo |

## PyArrow e tipos de coluna

O **Arrow** é um jeito padrão de arrumar colunas na **memória**. Pandas, Polars e DuckDB conseguem trocar tabelas nesse formato quase sem copiar. O **PyArrow** é a biblioteca dele em Python, e é ela que lê e grava Parquet para o pandas.

Dá para espiar os tipos sem ler os dados, e ler **só** as colunas que interessam:

```py
import pyarrow.parquet as pq

arquivo = pq.ParquetFile("e.parquet")
for campo in arquivo.schema_arrow:
    print(campo.name, "→", campo.type)

so_ms = pd.read_parquet("e.parquet", columns=["ms"])
print("lidas:", list(so_ms.columns), len(so_ms), "linhas")
```

```text
conta → large_string
quando → timestamp[us]
canal → large_string
ms → double
lidas: ['ms'] 200000 linhas
```

Escolha o tipo pelo **significado**. Código de conta, CEP e telefone são **texto**, mesmo feitos de algarismos: ninguém soma CEP. Uma coluna com poucos valores repetidos, como `canal`, ocupa menos como categoria.

## Polars lazy e DuckDB para consultas locais

Quando o pandas aperta, há dois caminhos que rodam no seu computador, sem servidor.

O **Polars** é outra biblioteca de tabelas. No modo ***lazy*** (preguiçoso), você descreve tudo, e nada acontece até o `collect()`. Antes de começar, ele olha a receita inteira e corta o que é inútil:

```py
import polars as pl

consulta = (
    pl.scan_parquet("e.parquet")              # não lê ainda
    .filter(pl.col("canal") == "chat")
    .group_by("conta")
    .agg(pl.len().alias("n"), pl.col("ms").median().alias("mediana"))
    .sort(["n", "conta"], descending=[True, False])
    .head(3)
)
print(consulta.collect())                     # agora sim
```

```text
shape: (3, 3)
┌───────┬─────┬─────────┐
│ conta ┆ n   ┆ mediana │
│ ---   ┆ --- ┆ ---     │
│ str   ┆ u32 ┆ f64     │
╞═══════╪═════╪═════════╡
│ 00245 ┆ 172 ┆ 153.7   │
│ 00465 ┆ 168 ┆ 154.25  │
│ 00339 ┆ 162 ┆ 147.5   │
└───────┴─────┴─────────┘
```

O **DuckDB** é um banco de dados analítico que vive dentro do seu programa. Ele executa SQL **direto no arquivo**:

```py
import duckdb

print(duckdb.sql("""
    SELECT canal, count(*) AS n, round(median(ms), 1) AS mediana
    FROM 'e.parquet'
    GROUP BY canal
    ORDER BY canal
"""))
```

```text
┌──────────┬───────┬─────────┐
│  canal   │   n   │ mediana │
│ varchar  │ int64 │ double  │
├──────────┼───────┼─────────┤
│ chat     │ 66409 │   147.9 │
│ email    │ 66927 │   149.1 │
│ telefone │ 66664 │   148.4 │
└──────────┴───────┴─────────┘
```

| Situação | Comece por |
| --- | --- |
| Cabe na memória, e você está aprendendo | pandas |
| Muitos arquivos, ou maior que a memória | DuckDB ou Polars lazy |
| A equipe pensa em SQL | DuckDB |

> [!nao] Converter tudo no primeiro dia
>
> Trocar de biblioteca custa tempo. Antes, tente ler só as colunas necessárias e gravar em Parquet. Muitas vezes, isso basta.

> [!atencao] Guarde o original
>
> Mantenha o arquivo como chegou, sem tocar, e grave a versão limpa em outro. Quando descobrir um erro na limpeza, e isso acontece, você refaz a partir da fonte. Quem limpou por cima do original não tem para onde voltar.
