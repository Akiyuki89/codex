> [!definicao]
>
> `HAVING` filtra **grupos** pelo resultado da conta: “só os clientes com **mais de um** pedido”.

> [!analogia] A peneira antes e a peneira depois
>
> Antes de fazer o bolo, você separa os ovos podres: isso é o `WHERE`, em cada **ovo**. Depois de assados, você descarta os bolos que não cresceram: isso é o `HAVING`, em cada **bolo**. Não dá para saber se o bolo cresceu olhando o ovo.

```animacao
ovos-e-bolos
```

## O erro que leva até ele

```sql
SELECT cliente_id, count(*) FROM pedidos WHERE count(*) > 1 GROUP BY cliente_id;
```

```text
ERROR: aggregate functions are not allowed in WHERE
```

O `WHERE` roda **antes** dos montinhos. Ainda não há o que contar.

```sql
SELECT cliente_id, count(*) AS pedidos
FROM pedidos
GROUP BY cliente_id
HAVING count(*) > 1
ORDER BY pedidos DESC;
```

| cliente_id | pedidos |
| --- | --- |
| 1 | 3 |
| 2 | 2 |

## Os dois juntos

Clientes que gastaram mais de 100, **sem contar** os pedidos cancelados:

```sql
SELECT p.cliente_id, sum(i.quantidade * i.preco_unitario) AS total
FROM pedidos p
JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
GROUP BY p.cliente_id
HAVING sum(i.quantidade * i.preco_unitario) > 100
ORDER BY total DESC;
```

| cliente_id | total |
| --- | --- |
| 2 | 250.00 |
| 1 | 200.00 |

- “Não ser cancelado” é de cada **pedido**: `WHERE`.
- “Total acima de 100” é do **grupo**: `HAVING`.

> [!sim] Jogue fora cedo
>
> `WHERE setor = 'Vendas'` descarta antes de agrupar. O banco trabalha com menos linhas.

> [!nao] Jogar fora tarde
>
> `HAVING setor = 'Vendas'` funciona, mas agrupa **todos** os setores para depois descartar quase tudo.

## Caçar duplicados

O uso que você vai lembrar para sempre:

```sql
SELECT salario, count(*) AS vezes, string_agg(nome, ', ' ORDER BY nome) AS quem
FROM funcionarios
GROUP BY salario
HAVING count(*) > 1;
```

| salario | vezes | quem |
| --- | --- | --- |
| 4000.00 | 2 | Otto, Paula |

Troque `salario` por `email` ou `cpf` e você tem o detector de cadastro repetido.

> [!atencao] O apelido não vale aqui
>
> No PostgreSQL, `HAVING pedidos > 1` dá erro: o `HAVING` vem antes do `SELECT`, e o apelido ainda não existe. O MySQL aceita, mas não é o padrão.
