> [!definicao]
>
> **Bloat** (inchaço) é o espaço **vazio** dentro de uma tabela ou índice: já foi linha morta, foi limpo, e ninguém reocupou.

> [!analogia] O armário cheio de cabides vazios
>
> O armário está “lotado”, mas metade são **cabides sem roupa**. Alguns vazios são bons: cabem as roupas da semana que vem. Metade do armário, não. Arrumar é tirar tudo e pôr de volta **junto**, num armário menor.

```animacao
cabides-vazios
```

## Como nasce

- Um `DELETE` enorme de registros antigos.
- Um `UPDATE` na tabela inteira.
- O [autovacuum](/conceitos/autovacuum) que não acompanhou, ou foi impedido.

## Medir

```sql
CREATE EXTENSION IF NOT EXISTS pgstattuple;
CREATE TABLE armario AS SELECT n AS id, repeat('r', 50) AS roupa FROM generate_series(1, 100000) n;
DELETE FROM armario WHERE id % 10 <> 0;
```

```sql
VACUUM armario;
```

```sql
SELECT pg_size_pretty(table_len) AS tamanho, tuple_percent AS dados, free_percent AS vazio
FROM pgstattuple('armario');
```

| tamanho | dados | vazio |
| --- | --- | --- |
| 8704 kB | 8.86 | 81.23 |

Apagamos 90% das linhas, e o tamanho não mudou. O `pgstattuple` lê a tabela inteira: em tabela gigante, use `pgstattuple_approx`.

## Arrumar o armário

```sql
REPACK armario;
```

```sql
SELECT pg_size_pretty(pg_relation_size('armario')) AS tamanho;
```

| tamanho |
| --- |
| 832 kB |

O `REPACK` chegou no PostgreSQL 19 e substitui o `VACUUM FULL` e o `CLUSTER`, que continuam existindo.

| Comando | Trava | Versão |
| --- | --- | --- |
| `VACUUM FULL` | Tudo, até o fim | Todas |
| `REPACK` | Tudo, até o fim | 19 |
| `REPACK (CONCURRENTLY)` | Só um instante, no fim | 19 |
| `pg_repack`, extensão à parte | Só um instante | Anteriores |

O modo `CONCURRENTLY` monta a cópia com a loja aberta e aplica o que mudou nesse meio-tempo. Precisa de espaço livre para uma segunda tabela e de uma forma de reconhecer cada linha, como a **chave primária**.

## Só o índice

Muitas vezes o inchaço está no índice. É mais leve: `REINDEX INDEX CONCURRENTLY nome`.

## Vale a pena?

> [!sim] Sim
>
> Você apagou muito e **não** vai precisar daquele espaço de novo.

> [!nao] Não
>
> A tabela cresce e encolhe toda semana. Ela vai inchar outra vez, e o espaço livre está sendo útil.

> [!atencao] Apaga por data?
>
> Se todo mês você apaga o mês mais antigo, [particione](/conceitos/particionamento-de-tabelas): descartar uma partição é instantâneo e não deixa cabide vazio nenhum.
