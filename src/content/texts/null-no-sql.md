> [!definicao]
>
> `NULL` significa **“não sei”** ou **“não tem”**. Não é zero, não é espaço em branco, não é a palavra “nulo”. É a **falta** de um valor.

> [!analogia] O envelope fechado
>
> Alguém põe dois envelopes fechados na mesa e pergunta: “o que há neles é igual?”. Você não pode dizer sim. Também não pode dizer não. A única resposta honesta é **“não sei”**. Comparar com `NULL` é sempre assim.

```animacao
envelope-fechado
```

## Por que `= NULL` não funciona

A Bia e a Duda não informaram telefone. Tente achá-las assim:

```sql
SELECT count(*) AS achados FROM clientes WHERE telefone = NULL;
```

| achados |
| --- |
| 0 |

Zero! A pergunta foi “o telefone é igual a **não sei**?”, e a resposta é “não sei”. O `WHERE` só deixa passar quem responde **sim**.

O jeito certo é perguntar se **falta** valor:

```sql
SELECT nome FROM clientes WHERE telefone IS NULL;
```

| nome |
| --- |
| Bia |
| Duda |

## Verdade, mentira e “não sei”

O SQL tem três respostas, não duas:

| Conta | Resultado | Por quê |
| --- | --- | --- |
| `5 = 5` | verdadeiro | |
| `5 = NULL` | não sei | Pode ser 5, pode não ser |
| `NULL = NULL` | não sei | Dois envelopes fechados |
| `10 + NULL` | `NULL` | Dez mais não sei quanto |
| `TRUE OR NULL` | verdadeiro | Um lado já basta |
| `FALSE AND NULL` | falso | Um lado já derruba |

## Três sustos comuns

### Quem some do “diferente de”

```sql
SELECT nome, cidade FROM clientes WHERE cidade <> 'Recife';
```

| nome | cidade |
| --- | --- |
| Bia | São Paulo |
| Edu | Curitiba |

Cadê a Duda? A cidade dela é desconhecida, então o banco **não sabe** se é diferente de Recife. Para incluí-la, use `IS DISTINCT FROM`, que trata o `NULL` como um valor comum:

```sql
SELECT nome, cidade FROM clientes WHERE cidade IS DISTINCT FROM 'Recife';
```

| nome | cidade |
| --- | --- |
| Bia | São Paulo |
| Duda | NULL |
| Edu | Curitiba |

### O `NOT IN` que zera tudo

```sql
SELECT nome FROM funcionarios
WHERE id NOT IN (SELECT chefe_id FROM funcionarios);
```

Queríamos quem não é chefe de ninguém. Não vem **nenhuma** linha, porque a lista tem um `NULL`: a Rita não tem chefe. “Meu número não está nesta lista em que há um número que não sei qual é?” Não sei. A saída é o [NOT EXISTS](/conceitos/exists-e-subqueries-correlacionadas).

### A média que ignora

`AVG`, `SUM` e `COUNT(coluna)` **pulam** os `NULL`. Só `COUNT(*)` conta a linha inteira:

```sql
SELECT count(*) AS clientes, count(telefone) AS com_telefone FROM clientes;
```

| clientes | com_telefone |
| --- | --- |
| 5 | 3 |

## Trocar o vazio por algo

`COALESCE` devolve o primeiro valor que não é nulo:

```sql
SELECT nome, coalesce(cidade, 'não informada') AS cidade FROM clientes ORDER BY id;
```

| nome | cidade |
| --- | --- |
| Ana | Recife |
| Bia | São Paulo |
| Caio | Recife |
| Duda | não informada |
| Edu | Curitiba |

> [!atencao] Texto vazio não é NULL
>
> `''` é um texto com zero letras: alguém respondeu, e a resposta foi nada. `NULL` é a pergunta sem resposta. Escolha **um** dos dois para a sua tabela, ou toda consulta terá de procurar os dois. O Oracle é a exceção: lá, `''` vira `NULL`.
