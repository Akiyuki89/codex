> [!definicao]
>
> Uma **stored procedure** é uma **rotina** guardada no banco: vários comandos em sequência, chamados pelo nome com `CALL`.

> [!analogia] O programa da máquina de lavar
>
> Você aperta “roupa delicada”, e ela enche, bate, enxágua e centrifuga. Não precisa ficar ao lado mandando cada passo. A **função** é diferente: é o termostato, que só **responde** uma temperatura.

```animacao
maquina-de-lavar
```

## Fechar um pedido

Baixar o estoque e mudar o status, tudo junto:

```sql
CREATE PROCEDURE pagar_pedido(numero INTEGER)
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE pedidos SET status = 'pago' WHERE id = numero AND status = 'aberto';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'O pedido % não existe ou não está aberto', numero;
  END IF;

  UPDATE produtos p SET estoque = p.estoque - i.quantidade
  FROM itens_pedido i
  WHERE i.pedido_id = numero AND i.produto_id = p.id;
END;
$$;

CALL pagar_pedido(6);

SELECT p.status, pr.nome, pr.estoque
FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id JOIN produtos pr ON pr.id = i.produto_id
WHERE p.id = 6;
```

| status | nome | estoque |
| --- | --- | --- |
| pago | Agenda 2027 | 3 |

De novo, com o pedido já pago:

```sql
CALL pagar_pedido(6);
```

```text
ERROR: O pedido 6 não existe ou não está aberto
```

O erro desfaz tudo o que a rotina tinha feito até ali. Os `$$` só marcam o começo e o fim do texto da rotina.

## Função ou procedure?

| | Função | Procedure |
| --- | --- | --- |
| Usa-se | Dentro do `SELECT` | Com `CALL` |
| Devolve | Um valor ou tabela | Nada, ou parâmetros `OUT` |
| Pode dar `COMMIT` no meio | Não | **Sim** |
| Serve para | Calcular | Executar uma tarefa |

## Trabalho grande em pedaços

Apagar 10 milhões de linhas antigas de uma vez segura travas e enche o disco. Em lotes, com `COMMIT` entre eles, o resto do sistema respira:

```sql
CREATE TABLE registros AS SELECT n AS id FROM generate_series(1, 2500) AS n;

CREATE PROCEDURE limpar_registros(tamanho INTEGER)
LANGUAGE plpgsql
AS $$
DECLARE apagados INTEGER;
BEGIN
  LOOP
    DELETE FROM registros WHERE id IN (SELECT id FROM registros LIMIT tamanho);
    GET DIAGNOSTICS apagados = ROW_COUNT;
    COMMIT;
    EXIT WHEN apagados = 0;
  END LOOP;
END;
$$;
```

```sql
CALL limpar_registros(1000);
```

```sql
SELECT count(*) AS sobraram FROM registros;
```

| sobraram |
| --- |
| 0 |

> [!atencao] Cada banco, uma língua
>
> O corpo da rotina é onde os bancos mais diferem: PL/pgSQL no PostgreSQL, T-SQL no SQL Server, PL/SQL no Oracle. Mudar de banco significa **reescrever** todas.
