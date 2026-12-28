> [!definicao]
>
> Uma **transação** é um grupo de comandos que o banco trata como **um só**: ou **todos** valem, ou **nenhum** vale.

> [!analogia] A troca de figurinhas
>
> Você e um amigo trocam figurinhas. Se você entrega a sua e ele sai correndo, deu errado. A troca só vale quando **as duas** mãos soltam ao mesmo tempo. Se uma hesita, cada um volta com o que tinha.

```animacao
troca-de-figurinhas
```

## O exemplo do dinheiro

Transferir R$ 100 são **duas** gravações: tirar de uma conta e pôr na outra. E se o servidor cair entre elas? O dinheiro **some**.

```sql
CREATE TABLE contas (dono TEXT PRIMARY KEY, saldo NUMERIC(10, 2) NOT NULL CHECK (saldo >= 0));
INSERT INTO contas VALUES ('Ana', 300), ('Bia', 50);

BEGIN;
UPDATE contas SET saldo = saldo - 100 WHERE dono = 'Ana';
UPDATE contas SET saldo = saldo + 100 WHERE dono = 'Bia';
COMMIT;

SELECT * FROM contas ORDER BY dono;
```

| dono | saldo |
| --- | --- |
| Ana | 200.00 |
| Bia | 150.00 |

- **`BEGIN`** — abre o pacote.
- **`COMMIT`** — “pode valer”. Daqui não tem volta.
- **`ROLLBACK`** — “esquece tudo”.

## Quando dá errado no meio

A Bia tenta mandar 500, e só tem 150:

```sql
BEGIN;
UPDATE contas SET saldo = saldo + 500 WHERE dono = 'Ana';
```

```sql
UPDATE contas SET saldo = saldo - 500 WHERE dono = 'Bia';
```

```text
ERROR: new row for relation "contas" violates check constraint "contas_saldo_check"
DETAIL: Failing row contains (Bia, -350.00).
```

A regra `saldo >= 0` barrou a segunda. E a primeira, que já tinha posto 500 na conta da Ana?

```sql
ROLLBACK;
SELECT * FROM contas ORDER BY dono;
```

| dono | saldo |
| --- | --- |
| Ana | 200.00 |
| Bia | 150.00 |

Voltou. Nenhum dinheiro foi inventado.

## Depois do erro

No PostgreSQL, quando um comando falha dentro da transação, **todos os próximos são recusados** até você encerrar:

```sql
BEGIN;
SELECT 1 / 0;
```

```sql
SELECT 'oi';
```

```text
ERROR: current transaction is aborted, commands ignored until end of transaction block
```


Ele está dizendo: “algo quebrou, decida”. Faça `ROLLBACK`. Para desfazer só um pedaço, há os [savepoints](/conceitos/savepoints).

## Todo comando já é uma transação

Sem `BEGIN`, cada comando abre e confirma a sua, sozinho. É por isso que um `UPDATE` de mil linhas nunca para em 500.

## Curta e rápida

> [!nao] Transação com visita dentro
>
> `BEGIN`, grava o pedido, **chama a API do cartão e espera 8 segundos**, grava o resto, `COMMIT`. As linhas ficam travadas todo esse tempo, e outros clientes esperam na fila.

> [!sim] Só o banco lá dentro
>
> Chame a API **fora** da transação. Abra, grave, feche.

> [!atencao] O e-mail não volta
>
> `ROLLBACK` desfaz o que está **no banco**. E-mail enviado e cartão cobrado não voltam. Para ligar as duas coisas com segurança, existe o [outbox](/conceitos/outbox-e-inbox-no-postgresql).
