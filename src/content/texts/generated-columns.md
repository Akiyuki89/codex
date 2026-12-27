> [!definicao]
>
> Uma **coluna gerada** é preenchida pelo banco com uma **conta** sobre outras colunas da mesma linha. Você nunca escreve nela.

> [!analogia] A balança com etiqueta
>
> No açougue, você põe a carne e escolhe o preço por quilo. O **total** aparece sozinho na etiqueta. O balconista não consegue digitar um total errado, porque a balança não tem esse botão.

```animacao
balanca-com-etiqueta
```

## Criar

```sql
CREATE TABLE cortes (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  peso_kg NUMERIC(6, 3) NOT NULL,
  preco_kg NUMERIC(8, 2) NOT NULL,
  total NUMERIC GENERATED ALWAYS AS (round(peso_kg * preco_kg, 2)) VIRTUAL
);

INSERT INTO cortes (peso_kg, preco_kg) VALUES (1.250, 39.90), (0.600, 52.00);
UPDATE cortes SET peso_kg = 2 WHERE id = 1;

SELECT * FROM cortes ORDER BY id;
```

| id | peso_kg | preco_kg | total |
| --- | --- | --- | --- |
| 1 | 2.000 | 39.90 | 79.80 |
| 2 | 0.600 | 52.00 | 31.20 |

Mudou o peso, o total acompanhou. E ninguém escreve nela:

```sql
UPDATE cortes SET total = 1 WHERE id = 1;
```

```text
ERROR: column "total" can only be updated to DEFAULT
DETAIL: Column "total" is a generated column.
```

## Virtual ou guardada

| | `VIRTUAL` | `STORED` |
| --- | --- | --- |
| Calcula | A cada leitura | A cada gravação |
| Ocupa disco | Não | Sim |
| Criar numa tabela enorme | Instantâneo | **Reescreve** a tabela |
| Aceita índice | Não | Sim |
| Existe desde | PostgreSQL 18, e é o padrão | PostgreSQL 12 |

Vai filtrar por ela? `STORED` com índice, ou um [índice de expressão](/conceitos/indices-parciais-e-de-expressao) sem coluna nenhuma.

## O que ela não faz

- Olhar **outra linha** ou outra tabela. Para isso, [gatilho](/conceitos/triggers-no-postgresql) ou view.
- Usar funções que mudam com o tempo, como `now()`:

```sql
CREATE TABLE pessoas (nascimento DATE, idade INTEGER GENERATED ALWAYS AS (extract(year FROM age(now(), nascimento))) STORED);
```

```text
ERROR: generation expression is not immutable
```

Faz sentido: a idade muda sozinha, e a linha não seria regravada. Calcule na consulta.

> [!atencao] Bom para busca
>
> Uma coluna `STORED` com o texto já preparado é o jeito clássico de deixar a [busca textual](/conceitos/busca-textual-e-pg-trgm) rápida e sempre em dia.
