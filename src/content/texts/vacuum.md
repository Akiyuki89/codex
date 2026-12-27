> [!definicao]
>
> `VACUUM` procura as [versões mortas](/conceitos/mvcc) das linhas e marca aquele espaço como **livre**, para as próximas linhas usarem.

> [!analogia] Limpar as mesas
>
> No restaurante cheio, o ajudante passa recolhendo pratos sujos. O salão **não fica menor**: as mesas é que ficam livres para os próximos. Se ele falta um dia, chegam clientes, não há mesa limpa, e o dono aluga o salão ao lado, sem precisar.

```animacao
limpar-as-mesas
```

## Ver o lixo aparecer e sumir

```sql
CREATE TABLE mesas (id INTEGER, estado TEXT) WITH (autovacuum_enabled = off);
INSERT INTO mesas SELECT n, 'suja' FROM generate_series(1, 50000) n;
SELECT pg_size_pretty(pg_relation_size('mesas')) AS tamanho;
```

| tamanho |
| --- |
| 2168 kB |

```sql
UPDATE mesas SET estado = 'limpa';
SELECT pg_size_pretty(pg_relation_size('mesas')) AS tamanho;
```

| tamanho |
| --- |
| 4328 kB |

**Dobrou**: 50 mil vivas e 50 mil mortas. Agora a faxina e outra atualização:

```sql
VACUUM mesas;
```

```sql
UPDATE mesas SET estado = 'suja';
SELECT pg_size_pretty(pg_relation_size('mesas')) AS tamanho;
```

| tamanho |
| --- |
| 4328 kB |

Não cresceu: as linhas novas ocuparam o lugar das mortas. Sem o `VACUUM`, teria triplicado.

## O que mais ele faz

- Atualiza o **mapa de visibilidade**, que deixa o [Index Only Scan](/conceitos/covering-index) rápido.
- **Congela** linhas antigas.

## Congelar?

Cada transação ganha um número, e o contador tem 4 bilhões de posições, em círculo. Para que o passado não vire “futuro” quando ele der a volta, o vacuum marca as linhas antigas como “visível para todos, sempre”. Se isso atrasar demais, o banco **para de aceitar gravações** para se proteger.

```sql
SELECT datname, age(datfrozenxid) AS idade FROM pg_database ORDER BY 2 DESC;
```

O [autovacuum](/conceitos/autovacuum) cuida disso ao passar de 200 milhões. Se a idade está perto de **1 bilhão**, investigue já.

## As variações

| Comando | Faz | Trava? |
| --- | --- | --- |
| `VACUUM t` | Libera para reuso | Não |
| `VACUUM ANALYZE t` | E refaz as [estatísticas](/conceitos/estatisticas-do-planner) | Não |
| `VACUUM FULL t` | Reescreve a tabela e devolve o espaço ao disco | **Tudo**, até leitura |

> [!atencao] Não devolve ao disco
>
> “Apaguei 90% da tabela e o disco continua cheio.” É o esperado: o espaço está livre **dentro** da tabela. Para devolvê-lo, veja [bloat e REPACK](/conceitos/bloat-e-repack).
