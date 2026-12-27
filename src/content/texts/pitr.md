> [!definicao]
>
> **PITR** (*recuperação num ponto do tempo*) junta uma **cópia completa** do banco com o **[diário de mudanças](/conceitos/wal)** guardado desde então. Restaurar é pôr a cópia e **repetir o diário** até o instante que você quer.

> [!analogia] O replay do jogo
>
> Você tem o jogo **salvo** no domingo e a **gravação de cada jogada** desde então. Fez uma besteira na quarta às 14h33? Carregue o domingo, reproduza as jogadas em velocidade rápida e **pare às 14h32**.

```animacao
replay-do-jogo
```

## 1. Guardar o diário

No servidor, cada pedaço cheio do WAL é copiado para um lugar seguro:

```properties
archive_mode = on
archive_command = 'test ! -f /arquivo/%f && cp %p /arquivo/%f'
```

`%p` é o caminho do pedaço, e `%f`, o nome. Esse `cp` é didático: na vida real, o destino é **outra máquina** ou um armazenamento de nuvem.

## 2. A cópia completa

```bash
pg_basebackup -D /backup/base -c fast -P
pg_verifybackup /backup/base
```

```text
23841/23841 kB (100%), 1/1 tablespace
backup successfully verified
```

## 3. O desastre

Às 05:41:35, tudo bem. Às 05:41:37, alguém roda `DELETE FROM pedidos` sem `WHERE`.

## 4. Voltar

Numa **cópia ao lado**, com outra porta, diga até onde ir:

```properties
restore_command = 'cp /arquivo/%f %p'
recovery_target_time = '2026-12-27 05:41:35.867679-03'
port = 5433
```

```bash
touch /backup/volta/recovery.signal
pg_ctl -D /backup/volta start
```

O log conta a história:

```text
starting point-in-time recovery to 2026-12-27 05:41:35.867679-03
consistent recovery state reached at 0/02000128
recovery stopping before commit of transaction 665, time 2026-12-27 05:41:37.15664-03
pausing at the end of recovery
```

Ele parou **antes** da transação que apagou tudo. O banco está em pausa, só para leitura: confira se os dados estão lá.

```sql
SELECT count(*) FROM pedidos;    -- 5, estão todos
SELECT pg_wal_replay_resume();   -- pode valer
```

Depois, copie **só** o que se perdeu para o banco de produção, que continuou vendendo nesse meio-tempo.

> [!nao] Restaurar por cima
>
> Você perde o banco atual, e as vendas feitas depois do erro. Ao lado, sempre.

## Copiar só o que mudou

Desde o PostgreSQL 17, há backup **incremental**. Com `summarize_wal = on`:

```bash
pg_basebackup -D /backup/seg --incremental=/backup/base/backup_manifest
pg_combinebackup /backup/base /backup/seg -o /backup/completo
```

## Não faça na mão

As ferramentas **pgBackRest**, **Barman** e **WAL-G** cuidam de compressão, criptografia, envio para a nuvem, prazo de guarda e testes. Na nuvem gerenciada, o PITR já vem pronto.

> [!atencao] Vigie o arquivamento
>
> Se o `archive_command` falha, o WAL se acumula até **encher o disco** e parar o banco. Olhe `failed_count` e `last_failed_time` em `pg_stat_archiver`, com alerta.
