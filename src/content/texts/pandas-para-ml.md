> [!definicao]
>
> O **pandas** é a biblioteca que trabalha com **tabelas** em Python: linhas, colunas com nome e tipos diferentes por coluna. Quase todo projeto de ML com dados de empresa passa por ele.

> [!analogia] As moedas e os potes
>
> Você vira o cofrinho na mesa. Separa as moedas em **potes** por valor (*agrupar*). Conta cada pote e anota **uma linha por pote** (*agg*). Ou então cola em **cada moeda** um adesivo com o total do seu pote (*transform*). No primeiro caso, sobram poucas linhas. No segundo, as moedas continuam todas ali.

```animacao
moedas-nos-potes-ml
```

## Series, DataFrame e índices

```py
import pandas as pd

chamados = pd.DataFrame({
    "id": [1, 2, 3, 4, 5, 6],
    "conta": ["acme", "acme", "beta", "zeta", "beta", "acme"],
    "canal": ["chat", "email", "chat", "chat", "email", "chat"],
    "horas": [2.0, 30.0, 5.0, None, 12.0, 4.0],
})
print(chamados)
print(chamados.dtypes)
```

```text
   id conta  canal  horas
0   1  acme   chat    2.0
1   2  acme  email   30.0
2   3  beta   chat    5.0
3   4  zeta   chat    NaN
4   5  beta  email   12.0
5   6  acme   chat    4.0
id         int64
conta        str
canal        str
horas    float64
dtype: object
```

- **DataFrame**: a tabela inteira.
- **Series**: uma coluna, como `chamados["horas"]`.
- **Índice**: a etiqueta de cada linha, a coluna sem nome à esquerda.
- **`NaN`**: valor ausente. O chamado 4 ainda não foi resolvido.

O índice é mais do que um número de linha. As contas **se alinham** por ele:

```py
a = pd.Series([10, 20], index=["acme", "beta"])
b = pd.Series([1, 2], index=["beta", "zeta"])
print(a + b)
```

```text
acme     NaN
beta    21.0
zeta     NaN
dtype: float64
```

Só `beta` existe nos dois lados, e as outras viram ausentes. Isso protege de somar a linha errada. Também surpreende quando você filtra uma tabela e soma com outra. Para voltar a numerar do zero, use `.reset_index(drop=True)`.

## Filtros, groupby, agg e transform

O `loc` recebe “quais linhas, quais colunas”:

```py
print(chamados.loc[chamados["horas"] > 4, ["conta", "horas"]])
print("sem resposta:", chamados["horas"].isna().sum())
```

```text
  conta  horas
1  acme   30.0
2  beta    5.0
4  beta   12.0
sem resposta: 1
```

Agrupar tem três tempos: separa, faz a conta em cada grupo, junta de novo.

```py
resumo = chamados.groupby("conta").agg(
    chamados=("id", "size"),
    resolvidos=("horas", "count"),
    media_horas=("horas", "mean"),
)
print(resumo)
```

```text
       chamados  resolvidos  media_horas
conta                                   
acme          3           3         12.0
beta          2           2          8.5
zeta          1           0          NaN
```

Repare: `size` conta linhas, e `count` conta só os valores **presentes**. A `zeta` tem 1 chamado e 0 resolvidos.

O `transform` faz a mesma conta e **devolve uma resposta por linha original**. É o que se usa para criar atributos:

```py
chamados["media_da_conta"] = chamados.groupby("conta")["horas"].transform("mean")
chamados["acima_da_media"] = chamados["horas"] > chamados["media_da_conta"]
print(chamados[["id", "conta", "horas", "media_da_conta", "acima_da_media"]])
```

```text
   id conta  horas  media_da_conta  acima_da_media
0   1  acme    2.0            12.0           False
1   2  acme   30.0            12.0            True
2   3  beta    5.0             8.5           False
3   4  zeta    NaN             NaN           False
4   5  beta   12.0             8.5            True
5   6  acme    4.0            12.0           False
```

O chamado 4 ficou `False`, porque comparar com ausente dá falso. Ausente **não é** “abaixo da média”. Decida o que fazer com ele antes de comparar.

## Merge com validação de cardinalidade

O `merge` junta duas tabelas por uma chave, como o [JOIN do SQL](/conceitos/join). **Cardinalidade** é quantas linhas de um lado combinam com cada linha do outro.

O cadastro abaixo tem um defeito: `acme` aparece duas vezes.

```py
contas = pd.DataFrame({"conta": ["acme", "acme", "beta"],
                       "plano": ["pro", "básico", "pro"]})
junto = chamados.merge(contas, on="conta", how="left")
print("antes:", len(chamados), "linhas | depois:", len(junto), "linhas")
```

```text
antes: 6 linhas | depois: 9 linhas
```

Três linhas nasceram do nada. A soma das horas ficou errada, e nenhuma mensagem apareceu. Agora, com a trava:

```py
chamados.merge(contas, on="conta", how="left", validate="many_to_one")
```

```text
MergeError: Merge keys are not unique in right dataset; not a many-to-one merge

Duplicates in right:
 conta
 acme ...
```

| `validate` | Promete |
| --- | --- |
| `one_to_one` | A chave é única dos dois lados |
| `many_to_one` | A chave é única na tabela da **direita** |
| `one_to_many` | A chave é única na tabela da **esquerda** |

Para ver quem ficou sem par, use `indicator=True`:

```py
unicas = contas.drop_duplicates("conta")
junto = chamados.merge(unicas, on="conta", how="left",
                       validate="many_to_one", indicator=True)
print(junto["_merge"].value_counts())
```

```text
_merge
both          5
left_only     1
right_only    0
Name: count, dtype: int64
```

A `zeta` não existe no cadastro. O `left_only` mostrou.

> [!sim] Conte linhas antes e depois
>
> Depois de cada merge, compare os tamanhos. Leva uma linha e evita um dataset inteiro errado.

> [!atencao] Uma cópia que não engana mais
>
> Desde o pandas 3, um pedaço tirado de um DataFrame se comporta sempre como **cópia**: alterá-lo não muda o original. Por isso, `df[df["horas"] > 4]["horas"] = 0` não altera `df`. Escreva numa tacada só: `df.loc[df["horas"] > 4, "horas"] = 0`.
