> [!definicao]
>
> Um índice só vale a pena se **acelera uma consulta que existe** mais do que **pesa nas gravações**. E, mesmo existindo, ele pode ser ignorado se a consulta estiver escrita de um jeito que não combina.

> [!analogia] A lista de compras de três itens
>
> Ninguém faz índice alfabético para uma lista com pão, leite e ovos: ler tudo é mais rápido. E de nada adianta um índice por **título** se você pergunta “o livro de capa azul”.

```animacao
lista-de-tres-itens
```

## O banco decide

```sql
EXPLAIN (COSTS OFF) SELECT * FROM produtos WHERE id = 1;
```

```text
Seq Scan on produtos
  Filter: (id = 1)
```

Existe índice na chave primária e o banco **não usou**. A tabela tem 6 linhas: cabe numa página só. Ler a página inteira custa menos do que abrir o índice e depois a página. Ele está certo.

## Quando não criar

- **Tabela pequena.** Algumas centenas de linhas.
- **Coluna com poucos valores.** `ativo` é verdadeiro em 95% das linhas: o índice mandaria visitar a tabela quase toda.
- **Coluna que ninguém filtra.** “Vai que um dia precisa” não é motivo.
- **Tabela que só recebe gravação**, como um registro de eventos. Cada índice deixa a entrada mais lenta.

## Quando ele existe e é ignorado

| Escrita | Por quê | Conserto |
| --- | --- | --- |
| `WHERE lower(email) = 'a@x.com'` | O índice guarda `email`, não `lower(email)` | [Índice de expressão](/conceitos/indices-parciais-e-de-expressao) |
| `WHERE extract(year FROM dia) = 2026` | Função na coluna | Use um intervalo de datas |
| `WHERE nome LIKE '%ana'` | Curinga no começo | Índice de trigramas |
| `WHERE preco * 1.1 > 100` | Conta na coluna | `WHERE preco > 100 / 1.1` |
| `WHERE codigo = 42`, e `codigo` é texto | Tipos diferentes | Compare com `'42'` |

A regra por trás de todas: **deixe a coluna sozinha** de um lado da comparação.

## Ver na prática

```sql
CREATE TABLE eventos AS
SELECT n AS id, DATE '2020-01-01' + n % 2500 AS dia FROM generate_series(1, 100000) AS n;
CREATE INDEX eventos_dia_idx ON eventos (dia);
ANALYZE eventos;
```

```sql Função na coluna
EXPLAIN (COSTS OFF) SELECT * FROM eventos WHERE extract(year FROM dia) = 2026;
```

```text
Seq Scan on eventos
  Filter: (EXTRACT(year FROM dia) = '2026'::numeric)
```

```sql Coluna sozinha
EXPLAIN (COSTS OFF) SELECT * FROM eventos WHERE dia >= '2026-10-01' AND dia < '2026-11-01';
```

```text
Bitmap Heap Scan on eventos
  Recheck Cond: ((dia >= '2026-10-01'::date) AND (dia < '2026-11-01'::date))
  ->  Bitmap Index Scan on eventos_dia_idx
        Index Cond: ((dia >= '2026-10-01'::date) AND (dia < '2026-11-01'::date))
```

## Faxina

Todo banco conta quantas vezes cada índice foi usado. No PostgreSQL:

```sql
SELECT relname AS tabela, indexrelname AS indice, idx_scan AS usos
FROM pg_stat_user_indexes
WHERE idx_scan = 0
ORDER BY tabela, indice
LIMIT 3;
```

> [!atencao] Antes de apagar
>
> Olhe um período longo: o relatório anual usa o índice uma vez por ano. Confira também as **réplicas**, que têm a própria contagem. E nunca apague os que sustentam chave primária ou `UNIQUE`.
