> [!definicao]
>
> A trilha inteira em **uma página**. Copie o molde e troque os nomes.

> [!analogia] O cartão de emergência da carteira
>
> Poucas linhas, só o essencial, sempre à mão. O resto você procura com calma nos artigos.

## O SELECT completo

```sql
SELECT c.cidade, count(*) AS pedidos                 -- 5. colunas
FROM clientes c                                      -- 1. tabelas
JOIN pedidos p ON p.cliente_id = c.id
WHERE p.status <> 'cancelado'                        -- 2. filtra linhas
GROUP BY c.cidade                                    -- 3. montinhos
HAVING count(*) >= 1                                 -- 4. filtra montinhos
ORDER BY pedidos DESC, c.cidade                      -- 6. ordem
LIMIT 10;                                            -- 7. corta
```

| cidade | pedidos |
| --- | --- |
| Recife | 3 |
| São Paulo | 2 |

## Filtros

| Quero | Escrevo |
| --- | --- |
| Um destes | `x IN (1, 2, 3)` |
| Entre, com as pontas | `x BETWEEN 1 AND 10` |
| Começa com | `t LIKE 'Ca%'` |
| Sem valor | `x IS NULL` |
| Diferente, contando nulos | `x IS DISTINCT FROM 5` |
| Existe na outra tabela | `EXISTS (SELECT 1 FROM b WHERE b.a_id = a.id)` |
| Não existe na outra | `NOT EXISTS (...)` |

## JOINs

| Tipo | Fica |
| --- | --- |
| `JOIN` | Só quem tem par |
| `LEFT JOIN` | Todos da esquerda |
| `FULL JOIN` | Todos dos dois lados |
| `CROSS JOIN` | Todas as combinações |

## Gravar

```sql
INSERT INTO produtos (nome, preco) VALUES ('Cola', 5.00), ('Fita', 7.00);

INSERT INTO clientes (nome, email) VALUES ('Ana Lima', 'ana@exemplo.com')
ON CONFLICT (email) DO UPDATE SET nome = EXCLUDED.nome;

UPDATE produtos SET preco = preco * 1.10 WHERE nome = 'Cola';

DELETE FROM produtos WHERE nome = 'Fita';
```

## Estrutura

```sql
CREATE TABLE fornecedores (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nome TEXT NOT NULL,
  cnpj VARCHAR(14) NOT NULL UNIQUE,
  prazo_em_dias INTEGER NOT NULL DEFAULT 30 CHECK (prazo_em_dias > 0)
);

ALTER TABLE produtos ADD COLUMN fornecedor_id INTEGER REFERENCES fornecedores (id);
CREATE INDEX produtos_fornecedor_idx ON produtos (fornecedor_id);

CREATE VIEW produtos_em_falta AS SELECT nome FROM produtos WHERE estoque = 0;
```

## Moldes prontos

```sql Os N maiores de cada grupo
WITH t AS (
  SELECT *, row_number() OVER (PARTITION BY setor ORDER BY salario DESC, id) AS n
  FROM funcionarios
)
SELECT setor, nome, salario FROM t WHERE n <= 1 ORDER BY setor;
```

```sql Repetidos
SELECT email, count(*) FROM clientes GROUP BY email HAVING count(*) > 1;
```

```sql Quem não tem par
SELECT c.nome
FROM clientes c
WHERE NOT EXISTS (SELECT 1 FROM pedidos p WHERE p.cliente_id = c.id);
```

```sql Acumulado
SELECT criado_em, count(*) OVER (ORDER BY criado_em ROWS UNBOUNDED PRECEDING) AS ate_aqui
FROM pedidos ORDER BY criado_em;
```

```sql Árvore
WITH RECURSIVE t AS (
  SELECT id, nome, nome AS caminho FROM funcionarios WHERE chefe_id IS NULL
  UNION ALL
  SELECT f.id, f.nome, t.caminho || ' > ' || f.nome FROM funcionarios f JOIN t ON f.chefe_id = t.id
)
SELECT caminho FROM t ORDER BY caminho;
```

## Transação e permissão

```sql
BEGIN;
UPDATE produtos SET estoque = estoque - 1 WHERE id = 1 AND estoque > 0;
COMMIT;

CREATE ROLE so_leitura;
GRANT SELECT ON produtos TO so_leitura;
REVOKE SELECT ON produtos FROM so_leitura;
```

## Antes de apertar Enter em produção

- [ ] Estou no banco certo
- [ ] O `UPDATE` ou `DELETE` tem `WHERE`
- [ ] Rodei o `SELECT` com o mesmo `WHERE`
- [ ] Abri um `BEGIN`
- [ ] Sei como voltar atrás

> [!atencao] O comando mais perigoso
>
> `DELETE FROM clientes;`, com ponto e vírgula e sem `WHERE`. São 21 caracteres. Releia sempre a linha **inteira** antes de confirmar.
