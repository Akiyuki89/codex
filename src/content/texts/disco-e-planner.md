> [!definicao]
>
> O planejador compara caminhos usando **custos**. Se os custos não descrevem o seu disco, ele escolhe mal. Estes parâmetros contam ao banco como é a **sua** máquina.

> [!analogia] O mapa com estradas antigas
>
> O aplicativo acha que a serra ainda é de terra e manda você pela rodovia, 40 km mais longa. A serra foi **asfaltada** há anos. Ninguém atualizou o mapa. O disco giratório era a estrada de terra. O SSD é o asfalto.

```animacao
mapa-desatualizado
```

## random_page_cost

É o custo de ler uma página **solta**, comparado ao de ler uma na sequência (que vale 1).

| Disco | Valor |
| --- | --- |
| Giratório | 4 (o padrão) |
| SSD, NVMe, nuvem | **1.1** |

Com 4, o banco evita o índice, achando que saltar no disco é caro. Veja a mesma consulta mudar de caminho:

```sql
CREATE TABLE itens AS SELECT n AS id, random(1, 2000) AS grupo, repeat('z', 60) AS obs FROM generate_series(1, 300000) n;
CREATE INDEX itens_grupo_idx ON itens (grupo);
ANALYZE itens;
SET max_parallel_workers_per_gather = 0;
SET enable_bitmapscan = off;
```

```sql Com 4
SET random_page_cost = 4;
EXPLAIN (COSTS OFF) SELECT * FROM itens WHERE grupo <= 25;
```

```text
Seq Scan on itens
  Filter: (grupo <= 25)
```

```sql Com 1.1
SET random_page_cost = 1.1;
EXPLAIN (COSTS OFF) SELECT * FROM itens WHERE grupo <= 25;
```

```text
Index Scan using itens_grupo_idx on itens
  Index Cond: (grupo <= 25)
```

(Desligamos o bitmap só para o exemplo ficar claro.)

## Leitura sem esperar

Até o 17, o banco pedia uma página e **ficava parado**. Desde o 18, ele pede várias e segue trabalhando enquanto chegam:

- **`io_method`** — `worker` (padrão) ou `io_uring`, no Linux moderno.
- **`effective_io_concurrency`** — quantos pedidos de uma vez. O padrão é 16. Bons SSDs aguentam centenas.

## Dividir o trabalho

Uma consulta que lê milhões de linhas pode usar vários processos:

```sql
SET enable_bitmapscan = on;
SET max_parallel_workers_per_gather = 2;
EXPLAIN (COSTS OFF) SELECT grupo, count(*) FROM itens GROUP BY grupo;
```

```text
Finalize HashAggregate
  Group Key: grupo
  ->  Gather
        Workers Planned: 2
        ->  Partial HashAggregate
              Group Key: grupo
              ->  Parallel Seq Scan on itens
```

`Workers Planned: 2` quer dizer dois ajudantes, além do principal.

| Parâmetro | Limita |
| --- | --- |
| `max_parallel_workers_per_gather` | Ajudantes por consulta |
| `max_parallel_workers` | Ajudantes no servidor todo |

Para relatório, ótimo. Num site com milhares de consultas curtas, deixe baixo: os ajudantes tomam o processador dos outros.

> [!atencao] Um disco por vez
>
> Discos diferentes na mesma máquina? Crie um `TABLESPACE` para cada e ajuste o custo **nele**: `ALTER TABLESPACE lento SET (random_page_cost = 4)`.
