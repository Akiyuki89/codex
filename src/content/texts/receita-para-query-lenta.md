> [!definicao]
>
> Consulta lenta se resolve com **método**, e não com palpite. Esta é a receita, na ordem em que vale a pena seguir.

> [!analogia] O médico e a dor de cabeça
>
> O bom médico não começa receitando. Pergunta **desde quando**, mede a pressão, pede um exame e só então dá **um** remédio. E marca a volta para ver se funcionou. Quem toma cinco remédios de uma vez não sabe qual ajudou.

```animacao
medico-e-dor-de-cabeca
```

**O caminho**

```fluxo
Está lenta ou está esperando?
Pegar o plano com valores reais
Achar o passo caro
Escolher um conserto
Medir de novo
```

## 1. Lenta ou esperando?

Enquanto ela roda, olhe:

```sql
SELECT pid, state, wait_event_type, wait_event, now() - query_start AS ha
FROM pg_stat_activity WHERE state = 'active' AND pid <> pg_backend_pid();
```

`wait_event_type = Lock` quer dizer que ela está **na fila** de uma trava. Nenhum índice resolve: vá para [conexões presas](/conceitos/locks-e-conexoes-presas).

## 2. O plano com valores reais

O cliente 42 tem 3 pedidos. O 7 tem 900 mil. O plano muda. Use o valor que **reclamou**, no banco de produção ou numa cópia com volume parecido.

## 3 e 4. O passo caro e o conserto

| O que o plano mostra | Provável conserto |
| --- | --- |
| `Seq Scan` com muitas linhas removidas | [Índice](/conceitos/indices) no filtro |
| Índice existe e não é usado | [Função na coluna, tipo diferente](/conceitos/quando-nao-criar-indice) |
| `Sort` antes de um `LIMIT` | [Índice composto](/conceitos/indice-composto) na ordem do `ORDER BY` |
| Previsto 1, real 50 mil | [ANALYZE](/conceitos/estatisticas-do-planner), estatística estendida |
| `external merge Disk` | [work_mem](/conceitos/memoria-do-postgresql) para essa consulta |
| `Heap Fetches` alto, tabela inchada | [VACUUM](/conceitos/vacuum) |
| Tudo rápido, mas chamada mil vezes | [N+1](/conceitos/consultas-n-mais-1) no código |
| Precisa mesmo ler milhões | [View materializada](/conceitos/materialized-views-no-postgresql) |

## Um caso completo

```sql
CREATE TABLE notas AS
SELECT n AS id, n % 3000 AS cliente_id, now() - n * INTERVAL '3 minutes' AS emitida_em, (n % 700)::numeric AS valor
FROM generate_series(1, 400000) n;
ANALYZE notas;
SET max_parallel_workers_per_gather = 0;
```

```sql Antes
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT id, valor FROM notas WHERE cliente_id = 42 ORDER BY emitida_em DESC LIMIT 5;
```

```text
Limit (actual rows=5.00 loops=1)
  ->  Sort (actual rows=5.00 loops=1)
        Sort Key: emitida_em DESC
        Sort Method: top-N heapsort  Memory: 25kB
        ->  Seq Scan on notas (actual rows=134.00 loops=1)
              Filter: (cliente_id = 42)
              Rows Removed by Filter: 399866
```

Leu 400 mil para devolver 5. O filtro é por igualdade, e a ordem é por data: índice composto, nessa ordem.

```sql Depois
CREATE INDEX notas_cliente_emitida_idx ON notas (cliente_id, emitida_em DESC);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF, SUMMARY OFF, BUFFERS OFF)
SELECT id, valor FROM notas WHERE cliente_id = 42 ORDER BY emitida_em DESC LIMIT 5;
```

```text
Limit (actual rows=5.00 loops=1)
  ->  Index Scan using notas_cliente_emitida_idx on notas (actual rows=5.00 loops=1)
        Index Cond: (cliente_id = 42)
        Index Searches: 1
```

Cinco linhas lidas, cinco devolvidas.

## 5. Medir de novo

Compare o mesmo valor, a mesma consulta, nas mesmas condições. E olhe o outro lado: as **gravações** ficaram mais lentas?

- [ ] Guardei o plano de antes
- [ ] Mudei uma coisa só
- [ ] Guardei o plano de depois
- [ ] Conferi com valores comuns e com o pior caso
- [ ] Anotei no código por que o índice existe

> [!atencao] Às vezes o conserto é outro
>
> A consulta mais rápida é a que **não** acontece. Um total que ninguém olha, uma tela que recarrega a cada segundo, uma lista sem paginação: pergunte se aquilo precisa existir.
