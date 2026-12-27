> [!definicao]
>
> **Operar** a busca vetorial é saber o que o banco **fez** em cada consulta: que índice usou, quanto leu e quantos candidatos o **filtro** eliminou.

> [!analogia] Os canhotos da praça
>
> Você precisa de 10 canhotos. O ajudante traz as **40 pessoas mais próximas** e só então pergunta quem é canhoto. Vêm 4. Há dezenas de canhotos na praça, um pouco mais longe, e ele não foi buscar. Dá para mandá-lo **voltar e trazer mais**. Ou, melhor, ter desde o começo uma **lista só de canhotos**.

```animacao
canhotos-da-praca-ml
```

## Ler o plano

Os dados são os mesmos 40 mil vetores do [`carga.py`](/conceitos/hnsw-e-ivfflat). O cliente `grande` tem 90% das linhas, e o `raro`, 0,5%.

```py preparar.py
from carga import conectar, carregar
con = conectar()
_, donos = carregar(con)
con.execute("CREATE INDEX trechos_hnsw ON trechos USING hnsw (embedding vector_cosine_ops)")
con.execute("CREATE TABLE pergunta AS SELECT embedding AS v FROM trechos WHERE id = 7")
print({d: int((donos == d).sum()) for d in ("grande", "medio", "raro")})
```

```text
{'grande': 35995, 'medio': 3811, 'raro': 194}
```

O `EXPLAIN ANALYZE` executa a consulta e conta o que aconteceu. No PostgreSQL 18, os **buffers** já vêm juntos: são os blocos de 8 KB lidos.

```sql
SET enable_seqscan = off;   -- só para comparar os dois planos
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM trechos ORDER BY embedding <=> (SELECT v FROM pergunta) LIMIT 10;
SET enable_seqscan = on; SET enable_indexscan = off;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM trechos ORDER BY embedding <=> (SELECT v FROM pergunta) LIMIT 10;
```

```text
                                 QUERY PLAN
----------------------------------------------------------------------------
 Limit (actual rows=10.00 loops=1)
   Buffers: shared hit=715
   InitPlan 1
     ->  Seq Scan on pergunta (actual rows=1.00 loops=1)
           Disabled: true
           Buffers: shared hit=1
   ->  Index Scan using trechos_hnsw on trechos (actual rows=10.00 loops=1)
         Order By: (embedding <=> (InitPlan 1).col1)
         Index Searches: 1
         Buffers: shared hit=715
 Planning:
   Buffers: shared hit=136

                           QUERY PLAN
----------------------------------------------------------------
 Limit (actual rows=10.00 loops=1)
   Buffers: shared hit=1553
   InitPlan 1
     ->  Seq Scan on pergunta (actual rows=1.00 loops=1)
           Buffers: shared hit=1
   ->  Sort (actual rows=10.00 loops=1)
         Sort Key: ((trechos.embedding <=> (InitPlan 1).col1))
         Sort Method: top-N heapsort  Memory: 25kB
         Buffers: shared hit=1553
         ->  Seq Scan on trechos (actual rows=40000.00 loops=1)
               Buffers: shared hit=1553
 Planning:
   Buffers: shared hit=1
```

Procure três coisas: **Index Scan** com o nome do índice vetorial, o número de **Buffers** e as linhas que passaram por cada etapa. O segundo plano leu a tabela inteira. Se o seu índice não aparece no plano, confira o operador, a classe e se há `ORDER BY` com `LIMIT`. Mais sobre leitura de planos em [EXPLAIN](/conceitos/explain-no-sql).

## Filtro raro e candidatos insuficientes

O índice não sabe nada sobre clientes. Ele entrega os mais próximos **de todo mundo**, e o filtro descarta depois. Aqui desligamos a busca iterativa para ver o problema:

```py filtro.py
from carga import conectar
con = conectar()
con.execute("SET enable_seqscan = off")
def contar(tenant, modo):
    con.execute(f"SET hnsw.iterative_scan = {modo}")
    return len(con.execute("""SELECT id FROM trechos WHERE tenant = %s
        ORDER BY embedding <=> (SELECT v FROM pergunta) LIMIT 10""", (tenant,)).fetchall())

for modo in ("off", "strict_order"):
    print(modo, {t: contar(t, modo) for t in ("grande", "medio", "raro")})
```

```text
off {'grande': 10, 'medio': 3, 'raro': 0}
strict_order {'grande': 10, 'medio': 10, 'raro': 10}
```

