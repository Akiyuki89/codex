> [!definicao]
>
> `SELECT ... FOR UPDATE` lê as linhas e as **trava** para você. Quem quiser alterá-las espera a sua transação terminar.

> [!analogia] O provador da loja
>
> Você pega a última camisa do cabide e leva ao provador. Ela ainda não é sua, mas **ninguém mais a pega** enquanto você decide. Desistiu? Volta ao cabide. E, no caixa rápido, se uma cabine está ocupada, a pessoa vai para a **próxima livre**.

```animacao
provador-da-loja
```

## Ler, pensar e gravar

Quando a decisão não cabe num `UPDATE` só:

```sql Sessão A
BEGIN;
SELECT estoque FROM produtos WHERE id = 6 FOR UPDATE;
```

| estoque |
| --- |
| 5 |

Outra pessoa quer a mesma linha e não quer esperar:

```sql Sessão B
SELECT estoque FROM produtos WHERE id = 6 FOR UPDATE NOWAIT;
```

```text
ERROR: could not obtain lock on row in relation "produtos"
```

A primeira termina, e a linha fica livre:

```sql Sessão A
UPDATE produtos SET estoque = estoque - 1 WHERE id = 6;
COMMIT;
```

Um `SELECT` comum, sem `FOR UPDATE`, **não** espera: ele lê a versão anterior.

## Uma fila de tarefas no banco

Vários trabalhadores pegam tarefas, cada um a sua, sem repetir:

```sql
CREATE TABLE tarefas (id INTEGER PRIMARY KEY, nome TEXT, feita_em TIMESTAMPTZ);
INSERT INTO tarefas VALUES (1, 'enviar e-mail'), (2, 'gerar PDF'), (3, 'redimensionar foto');
```

```sql Sessão A
BEGIN;
SELECT id, nome FROM tarefas WHERE feita_em IS NULL ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
```

| id | nome |
| --- | --- |
| 1 | enviar e-mail |

```sql Sessão B
BEGIN;
SELECT id, nome FROM tarefas WHERE feita_em IS NULL ORDER BY id LIMIT 1 FOR UPDATE SKIP LOCKED;
```

| id | nome |
| --- | --- |
| 2 | gerar PDF |

O segundo **pulou** a tarefa travada. Se o primeiro trabalhador cair, a transação dele é desfeita, e a tarefa volta sozinha para a fila.


> [!sim] Fila pequena ou média
>
> Dispensa instalar outro sistema, e a tarefa nasce na mesma transação do pedido. Para volumes enormes, conheça o [BullMQ](/tecnologias/bullmq) e o [RabbitMQ](/tecnologias/rabbitmq).

## Os modos

| Escreva | Quando |
| --- | --- |
| `FOR UPDATE` | Vai alterar ou apagar |
| `FOR NO KEY UPDATE` | Vai alterar, mas não a chave. É mais leve |
| `FOR SHARE` | Só quer que ninguém mude enquanto você usa |

> [!atencao] Trave na ordem
>
> Dois processos que travam as linhas 1 e 2 em ordem trocada ficam um esperando o outro. Sempre `ORDER BY id`: veja [deadlocks](/conceitos/deadlocks-no-postgresql).
