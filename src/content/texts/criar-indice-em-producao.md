> [!definicao]
>
> `CREATE INDEX CONCURRENTLY` cria o índice **sem impedir** as gravações na tabela. O comum é mais rápido, mas barra `INSERT`, `UPDATE` e `DELETE` até terminar.

> [!analogia] Trocar o piso com a loja aberta
>
> Fechar a loja e trocar o piso leva um dia, e ninguém compra. Trocar **por partes**, com clientes passando, leva três, com fitas e desvios. Numa loja de rua movimentada, vale a demora.

```animacao
piso-da-loja-aberta
```

## Os dois

| | `CREATE INDEX` | `CREATE INDEX CONCURRENTLY` |
| --- | --- | --- |
| Leituras | Seguem | Seguem |
| Gravações | **Param** | Seguem |
| Leituras da tabela | Uma | Duas, e espera transações antigas |
| Cabe em transação | Sim | **Não** |
| Se falhar | Some tudo | Deixa um índice **inválido** |

```sql
CREATE INDEX CONCURRENTLY pedidos_cliente_id_idx ON pedidos (cliente_id);
```

## Quando fica pelo meio

Um `UNIQUE` com valores repetidos, ou a conexão que caiu. O índice fica lá, ocupando espaço, atualizado a cada gravação e **sem ser usado**:

```sql
SELECT indexrelid::regclass AS indice FROM pg_index WHERE NOT indisvalid;
```

Achou? Apague e comece de novo:

```sql
DROP INDEX CONCURRENTLY nome_do_indice;
```

## Acompanhar

```sql
SELECT phase, blocks_done, blocks_total FROM pg_stat_progress_create_index;
```

## Ir mais rápido

O índice é montado na memória `maintenance_work_mem`. Só para esta sessão, dê mais:

```sql
SET maintenance_work_mem = '1GB';
SET max_parallel_maintenance_workers = 4;
```

## Recriar um índice inchado

```sql
REINDEX INDEX CONCURRENTLY pedidos_cliente_id_idx;
```

Cria um novo ao lado, troca e apaga o velho, com a loja aberta.

> [!sim] Na migração
>
> Ferramentas como Prisma e Django abrem uma transação por migração. Procure a opção para desligá-la **nesse** arquivo, ou o comando falha.

> [!atencao] Parado para sempre?
>
> Ele espera **todas** as transações antigas terminarem. Uma sessão esquecida aberta, e o índice nunca acaba. Veja [conexões presas](/conceitos/locks-e-conexoes-presas).
