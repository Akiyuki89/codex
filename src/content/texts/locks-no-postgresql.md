> [!definicao]
>
> Um **lock** (trava) é um aviso de “**estou usando**”. O PostgreSQL pega e solta travas sozinho para que dois comandos não se atropelem.

> [!analogia] O banheiro da lanchonete
>
> Lavar as mãos na pia dá para vários ao mesmo tempo. A **reforma** do banheiro exige que esteja vazio, e fecha a porta. O problema: o pedreiro **chegou** e está esperando o último sair. A partir daí, ninguém mais entra. A fila cresce por causa de quem ainda nem começou.

```animacao
reforma-do-banheiro
```

## As travas de tabela que importam

| Comando | Trava | Deixa ler? | Deixa gravar? |
| --- | --- | --- | --- |
| `SELECT` | `ACCESS SHARE` | Sim | Sim |
| `INSERT`, `UPDATE`, `DELETE` | `ROW EXCLUSIVE` | Sim | Sim |
| `CREATE INDEX` | `SHARE` | Sim | **Não** |
| `CREATE INDEX CONCURRENTLY`, `VACUUM` | `SHARE UPDATE EXCLUSIVE` | Sim | Sim |
| Quase todo `ALTER TABLE`, `DROP`, `TRUNCATE` | `ACCESS EXCLUSIVE` | **Não** | **Não** |

## A fila que derruba o sistema

Um `ALTER TABLE` que leva um milésimo de segundo pode parar tudo:

**Como acontece**

```fluxo
Um relatório lê a tabela há 10 minutos
O ALTER TABLE chega e espera o relatório acabar
Todo SELECT novo espera atrás do ALTER TABLE
O site inteiro para
```

A defesa é desistir rápido:

```sql Sessão B
BEGIN;
SELECT count(*) FROM clientes;
```

```sql
SET lock_timeout = '1s';
ALTER TABLE clientes ADD COLUMN apelido TEXT;
```

```text
ERROR: canceling statement due to lock timeout
```

Falhou em um segundo, ninguém ficou preso, e você tenta de novo mais tarde.

```sql Sessão B
COMMIT;
```

## Travas de linha

`UPDATE` e `DELETE` travam só as **linhas** que mudam. Duas pessoas alterando clientes diferentes não se atrapalham. Dá para travar por conta própria com [SELECT FOR UPDATE](/conceitos/select-for-update).

## A trava que você inventa

*Advisory lock*: um número qualquer que o seu sistema combina de respeitar. Serve para “só um servidor roda esta tarefa por vez”:

```sql
SELECT pg_try_advisory_lock(42) AS consegui;
```

| consegui |
| --- |
| true |

```sql Sessão B
SELECT pg_try_advisory_lock(42) AS consegui;
```

| consegui |
| --- |
| false |

Ela não trava tabela nenhuma. Só responde se alguém já pegou o 42.

## Quem está travando?

```sql
SELECT pid, pg_blocking_pids(pid) AS esperando_por, left(query, 60) AS consulta
FROM pg_stat_activity
WHERE cardinality(pg_blocking_pids(pid)) > 0;
```

Passo a passo em [locks e conexões presas](/conceitos/locks-e-conexoes-presas).

> [!atencao] A trava dura até o fim
>
> Não até o fim do comando: até o fim da **transação**. Por isso, em migrações, uma transação curta para cada mudança.
