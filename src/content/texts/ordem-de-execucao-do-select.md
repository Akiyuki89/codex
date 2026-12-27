> [!definicao]
>
> A ordem em que você **escreve** uma consulta não é a ordem em que ela é **entendida**. O banco começa pelo `FROM` e só monta as colunas do `SELECT` perto do fim.

> [!analogia] O bilhete da feira
>
> O bilhete diz: “**traga** suco de laranja, **da** barraca do Zé, só das **maduras**”. Quem vai à feira faz o contrário: vai à barraca, separa as maduras e só então espreme o suco. O pedido vem primeiro no papel e por último na vida real.

```animacao
linha-de-montagem-do-select
```

## A ordem

| Passo | Cláusula | O que acontece |
| --- | --- | --- |
| 1 | `FROM` e `JOIN` | Junta as tabelas |
| 2 | `WHERE` | Descarta **linhas** |
| 3 | `GROUP BY` | Faz montinhos |
| 4 | `HAVING` | Descarta **montinhos** |
| 5 | `SELECT` | Calcula as colunas e cria os apelidos |
| 6 | `DISTINCT` | Tira repetidos |
| 7 | `ORDER BY` | Põe em ordem |
| 8 | `LIMIT` | Corta |

É a ordem **lógica**. Por dentro, o banco pode fazer atalhos, desde que o resultado seja o mesmo.

## O erro que ela explica

```sql
SELECT nome, preco * estoque AS valor
FROM produtos
WHERE valor > 200;
```

```text
ERROR: column "valor" does not exist
```

O `WHERE` é o passo 2. O apelido `valor` só nasce no passo 5. No `ORDER BY`, que é o passo 7, ele já existe:

```sql
SELECT nome, preco * estoque AS valor
FROM produtos
WHERE preco * estoque > 200
ORDER BY valor DESC;
```

| nome | valor |
| --- | --- |
| Mochila | 450.00 |
| Estojo | 245.00 |
| Caderno | 240.00 |
| Agenda 2027 | 225.00 |

Não quer repetir a conta? Monte em duas etapas com uma [CTE](/conceitos/cte).

## Tudo junto

```sql
SELECT setor, count(*) AS pessoas, avg(salario)::int AS media
FROM funcionarios
WHERE salario < 15000
GROUP BY setor
HAVING count(*) > 1
ORDER BY media DESC
LIMIT 1;
```

| setor | pessoas | media |
| --- | --- | --- |
| Tecnologia | 3 | 9000 |

1. Pega os 7 funcionários.
2. Descarta a Rita, que ganha 18 mil.
3. Faz dois montinhos: Vendas e Tecnologia.
4. Mantém os que têm mais de uma pessoa.
5. Calcula contagem e média.
6. Ordena pela média e fica com o primeiro.
