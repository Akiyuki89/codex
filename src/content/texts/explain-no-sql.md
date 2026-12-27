> [!definicao]
>
> `EXPLAIN` mostra o **plano**: os passos que o banco escolheu para responder. Com `ANALYZE`, ele **executa** e diz quanto tempo cada passo levou.

> [!analogia] O aplicativo de mapas
>
> Você pede o destino, e ele mostra a rota **antes** de sair: isso é o `EXPLAIN`. Depois da viagem, mostra quanto demorou cada trecho e onde havia trânsito: isso é o `EXPLAIN ANALYZE`.

```animacao
rota-no-mapa
```

## Só a previsão

```sql
EXPLAIN SELECT nome FROM funcionarios WHERE setor = 'Vendas';
```

```text
Seq Scan on funcionarios  (cost=0.00..1.09 rows=3 width=5)
  Filter: (setor = 'Vendas'::text)
```

- **`Seq Scan`** — vai ler a tabela inteira.
- **`cost=0.00..`** — uma nota de esforço, sem unidade. Serve para comparar planos, não é tempo.
- **`rows`** — quantas linhas ele **acha** que vão sair.

## Os caminhos que você vai ver

| Nome | O que faz |
| --- | --- |
| `Seq Scan` | Lê a tabela inteira |
| `Index Scan` | Vai pelo índice e busca a linha na tabela |
| `Index Only Scan` | O índice já tem tudo, nem abre a tabela |
| `Bitmap Heap Scan` | Anota as páginas pelo índice e visita em ordem |
| `Nested Loop`, `Hash Join`, `Merge Join` | Três jeitos de fazer o [JOIN](/conceitos/algoritmos-de-join-no-postgresql) |
| `Sort` | Precisou ordenar |

## Como ler uma árvore

```sql
EXPLAIN (COSTS OFF)
SELECT c.nome, p.id
FROM pedidos p JOIN clientes c ON c.id = p.cliente_id
WHERE p.status = 'pago';
```

```text
Hash Join
  Hash Cond: (p.cliente_id = c.id)
  ->  Seq Scan on pedidos p
        Filter: (status = 'pago'::text)
  ->  Hash
        ->  Seq Scan on clientes c
```

Leia **de dentro para fora**, do mais recuado para o menos: primeiro lê os clientes e os guarda numa lista de consulta rápida (`Hash`), depois lê os pedidos pagos e, por fim, junta os dois.

## Seq Scan é sempre ruim?

Não. Numa tabela pequena, ou quando você quer **quase todas** as linhas, ele é o melhor caminho. Ele é suspeito quando lê **milhões** para devolver **dez**.

## Nos outros bancos

| Banco | Comando |
| --- | --- |
| PostgreSQL | `EXPLAIN` e `EXPLAIN (ANALYZE, BUFFERS)` |
| MySQL | `EXPLAIN` e `EXPLAIN ANALYZE` |
| SQL Server | “Plano de Execução Real”, no SSMS |
| Oracle | `EXPLAIN PLAN FOR` e `DBMS_XPLAN` |
| SQLite | `EXPLAIN QUERY PLAN` |

> [!atencao] ANALYZE executa de verdade
>
> `EXPLAIN ANALYZE DELETE FROM pedidos` **apaga** os pedidos. Para medir uma gravação, faça dentro de `BEGIN` e termine com `ROLLBACK`.
