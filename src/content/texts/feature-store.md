> [!definicao]
>
> Uma **feature store** é um lugar que guarda atributos prontos, em duas formas: **offline**, com todo o histórico, para o treino; e **online**, com o último valor, para responder rápido na previsão.

> [!analogia] A cozinha central e o food truck
>
> A rede tem uma **cozinha central** e vários caminhões. O molho é feito **uma vez**, na central, com uma receita só. Cada panela leva etiqueta de data. O caminhão leva só a panela de hoje, e joga fora a vencida. Se cada caminhão fizesse o próprio molho, com o tempo cada um teria um sabor.

```animacao
cozinha-central-ml
```

## Feature store offline e online

A mesma informação é lida de dois jeitos:

| | Offline | Online |
| --- | --- | --- |
| Pergunta | “Quanto valia em 3 de março?” | “Quanto vale **agora**?” |
| Volume | Milhões de linhas de uma vez | Uma conta por vez |
| Tempo | Minutos | Milissegundos |
| Onde mora | Parquet, data warehouse | Redis, banco chave e valor |

Uma única função calcula o atributo, e alimenta os dois:

```py
import duckdb, pandas as pd

con = duckdb.connect()
eventos = pd.DataFrame(
    {
        "conta": ["A", "A", "A", "B", "B"],
        "quando": pd.to_datetime(
            ["2026-03-01", "2026-03-05", "2026-03-12", "2026-03-02", "2026-03-03"]
        ),
        "acessos": [3, 5, 1, 7, 2],
    }
)

def calcular(eventos):  # UMA regra, para os dois lados
    return con.sql(
        """SELECT conta, quando, sum(acessos) OVER (PARTITION BY conta ORDER BY quando
                      RANGE BETWEEN INTERVAL 6 DAY PRECEDING AND CURRENT ROW)::INT AS acessos_7d
                      FROM eventos ORDER BY conta, quando"""
    ).df()

offline = calcular(eventos)  # toda a história
online = offline.groupby("conta").last().to_dict("index")  # só o último valor
print(offline.to_string(index=False))
print("online A:", online["A"]["acessos_7d"], "de", online["A"]["quando"].date())
```

```text
conta     quando  acessos_7d
    A 2026-03-01           3
    A 2026-03-05           8
    A 2026-03-12           1
    B 2026-03-02           7
    B 2026-03-03           9
online A: 1 de 2026-03-12
```

## Junções point-in-time e backfills

No treino, cada exemplo tem uma data: o dia em que a previsão **teria sido** feita. O atributo precisa ser o que se conhecia **naquele dia**. É a **junção no ponto do tempo**, e o DuckDB a faz com `ASOF JOIN`:

```py
exemplos = pd.DataFrame(
    {
        "conta": ["A", "A", "B"],
        "corte": pd.to_datetime(["2026-03-04", "2026-03-10", "2026-03-20"]),
    }
)

print(
    con.sql(
        """SELECT e.conta, e.corte::DATE AS corte, f.acessos_7d AS certo, f.quando::DATE AS valor_de,
                        u.acessos_7d AS com_o_ultimo
                 FROM exemplos e
                 ASOF LEFT JOIN offline f ON e.conta = f.conta AND e.corte >= f.quando
                 LEFT JOIN (SELECT conta, last(acessos_7d ORDER BY quando) AS acessos_7d FROM offline GROUP BY conta) u ON u.conta = e.conta
                 ORDER BY ALL"""
    )
    .df()
    .to_string(index=False)
)
```

```text
conta      corte  certo   valor_de  com_o_ultimo
    A 2026-03-04      3 2026-03-01             1
    A 2026-03-10      8 2026-03-05             1
    B 2026-03-20      9 2026-03-03             9
```

A coluna `com_o_ultimo` é o erro comum: juntar o valor **de hoje** a exemplos do passado. Em 4 de março, ninguém sabia o que aconteceria no dia 12. É [vazamento](/conceitos/vazamento-de-dados-em-ml), e o modelo parece ótimo até ser publicado.

**Backfill** é preencher o passado: você cria um atributo novo, ou corrige a regra, e recalcula para todas as datas antigas. Dois cuidados: use só o que existia em cada data, e guarde a versão antiga ao lado, até o modelo que a usa sair do ar.

## Paridade, TTL e valores padrão

**Paridade** é o treino e a produção receberem o mesmo número. Ela quebra em três detalhes que ninguém escreve:

- **TTL** (*time to live*), a validade: um valor de 40 dias atrás ainda conta?
- **Valor padrão**: a conta nova não tem histórico. É zero? É vazio?
- **Arredondamento e fuso**: o “dia” começa à meia-noite de onde?

Ponha os dois primeiros na função que os dois lados chamam:

```py
TTL, PADRAO = pd.Timedelta(days=7), -1  # -1 quer dizer "não sei", diferente de 0

def valor_ou_padrao(valor, valor_de, agora):
    if pd.isna(valor) or agora - valor_de > TTL:
        return PADRAO
    return int(valor)

def ler_online(conta, agora):
    r = online.get(conta)
    return valor_ou_padrao(r["acessos_7d"], r["quando"], agora) if r else PADRAO

def ler_offline(conta, agora):
    f = offline[(offline.conta == conta) & (offline.quando <= agora)]
    return (
        valor_ou_padrao(f.acessos_7d.iloc[-1], f.quando.iloc[-1], agora) if len(f) else PADRAO
    )

agora = pd.Timestamp("2026-03-14")
for conta in ("A", "B", "nova"):
    print(
        f"{conta:<5} online {ler_online(conta, agora):>2} | offline {ler_offline(conta, agora):>2}"
    )
assert all(ler_online(c, agora) == ler_offline(c, agora) for c in ("A", "B", "nova"))
```

```text
A     online  1 | offline  1
B     online -1 | offline -1
nova  online -1 | offline -1
```

A conta B tinha um valor, só que vencido. Sem o TTL, o modelo receberia um número velho como se fosse de hoje. Rode esse `assert` todo dia, com contas sorteadas, e avise quando falhar.

## Preciso de uma?

Existem ferramentas prontas; a mais conhecida entre as abertas é o **Feast**. Elas compensam com vários modelos dividindo atributos e previsão na hora. Com um modelo só, que roda uma vez por dia, uma tabela com data e uma função compartilhada resolvem. E leia a documentação sobre validade: no Feast, por exemplo, a leitura online de um valor vencido **ainda devolve o valor**, com uma marca de vencido. Quem trata essa marca é você.

> [!sim] Registre o valor que foi usado
>
> A cada previsão, grave os atributos recebidos. Eles servem para o próximo treino e para achar diferenças entre os dois lados.

> [!nao] Reescrever a conta em outra linguagem
>
> O treino em SQL e a produção em TypeScript parecem iguais, até o dia 29 de fevereiro. Uma regra, um lugar.

> [!atencao] “Não sei” é diferente de zero
>
> Zero acessos quer dizer que a pessoa não entrou. Sem dados quer dizer que você não olhou. Se os dois viram 0, o modelo aprende que conta nova é conta abandonada.
