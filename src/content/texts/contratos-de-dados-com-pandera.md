> [!definicao]
>
> Um **contrato de dados** é a lista do que uma tabela **promete**: colunas, tipos, faixas, chaves únicas. Escrito em **código**, ele é conferido toda vez que o dado chega. O **Pandera** é uma biblioteca de Python para isso.

> [!analogia] O recebimento do mercado
>
> O caminhão encosta às 5 da manhã. Antes de a mercadoria ir para a prateleira, alguém confere **a nota**: veio leite? Veio na validade? A caixa está fechada? O que não passa vai para uma **área separada**, com uma etiqueta: “vencido”. E, se metade da carga estiver estragada, o caminhão **volta inteiro**.

```animacao
recebimento-de-mercadoria-ml
```

## Tipos, faixas e unicidade

Um chamado precisa ter identificador único, canal conhecido e um tempo que faça sentido:

```py contrato.py
import pandas as pd
import pandera.pandas as pa

contrato = pa.DataFrameSchema(
    {
        "id":     pa.Column(int, unique=True),
        "conta":  pa.Column(str, pa.Check.str_matches(r"^[a-z]+$")),
        "canal":  pa.Column(str, pa.Check.isin(["chat", "email"])),
        "aberto": pa.Column("datetime64[us]"),
        "fechado": pa.Column("datetime64[us]", nullable=True),   # pode estar em aberto
        "horas":  pa.Column(float, pa.Check.in_range(0, 24 * 90), nullable=True),
    },
    strict=True,          # coluna a mais também é erro
)

bom = pd.DataFrame({
    "id": [1, 2], "conta": ["acme", "beta"], "canal": ["chat", "email"],
    "aberto": pd.to_datetime(["2026-03-01 09:00", "2026-03-02 10:00"]).as_unit("us"),
    "fechado": pd.to_datetime(["2026-03-01 12:00", None]).as_unit("us"),
    "horas": [3.0, None],
})
print(contrato.validate(bom).shape, "passou")
```

```text
(2, 6) passou
```

Cada coluna declara o tipo, se aceita nulo e os testes (`Check`). Passou? O `validate` devolve a própria tabela, então cabe no meio de uma sequência de passos.

Agora, um lote ruim. Com `lazy=True`, ele junta **todas** as falhas:

```py contrato.py
ruim = bom.copy()
ruim.loc[1, "id"] = 1                 # repetido
ruim.loc[1, "canal"] = "fax"          # canal que não existe
ruim.loc[0, "horas"] = -5.0           # tempo negativo

try:
    contrato.validate(ruim, lazy=True)
except pa.errors.SchemaErrors as erro:
    falhas = erro.failure_cases[["column", "check", "failure_case", "index"]]
    print(falhas.to_string(index=False))
```

```text
column                   check failure_case  index
    id        field_uniqueness            1      0
    id        field_uniqueness            1      1
 canal isin(['chat', 'email'])          fax      1
 horas       in_range(0, 2160)         -5.0      0
```

O relatório diz a coluna, a regra, o valor e a **linha**. É isso que você manda para quem cuida da fonte.

## Integridade referencial e regras entre colunas

Cada coluna pode estar perfeita, e a linha, absurda: um chamado **fechado antes de ser aberto**. A regra entre colunas recebe a tabela inteira:

```py contrato.py
completo = contrato.add_columns({})               # uma cópia do contrato
completo.checks = [
    pa.Check(lambda d: d["fechado"].isna() | (d["fechado"] >= d["aberto"]),
             name="fecha_depois_de_abrir"),
    pa.Check(lambda d: d["fechado"].isna() == d["horas"].isna(),
             name="horas_so_se_fechou"),
]

torto = bom.copy()
torto.loc[0, "fechado"] = pd.Timestamp("2026-02-27")
try:
    completo.validate(torto, lazy=True)
except pa.errors.SchemaErrors as erro:
    print(sorted(set(erro.failure_cases["check"])))
```

```text
['fecha_depois_de_abrir']
```

**Integridade referencial** é a promessa **entre tabelas**: toda `conta` de um chamado existe no cadastro. Para conferir, procure quem não tem par:

```py contrato.py
cadastro = pd.DataFrame({"conta": ["acme", "zeta"]})
orfas = set(bom["conta"]) - set(cadastro["conta"])
print("contas sem cadastro:", orfas)
```

```text
contas sem cadastro: {'beta'}
```

Num banco relacional, a [chave estrangeira](/conceitos/restricoes-avancadas-no-postgresql) barra isso na entrada. Em arquivos e eventos, ninguém barra: confira você.

## Pandera, testes e quarentena

Achou linhas ruins. E agora? Há três saídas:

| Saída | Quando |
| --- | --- |
| **Parar** | Falta uma coluna, o tipo mudou, há falhas demais |
| **Quarentena** | Poucas linhas ruins, e o resto está bom |
| **Avisar e seguir** | A regra é uma suspeita, e não uma certeza |

**Quarentena** é uma tabela separada, com a linha original e o **motivo**. Nada é apagado:

```py contrato.py
def receber(lote, limite=0.4):
    try:
        return contrato.validate(lote, lazy=True), lote.iloc[0:0]
    except pa.errors.SchemaErrors as erro:
        f = erro.failure_cases
        if f["index"].isna().any():  # problema do lote, e não de linhas
            raise ValueError(
                "lote recusado, confira: "
                + str(f.loc[f["index"].isna(), "failure_case"].iloc[0])
            )
        motivos = f.groupby("index")["check"].agg(lambda s: "; ".join(sorted(set(map(str, s)))))
        if len(motivos) / len(lote) > limite:
            raise ValueError(f"lote recusado: {len(motivos)} de {len(lote)} linhas ruins")
        presos = lote.loc[motivos.index].assign(motivo=motivos)
        return contrato.validate(lote.drop(motivos.index)), presos

lote = pd.concat([bom, bom.assign(id=[3, 4], canal=["fax", "chat"])], ignore_index=True)
limpo, presos = receber(lote)
print(
    "aceitas:", list(limpo["id"]), "| em quarentena:", presos[["id", "motivo"]].values.tolist()
)
```

```text
aceitas: [1, 2, 4] | em quarentena: [[3, "isin(['chat', 'email'])"]]
```

E quando falta uma coluna inteira, o lote volta:

```py contrato.py
try:
    receber(lote.drop(columns="canal"))
except ValueError as erro:
    print(erro)
```

```text
lote recusado, confira: canal
```

> [!sim] Guarde o contrato junto do código
>
> Ele é um arquivo Python, vai para o Git e tem histórico. Quando a regra mudar, a revisão mostra quem mudou e por quê.

> [!nao] Escrever cinquenta regras no primeiro dia
>
> Comece com as que já doeram: chave única, colunas obrigatórias, faixas impossíveis. Um contrato que apita à toa é desligado na segunda semana.

> [!atencao] Confira na saída também
>
> O contrato na entrada protege você da fonte. Um segundo, **depois** das suas transformações, protege os outros de você. Muitos defeitos nascem no próprio código de preparo, num merge que duplicou linhas.
