> [!definicao]
>
> `DISTINCT` tira as linhas **repetidas** do resultado. `AS` dá um **apelido** a uma coluna ou tabela, válido só naquela consulta.

> [!analogia] A lista de chamada das cidades
>
> Pergunte à turma: “de que cidade vocês são?”. Vem “Recife, São Paulo, Recife, Curitiba”. Para montar o mapa da excursão, você anota cada cidade **uma vez**. Isso é o `DISTINCT`.

```animacao
cidades-sem-repetir
```

## Tirar repetidos

```sql
SELECT DISTINCT cidade FROM clientes ORDER BY cidade;
```

| cidade |
| --- |
| Curitiba |
| Recife |
| São Paulo |
| NULL |

Recife aparecia duas vezes e agora aparece uma. O `NULL` conta como um valor e também aparece uma vez só.

## Ele olha a linha toda

```sql
SELECT DISTINCT cidade, nome FROM clientes WHERE cidade = 'Recife' ORDER BY nome;
```

| cidade | nome |
| --- | --- |
| Recife | Ana |
| Recife | Caio |

Recife repetiu! “Recife, Ana” é diferente de “Recife, Caio”. O `DISTINCT` compara **todas** as colunas pedidas.

## Contar valores diferentes

```sql
SELECT count(cidade) AS informadas, count(DISTINCT cidade) AS diferentes FROM clientes;
```

| informadas | diferentes |
| --- | --- |
| 4 | 3 |

## Apelidos

Para colunas, deixam o resultado legível. Para tabelas, encurtam a escrita:

```sql
SELECT p.nome AS produto, c.nome AS categoria
FROM produtos AS p
JOIN categorias AS c ON c.id = p.categoria_id
WHERE p.estoque = 0;
```

| produto | categoria |
| --- | --- |
| Caneta azul | Canetas |

As duas tabelas têm uma coluna `nome`. O `p.` e o `c.` dizem de qual delas se fala.

Apelido com espaço ou acento precisa de aspas **duplas**: `AS "Preço final"`.

> [!atencao] Quando o DISTINCT é um curativo
>
> A consulta trouxe linhas repetidas e você pôs um `DISTINCT` para sumir com elas? Pare e olhe o [JOIN](/conceitos/join-com-varias-tabelas). Quase sempre ele está multiplicando linhas, e as **somas** daquela consulta estão erradas também.
