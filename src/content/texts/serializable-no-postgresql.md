> [!definicao]
>
> `SERIALIZABLE` garante que o resultado de várias transações ao mesmo tempo é **igual ao de rodá-las uma por vez**, em alguma ordem. Se não for possível, o banco **cancela** uma delas.

> [!analogia] Alguém fica com a criança
>
> Regra da casa: **sempre um adulto** em casa. O pai olha: “a mãe está aqui, posso sair”. A mãe olha, no mesmo segundo: “o pai está aqui, posso sair”. Os dois saem. Ninguém mexeu na coisa do outro, os dois conferiram, e a criança ficou sozinha.

```animacao
crianca-sozinha
```

## O problema, no banco

```sql
CREATE TABLE plantao (medico TEXT PRIMARY KEY, de_plantao BOOLEAN NOT NULL);
INSERT INTO plantao VALUES ('Ana', true), ('Beto', true);
```

A regra: ao menos um de plantão. Cada um confere e sai. Com `SERIALIZABLE`:

```sql Sessão A
BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT count(*) AS de_plantao FROM plantao WHERE de_plantao;
UPDATE plantao SET de_plantao = false WHERE medico = 'Ana';
```

```sql Sessão B
BEGIN ISOLATION LEVEL SERIALIZABLE;
SELECT count(*) AS de_plantao FROM plantao WHERE de_plantao;
UPDATE plantao SET de_plantao = false WHERE medico = 'Beto';
COMMIT;
```

O Beto confirmou primeiro. Quando a Ana tenta:

```sql
COMMIT;
```

```text
ERROR: could not serialize access due to read/write dependencies among transactions
DETAIL: Reason code: Canceled on identification as a pivot, during commit attempt.
```

```sql
SELECT * FROM plantao ORDER BY medico;
```

| medico | de_plantao |
| --- | --- |
| Ana | true |
| Beto | false |

O banco percebeu que as duas decisões, **juntas**, não caberiam em nenhuma fila. A Ana tenta de novo, lê que o Beto já saiu e fica.

## Por que os outros níveis não pegam

Cada um gravou uma linha **diferente**: não há disputa pela mesma linha. O nome desse defeito é *write skew*, “gravação torta”. Só o `SERIALIZABLE` enxerga, porque também observa o que cada um **leu**.

## Outra saída: travar

Dá para resolver no nível padrão, travando as linhas lidas:

```sql
SELECT * FROM plantao WHERE de_plantao FOR UPDATE;
```

O segundo espera o primeiro terminar. Funciona quando a linha **existe**. Se a regra é “não pode haver nenhuma”, não há o que travar.

| | `SERIALIZABLE` | `FOR UPDATE` |
| --- | --- | --- |
| Quando há conflito | Um falha e repete | Um espera |
| Você precisa lembrar de travar | Não | Sim, em todo lugar |
| Protege contra linha que ainda não existe | Sim | Não |

> [!atencao] Um só de fora estraga
>
> A garantia vale entre transações `SERIALIZABLE`. Se um script grava em `READ COMMITTED`, o banco não vigia por ele. E tenha sempre a nova tentativa para o erro `40001`.
