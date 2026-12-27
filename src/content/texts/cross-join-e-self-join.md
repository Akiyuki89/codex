> [!definicao]
>
> `CROSS JOIN` combina **cada linha de uma com todas da outra**. **Self join** é uma tabela juntada **com ela mesma**, como se fossem duas.

> [!analogia] Camisas, calças e o espelho
>
> Com 3 camisas e 2 calças, dá para montar 6 roupas: isso é o `CROSS JOIN`. Já o *self join* é o **espelho**: a mesma pessoa aparece dos dois lados, e você precisa dizer quem é a de verdade e quem é a do reflexo.

```animacao
camisas-e-calcas
```

## Todas as combinações

```sql
SELECT cor, tamanho
FROM (VALUES ('preta'), ('verde')) AS cores (cor)
CROSS JOIN (VALUES ('P'), ('M'), ('G')) AS tamanhos (tamanho);
```

| cor | tamanho |
| --- | --- |
| preta | P |
| verde | P |
| preta | M |
| verde | M |
| preta | G |
| verde | G |

2 cores × 3 tamanhos = 6 linhas. Não há `ON`: não existe condição, vale tudo.

**Para que serve:** montar a grade de variações de um produto, ou um calendário de “todos os dias × todas as lojas” para depois ver em quais **não houve venda**.

> [!nao] Por acidente
>
> `FROM clientes, pedidos` sem condição é um `CROSS JOIN` disfarçado. Com 10 mil clientes e 100 mil pedidos, são **1 bilhão** de linhas, e o servidor para.

## A tabela com ela mesma

Cada funcionário guarda o número do chefe, que **também é** um funcionário. Para ver os dois nomes na mesma linha, use a tabela duas vezes, com dois apelidos:

```sql
SELECT f.nome AS funcionario, chefe.nome AS chefe
FROM funcionarios AS f
LEFT JOIN funcionarios AS chefe ON chefe.id = f.chefe_id
ORDER BY f.id;
```

| funcionario | chefe |
| --- | --- |
| Rita | NULL |
| Leo | Rita |
| Nina | Rita |
| Otto | Leo |
| Paula | Leo |
| Quim | Nina |
| Sara | Nina |

- **`f`** é a pessoa.
- **`chefe`** é a mesma tabela, no papel de chefe.
- O **`LEFT`** mantém a Rita, que não tem chefe.

## Achar pares

Quem ganha exatamente o mesmo?

```sql
SELECT a.nome, b.nome AS colega, a.salario
FROM funcionarios a
JOIN funcionarios b ON a.salario = b.salario AND a.id < b.id;
```

| nome | colega | salario |
| --- | --- | --- |
| Otto | Paula | 4000.00 |

Por que `a.id < b.id`? Sem ele, viria “Otto e Otto”, “Otto e Paula” e “Paula e Otto”. Com ele, cada par aparece **uma vez**.

> [!atencao] Um degrau por JOIN
>
> O *self join* sobe **um** nível: funcionário e chefe. Para subir até o topo sem saber quantos degraus há, use a [CTE recursiva](/conceitos/cte-recursiva).
