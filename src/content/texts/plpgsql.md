> [!definicao]
>
> **PL/pgSQL** é a linguagem do PostgreSQL para escrever [funções](/conceitos/funcoes-no-banco), [procedures](/conceitos/stored-procedures) e [gatilhos](/conceitos/triggers-no-postgresql) com **passos**: variáveis, decisões e repetições.

> [!analogia] Bilhete ou roteiro
>
> SQL puro é um **bilhete**: “traga os pães”. PL/pgSQL é um **roteiro**: “vá à padaria; se estiver fechada, vá ao mercado; se não houver pão, me ligue”. Para pedir pão, o bilhete basta.

```animacao
bilhete-ou-roteiro
```

## O esqueleto

```sql
CREATE FUNCTION classificar(p_cliente INTEGER) RETURNS TEXT
LANGUAGE plpgsql STABLE AS $$
DECLARE
  v_total NUMERIC;
BEGIN
  SELECT coalesce(sum(i.quantidade * i.preco_unitario), 0) INTO v_total
  FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
  WHERE p.cliente_id = p_cliente;

  IF v_total >= 200 THEN
    RETURN 'ouro';
  ELSIF v_total > 0 THEN
    RETURN 'prata';
  ELSE
    RETURN 'novo';
  END IF;
END;
$$;

SELECT nome, classificar(id) AS nivel FROM clientes ORDER BY id;
```

| nome | nivel |
| --- | --- |
| Ana | ouro |
| Bia | ouro |
| Caio | prata |
| Duda | novo |
| Edu | novo |

- **`DECLARE`** — as variáveis.
- **`INTO`** — guarda o resultado da consulta numa variável.
- **`p_` e `v_`** — prefixos para não confundir com nomes de colunas.

## Rodar um bloco sem criar nada

```sql
DO $$
DECLARE t RECORD;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS observacao TEXT', t.tablename);
  END LOOP;
END;
$$;

SELECT count(*) AS tabelas_com_a_coluna FROM information_schema.columns
WHERE table_schema = 'public' AND column_name = 'observacao';
```

| tabelas_com_a_coluna |
| --- |
| 6 |

`EXECUTE` roda um comando montado como texto. `format` com **`%I`** protege **nomes**, e com `%L`, **valores**. Nunca junte texto na mão: é [injeção de SQL](/conceitos/sql-injection) dentro do banco.

## Mensagens e erros

```sql
CREATE FUNCTION dividir(a NUMERIC, b NUMERIC) RETURNS NUMERIC
LANGUAGE plpgsql AS $$
BEGIN
  RETURN a / b;
EXCEPTION
  WHEN division_by_zero THEN
    RAISE NOTICE 'Divisão por zero, devolvendo NULL';
    RETURN NULL;
END;
$$;

SELECT dividir(10, 4) AS normal, dividir(1, 0) AS protegido;
```

| normal | protegido |
| --- | --- |
| 2.5000000000000000 | NULL |

| `RAISE` | Efeito |
| --- | --- |
| `NOTICE` | Só avisa |
| `WARNING` | Avisa e vai para o log |
| `EXCEPTION` | **Interrompe** e desfaz |

Para a aplicação reconhecer o erro, dê um código: `RAISE EXCEPTION 'Sem estoque' USING ERRCODE = 'P0001', HINT = 'Tente outro produto';`

> [!nao] Laço onde caberia um UPDATE
>
> Um `FOR` que passa por 100 mil linhas e atualiza uma a uma. Um único `UPDATE ... FROM` faz o mesmo, muitas vezes mais rápido.

> [!atencao] EXCEPTION não é grátis
>
> Todo bloco com `EXCEPTION` cria um [savepoint](/conceitos/savepoints). Dentro de um laço grande, pesa. Teste a condição antes, quando der.