Com `off`, o cliente raro pediu 10 e recebeu quase nada, embora tenha quase duzentos trechos. A conta explica: o índice trouxe uns 40 candidatos, e 0,5% de 40 é zero vírgula dois.

Com a **busca iterativa**, o índice volta e traz mais candidatos até completar o `LIMIT` ou atingir um teto, o `hnsw.max_scan_tuples` (20 mil por padrão). Desde o pgvector 1.0, ela já vem **ligada** no HNSW. Em versões anteriores, é preciso ligar.

Ela resolve a quantidade e cobra em leitura. Para filtros muito raros, o melhor caminho é outro: um índice comum em `tenant` e a **busca exata** no que sobrar.

```sql
CREATE INDEX trechos_tenant ON trechos (tenant);
ANALYZE trechos;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF)
SELECT id FROM trechos WHERE tenant = 'raro'
ORDER BY embedding <=> (SELECT v FROM pergunta) LIMIT 10;
```

```text
                                     QUERY PLAN
-------------------------------------------------------------------------------------
 Limit (actual rows=10.00 loops=1)
   Buffers: shared hit=185 read=2
   InitPlan 1
     ->  Seq Scan on pergunta (actual rows=1.00 loops=1)
           Buffers: shared hit=1
   ->  Sort (actual rows=10.00 loops=1)
         Sort Key: ((trechos.embedding <=> (InitPlan 1).col1))
         Sort Method: top-N heapsort  Memory: 25kB
         Buffers: shared hit=185 read=2
         ->  Index Scan using trechos_tenant on trechos (actual rows=194.00 loops=1)
               Index Cond: (tenant = 'raro'::text)
               Index Searches: 1
               Buffers: shared hit=182 read=2
 Planning:
   Buffers: shared hit=58 read=1
```

O próprio banco trocou de plano: com menos de duzentas linhas, medir todas sai barato, e o resultado é **exato**.

## Partições por cliente

Num índice compartilhado, os vetores de um cliente influenciam o acerto e a velocidade do outro. Uma **partição** é uma tabela menor dentro da grande, com o próprio índice:

```sql
CREATE TABLE por_cliente (id int, tenant text, embedding vector(64)) PARTITION BY LIST (tenant);
CREATE TABLE pc_grande PARTITION OF por_cliente FOR VALUES IN ('grande');
CREATE TABLE pc_medio  PARTITION OF por_cliente FOR VALUES IN ('medio');
CREATE TABLE pc_resto  PARTITION OF por_cliente DEFAULT;
INSERT INTO por_cliente SELECT * FROM trechos;
CREATE INDEX ON por_cliente USING hnsw (embedding vector_cosine_ops);
ANALYZE por_cliente;
EXPLAIN (COSTS OFF)
SELECT id FROM por_cliente WHERE tenant = 'medio'
ORDER BY embedding <=> (SELECT v FROM pergunta) LIMIT 10;
```

```text
                              QUERY PLAN
-----------------------------------------------------------------------
 Limit
   InitPlan 1
     ->  Seq Scan on pergunta
   ->  Index Scan using pc_medio_embedding_idx on pc_medio por_cliente
         Order By: (embedding <=> (InitPlan 1).col1)
         Filter: (tenant = 'medio'::text)
```

O plano só toca na partição do cliente. Com milhares de clientes pequenos, não faça uma partição para cada um: agrupe por *hash* ou separe só os gigantes. Veja [particionamento](/conceitos/particionamento-de-tabelas).

## Quando sair do PostgreSQL

| Opção | O que é | Faz sentido quando |
| --- | --- | --- |
| **pgvector** | Extensão do banco que você já tem | Texto, permissão e vetor precisam mudar **juntos**, numa transação |
| **FAISS** | Biblioteca, roda dentro do seu programa | Experimentos, lotes enormes, controle fino. Permissão e gravação ficam por sua conta |
| **Qdrant** | Servidor só para vetores, com filtros | Volume e carga de busca justificam operar **mais um** sistema |

Um segundo sistema traz uma pergunta diária: os dois estão **sincronizados**? Um documento apagado no banco e vivo no índice é um vazamento.

> [!nao] Aumentar o `ef_search` para o filtro raro
>
> Passar de 40 para 400 traz, em média, dois trechos de um cliente com 0,5% das linhas. Você paga dez vezes mais e ainda falta.

> [!atencao] O tempo da primeira vez
>
> Rode cada consulta duas vezes. Na primeira, os blocos vêm do disco (`read`). Na segunda, da memória (`hit`). Compare sempre na mesma condição, ou você vai elogiar o índice por um trabalho que foi do cache.
