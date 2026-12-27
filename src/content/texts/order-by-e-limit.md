> [!definicao]
>
> `ORDER BY` põe as linhas **em ordem**. `LIMIT` devolve **só as primeiras**. Juntos, respondem perguntas como “quais os três mais caros?”.

> [!analogia] O pódio
>
> Primeiro os corredores são postos em fila pelo tempo (`ORDER BY`). Só depois se chamam os três da frente (`LIMIT 3`). Chamar três pessoas **antes** de fazer a fila é sortear medalha.

```animacao
podio-da-corrida
```

## Ordem crescente e decrescente

```sql
SELECT nome, preco
FROM produtos
ORDER BY preco DESC
LIMIT 3;
```

| nome | preco |
| --- | --- |
| Mochila | 150.00 |
| Agenda 2027 | 45.00 |
| Estojo | 35.00 |

- **`ASC`** — do menor para o maior, de A a Z. É o padrão, nem precisa escrever.
- **`DESC`** — do maior para o menor.

## Mais de uma coluna

A segunda coluna serve de **desempate**:

```sql
SELECT nome, setor, salario
FROM funcionarios
ORDER BY setor, salario DESC;
```

| nome | setor | salario |
| --- | --- | --- |
| Rita | Direção | 18000.00 |
| Nina | Tecnologia | 12000.00 |
| Quim | Tecnologia | 8000.00 |
| Sara | Tecnologia | 7000.00 |
| Leo | Vendas | 9000.00 |
| Otto | Vendas | 4000.00 |
| Paula | Vendas | 4000.00 |

Primeiro agrupa por setor. Dentro de cada setor, do maior salário para o menor.

## O empate traiçoeiro

Otto e Paula ganham 4000. Se você ordenar **só** por salário, qual vem antes? O banco escolhe, e pode escolher diferente amanhã. Numa lista em páginas, isso faz uma linha aparecer duas vezes e outra sumir.

> [!sim] Ordem que não muda
>
> `ORDER BY salario DESC, id`. O `id` nunca empata, então a ordem é sempre a mesma.

## Onde ficam os NULL

No PostgreSQL e no Oracle, os `NULL` vão para o **fim** na ordem crescente. No MySQL e no SQL Server, para o **começo**. Diga o que quer:

```sql
SELECT nome, cidade
FROM clientes
ORDER BY cidade NULLS FIRST, nome;
```

| nome | cidade |
| --- | --- |
| Duda | NULL |
| Edu | Curitiba |
| Ana | Recife |
| Caio | Recife |
| Bia | São Paulo |

## Pular linhas

`OFFSET 2` pula duas:

```sql
SELECT nome, preco FROM produtos ORDER BY preco DESC LIMIT 2 OFFSET 2;
```

| nome | preco |
| --- | --- |
| Estojo | 35.00 |
| Caderno | 20.00 |

> [!atencao] OFFSET grande é lento
>
> Para pular 100 mil linhas, o banco **lê** as 100 mil e joga fora. Para listas longas, veja [paginação](/conceitos/paginacao-no-sql).

## Números e letras são ordenados de jeitos diferentes

```sql
SELECT v FROM (VALUES ('9'), ('10'), ('100')) AS t (v) ORDER BY v;
```

| v |
| --- |
| 10 |
| 100 |
| 9 |

Guardados como **texto**, os números são ordenados letra por letra, e o `9` fica por último. É mais um motivo para usar o [tipo certo](/conceitos/tipos-de-dados-no-sql).
