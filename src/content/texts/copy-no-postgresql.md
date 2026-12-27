> [!definicao]
>
> `COPY` leva **muitas linhas de uma vez** entre um arquivo e uma tabela. É o jeito mais rápido de importar ou exportar.

> [!analogia] O caminhão de mudança
>
> Levar a mudança no colo, uma caixa por viagem, funciona. O caminhão leva tudo de uma vez pela **porta larga**. O `INSERT` um a um é o colo. O `COPY` é o caminhão.

```animacao
caminhao-de-mudanca
```

## Importar um CSV

O arquivo `novos.csv`:

```csv
nome,email,cidade
Gabi,gabi@exemplo.com,Natal
Hugo,hugo@exemplo.com,Belém
```

No `psql`, com a barra, ele lê o arquivo da **sua** máquina:

```text
\copy clientes (nome, email, cidade) FROM 'novos.csv' WITH (FORMAT csv, HEADER match)
COPY 2
```

`HEADER match` confere se os nomes do cabeçalho batem com as colunas. É um cinto de segurança barato.

## Com barra ou sem?

| | `\copy` | `COPY` |
| --- | --- | --- |
| Quem lê o arquivo | O `psql`, na sua máquina | O servidor, no disco **dele** |
| Precisa de poder especial | Não | Sim |
| Use quando | Quase sempre | O arquivo já está no servidor |

## Exportar

```text
\copy (SELECT nome, cidade FROM clientes ORDER BY nome) TO 'clientes.csv' WITH (FORMAT csv, HEADER)
```

Aceita uma consulta inteira. Desde o PostgreSQL 19, também sai em `FORMAT json`.

## E quando há linhas quebradas?

Por padrão, uma linha ruim cancela **tudo**. Para pular as ruins e saber quantas foram:

```text
\copy metas FROM 'metas.csv' WITH (FORMAT csv, HEADER, ON_ERROR ignore, LOG_VERBOSITY verbose)
NOTICE:  skipping row due to data type incompatibility at line 3 for column "meta": "doze"
NOTICE:  1 row was skipped due to data type incompatibility
COPY 2
```

## O jeito seguro de importar

**Tabela de passagem**

```fluxo
Crie uma tabela só com colunas TEXT
Carregue tudo nela com COPY
Procure o que está errado com SELECT
Converta e grave na tabela de verdade
Apague a de passagem
```

## Dentro do seu programa

Os clientes sabem falar `COPY` sem arquivo: `pg-copy-streams` no Node.js, `cursor.copy()` no psycopg. Os dados saem direto do programa para a tabela.

> [!atencao] Carga gigante
>
> Milhões de linhas numa tabela nova? Carregue **antes** de criar os índices, crie-os depois e termine com `ANALYZE`. O banco escreve bem menos.
