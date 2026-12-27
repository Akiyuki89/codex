> [!definicao]
>
> `EXISTS` pergunta se a subquery devolve **pelo menos uma linha**. Quando ela usa uma coluna da consulta **de fora**, é chamada de **correlacionada**: a pergunta é refeita para cada linha.

> [!analogia] Tem alguém em casa?
>
> O carteiro toca a campainha. Ele não quer saber **quantos** moram ali nem o nome de cada um. Uma voz respondeu, ele para e segue. `EXISTS` é a campainha. `COUNT` seria entrar e contar os moradores.

```animacao
campainha-do-carteiro
```

## Quem já comprou

```sql
SELECT c.nome
FROM clientes c
WHERE EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id)
ORDER BY c.nome;
```

| nome |
| --- |
| Ana |
| Bia |
| Caio |

- `c.id` vem **de fora**: para cada cliente, a pergunta muda.
- O `1` não importa. `EXISTS` só olha se **há linha**.
- A Ana tem três pedidos e aparece **uma vez**.

## Quem nunca comprou

```sql
SELECT c.nome
FROM clientes c
WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id)
ORDER BY c.nome;
```

| nome |
| --- |
| Duda |
| Edu |

## A bomba do NOT IN

Quem não é chefe de ninguém?

```sql
SELECT count(*) AS achados FROM funcionarios
WHERE id NOT IN (SELECT chefe_id FROM funcionarios);
```

| achados |
| --- |
| 0 |

```sql
SELECT f.nome
FROM funcionarios f
WHERE NOT EXISTS (SELECT 1 FROM funcionarios s WHERE s.chefe_id = f.id)
ORDER BY f.nome;
```

| nome |
| --- |
| Otto |
| Paula |
| Quim |
| Sara |

O primeiro devolveu **zero** porque a Rita tem `chefe_id` nulo, e um único [NULL](/conceitos/null-no-sql) na lista estraga o `NOT IN`. O `NOT EXISTS` não tem esse problema.

> [!sim] Regra simples
>
> Para “não tem”, use **sempre** `NOT EXISTS`.

## Correlacionada no SELECT

```sql
SELECT c.nome,
       (SELECT max(p.criado_em) FROM pedidos p WHERE p.cliente_id = c.id) AS ultima_compra
FROM clientes c
ORDER BY c.id;
```

| nome | ultima_compra |
| --- | --- |
| Ana | 2026-04-15 |
| Bia | 2026-04-10 |
| Caio | 2026-04-02 |
| Duda | NULL |
| Edu | NULL |

Funciona e é fácil de ler. O custo: a subquery pode rodar **uma vez por cliente**. Com 5, nada. Com 500 mil e sem índice em `pedidos.cliente_id`, vira um problema.

## IN ou EXISTS?

Nos bancos atuais, os dois costumam virar o **mesmo plano** por dentro. Escolha pela leitura:

- **`IN`** — lista curta e fixa: `IN ('pago', 'enviado')`.
- **`EXISTS`** — a condição usa **várias colunas** ou olha outra tabela.

> [!atencao] Não conte para saber se existe
>
> `WHERE (SELECT count(*) FROM pedidos ...) > 0` obriga a contar todos. O `EXISTS` para no primeiro.
