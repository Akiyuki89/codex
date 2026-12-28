> [!definicao]
>
> O **WAL** (*Write-Ahead Log*) é um **diário**: antes de alterar qualquer tabela no disco, o PostgreSQL escreve ali o que vai fazer. É o que garante o **D** de [ACID](/conceitos/acid).

> [!analogia] O caderno do padeiro
>
> Antes de mexer na despensa, o padeiro **anota**: “tirei 2 kg de farinha”. Acabou a luz no meio? Ao voltar, ele lê o caderno e sabe o que terminar. Anotar uma linha é rápido. Arrumar a despensa pode esperar o fim do dia.

```animacao
caderno-do-padeiro
```

## Por que é mais rápido, e não mais lento

Escrever na tabela é ir a **vários** lugares do disco. Escrever no diário é acrescentar **no fim** de um arquivo só. No `COMMIT`, basta o diário estar a salvo. As tabelas são gravadas depois, em lote, no [checkpoint](/conceitos/checkpoints).

**Depois da queda de energia**

```fluxo
O PostgreSQL liga e vê que não foi desligado direito
Volta ao último checkpoint
Relê o diário dali em diante e refaz cada mudança
Abre as portas, sem perder nada confirmado
```

## Ver o diário crescer

Cada ponto do diário tem um endereço, o **LSN**:

```sql
SELECT pg_current_wal_lsn();                       -- 0/3A000148
UPDATE farinha SET n = n + 1;
SELECT pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), '0/3A000148'));
```

O diário fica na pasta `pg_wal`, em pedaços de 16 MB.

## Trocar segurança por velocidade

`synchronous_commit = off` faz o `COMMIT` responder **antes** de o diário chegar ao disco. Numa queda, você pode perder as **últimas frações de segundo** confirmadas. O banco **não** fica corrompido.

```sql
BEGIN;
SET LOCAL synchronous_commit = off;
UPDATE produtos SET estoque = estoque WHERE id = 1;
COMMIT;
```

> [!sim] Serve para
>
> Contagem de cliques, registros que podem se perder. Vale por transação: o pagamento, ao lado, continua seguro.

> [!nao] fsync off
>
> Desligar o `fsync` é outra história: numa queda, o banco pode ficar **irrecuperável**. Só num banco de testes descartável.

## A pasta pg_wal encheu

É a pane clássica. O PostgreSQL não apaga pedaços de que **alguém** ainda precisa:

- o [arquivamento](/conceitos/pitr) está falhando;
- um [replication slot](/conceitos/replication-slots) foi abandonado.

> [!nao] Apagar arquivos de pg_wal na mão
>
> São a memória recente do banco. Apagou, pode não ligar nunca mais. Resolva a **causa**, e ele limpa sozinho.

> [!atencao] Tabela sem diário
>
> `CREATE UNLOGGED TABLE` não escreve no WAL: é bem mais rápida, e fica **vazia** depois de uma queda. Ótima para a tabela de passagem de uma importação.
