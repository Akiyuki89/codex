> [!definicao]
>
> Uma **réplica física** é uma cópia do servidor inteiro que se mantém igual **repetindo o [WAL](/conceitos/wal)** do principal, à medida que ele é escrito. Ela aceita **leituras**.

> [!analogia] O aprendiz ao lado do pintor
>
> O mestre pinta. O aprendiz, num quadro ao lado, repete **cada pincelada** segundos depois. Se o mestre adoece, há um quadro quase igual, e alguém que sabe continuar. E os visitantes podem apreciar o quadro do aprendiz sem atrapalhar o mestre.

```animacao
aprendiz-de-pintor
```

## Montar

No principal, um usuário só para isso e uma linha na [portaria](/conceitos/pg-hba-e-tls):

```sql
CREATE ROLE replicador LOGIN REPLICATION PASSWORD 'troque-esta';
```

```properties
# pg_hba.conf
hostssl  replication  replicador  10.0.1.20/32  scram-sha-256
```

Na máquina da réplica:

```bash
pg_basebackup -h principal -U replicador -D /dados -R -C -S replica1 -X stream -P
```

- **`-R`** — deixa pronto o arquivo que diz “você é uma réplica”.
- **`-C -S replica1`** — cria um [slot](/conceitos/replication-slots), para o principal guardar o diário que ela ainda não leu.

Ligue o servidor, e pronto.

## Ver funcionando

Grave no principal, leia na réplica:

```text
principal=# INSERT INTO t VALUES (2, 'b');
INSERT 0 1

replica=# SELECT * FROM t;
 id | v
----+---
  1 | a
  2 | b

replica=# INSERT INTO t VALUES (3, 'c');
ERROR:  cannot execute INSERT in a read-only transaction
```

No principal, quem está copiando:

```text
principal=# SELECT application_name, state, sync_state, replay_lag FROM pg_stat_replication;
 application_name |   state   | sync_state |   replay_lag
------------------+-----------+------------+-----------------
 walreceiver      | streaming | async      | 00:00:00.035887
```

## O atraso

A réplica vê o passado, por alguns milissegundos. O caso clássico: a pessoa salva o perfil, a página recarrega **lendo da réplica**, e aparece o nome antigo. Saídas em [separar leitura e escrita](/conceitos/leitura-e-escrita-separadas).

## Consulta longa na réplica

```text
ERROR:  canceling statement due to conflict with recovery
```

O principal limpou linhas que o seu relatório ainda lia. Escolha:

| Ajuste na réplica | Efeito |
| --- | --- |
| `max_standby_streaming_delay = 5min` | A réplica **espera**, e fica atrasada |
| `hot_standby_feedback = on` | O principal **não limpa**, e pode inchar |

> [!atencao] Réplica não é backup
>
> O `DELETE` errado chega a ela antes de você tirar a mão do teclado. Veja o [plano de backup](/conceitos/rpo-e-rto-no-banco).
