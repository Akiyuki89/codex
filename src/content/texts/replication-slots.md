> [!definicao]
>
> Um **replication slot** é um marcador, no principal, de **até onde** cada réplica já leu o [diário](/conceitos/wal). O que ela ainda não leu **não é apagado**.

> [!analogia] O jornal do vizinho viajando
>
> O porteiro guarda os jornais do vizinho até ele voltar. Ótimo por uma semana. Se ele **se mudou** e não avisou, a pilha cresce até fechar o corredor. O porteiro só está cumprindo ordens.

```animacao
jornal-do-vizinho
```

## Com e sem

| | Sem slot | Com slot |
| --- | --- | --- |
| Réplica fora por uma hora | Talvez não volte: `requested WAL segment has already been removed` | Volta e recupera |
| Réplica desligada para sempre | Nada acontece | O disco do principal **enche** |

## Olhar

```text
principal=# SELECT slot_name, slot_type, active, wal_status FROM pg_replication_slots;
 slot_name | slot_type | active | wal_status
-----------+-----------+--------+------------
 replica1  | physical  | t      | reserved
```

Quanto cada um está segurando:

```sql
SELECT slot_name, active, pg_size_pretty(pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn)) AS preso
FROM pg_replication_slots
ORDER BY pg_wal_lsn_diff(pg_current_wal_lsn(), restart_lsn) DESC;
```

`active = f` e `preso` crescendo é o vizinho que se mudou.

## Remover

```sql
SELECT pg_drop_replication_slot('replica_velha');
```

Confirme antes que **ninguém** mais o usa: a réplica dona dele terá de ser refeita do zero.

## O cinto de segurança

Por padrão, **não há limite**. Ponha um:

```properties
max_slot_wal_keep_size = 50GB
idle_replication_slot_timeout = 2d
```

- O primeiro: passou de 50 GB, o slot é **invalidado**, e o disco se salva. A réplica se perde, o banco não.
- O segundo, do PostgreSQL 18: dois dias sem ninguém usar, ele é invalidado.

## Dois tipos

- **Físico** — para [réplicas](/conceitos/replicacao-fisica) do servidor inteiro.
- **Lógico** — para [replicação lógica](/conceitos/replicacao-logica) e ferramentas de [CDC](/conceitos/cdc-no-postgresql). Além do diário, ele também segura a **limpeza do vacuum** no catálogo do banco.

- [ ] Todo slot tem um dono conhecido
- [ ] Há limite de tamanho
- [ ] Há alerta para slot inativo e para `preso` acima do normal

> [!atencao] O Debezium do estagiário
>
> O caso real mais comum: alguém testou uma ferramenta de CDC numa sexta, desinstalou e foi embora. O slot ficou. Na madrugada de domingo, o disco encheu.
