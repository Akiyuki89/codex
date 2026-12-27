> [!definicao]
>
> **Auditoria** é guardar o histórico: **quem** mudou, **quando** e **como era antes**. **Exclusão lógica** (*soft delete*) é **marcar** a linha como apagada em vez de removê-la.

> [!analogia] A lixeira e o livro de ponto
>
> A **lixeira** do computador é a exclusão lógica: o arquivo sumiu da pasta, mas dá para voltar. O **livro de ponto** da portaria é a auditoria: quem entrou, a que horas. Rasgar uma folha do livro é proibido.

```animacao
lixeira-e-livro
```

## Exclusão lógica

```sql
ALTER TABLE produtos ADD COLUMN excluido_em TIMESTAMPTZ;

UPDATE produtos SET excluido_em = now() WHERE id = 3;

SELECT nome FROM produtos WHERE excluido_em IS NULL ORDER BY id;
```

| nome |
| --- |
| Caderno |
| Mochila |
| Estojo |
| Lápis |
| Agenda 2027 |

A Caneta azul saiu da lista e continua no banco. Para trazer de volta, `SET excluido_em = NULL`.

Uma **data** é melhor que um `sim/não`: ela também diz **quando**.

### O preço

- **Toda** consulta precisa do `WHERE excluido_em IS NULL`. Esqueceu uma, e o produto apagado volta a aparecer. Uma [view](/conceitos/views) com o filtro ajuda.
- O `UNIQUE` atrapalha: a pessoa apagou a conta e não consegue se cadastrar de novo com o mesmo e-mail. Resolve-se com um índice único **parcial**:

```sql
ALTER TABLE clientes DROP CONSTRAINT clientes_email_key;
ALTER TABLE clientes ADD COLUMN excluido_em TIMESTAMPTZ;
CREATE UNIQUE INDEX clientes_email_ativo ON clientes (email) WHERE excluido_em IS NULL;

UPDATE clientes SET excluido_em = now() WHERE id = 1;
INSERT INTO clientes (nome, email) VALUES ('Ana', 'ana@exemplo.com') RETURNING nome, email;
```

| nome | email |
| --- | --- |
| Ana | ana@exemplo.com |

## Auditoria

Uma tabela que só **cresce**: ninguém muda, ninguém apaga.

```sql
CREATE TABLE historico_de_precos (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  produto_id INTEGER NOT NULL,
  preco_antes NUMERIC(10, 2),
  preco_depois NUMERIC(10, 2),
  quem TEXT NOT NULL DEFAULT current_user,
  quando TIMESTAMPTZ NOT NULL DEFAULT now()
);

WITH mudanca AS (
  UPDATE produtos SET preco = 24.00 WHERE id = 1
  RETURNING id, old.preco AS antes, new.preco AS depois
)
INSERT INTO historico_de_precos (produto_id, preco_antes, preco_depois)
SELECT id, antes, depois FROM mudanca;

SELECT produto_id, preco_antes, preco_depois, quem FROM historico_de_precos;
```

| produto_id | preco_antes | preco_depois | quem |
| --- | --- | --- | --- |
| 1 | 20.00 | 24.00 | postgres |

As duas gravações estão no mesmo comando: não existe mudança sem registro. (O `old` e o `new` no `RETURNING` existem do PostgreSQL 18 em diante.) Para não depender da memória de quem programa, o [gatilho](/conceitos/triggers) faz isso sozinho.

## Qual escolher?

| Situação | Caminho |
| --- | --- |
| “Apaguei sem querer, quero de volta” | Exclusão lógica |
| “Quem mudou este preço?” | Auditoria |
| Documento fiscal | Nunca apagar: cancelar com um novo registro |
| Pedido de exclusão de dados pessoais | **Apagar de verdade**, ou tornar anônimo |

> [!atencao] LGPD
>
> Marcar `excluido_em` **não** atende a quem pede a eliminação dos dados pessoais: eles continuam lá. Combine com o jurídico o que precisa ficar, como a nota fiscal, e apague ou anonimize o resto.
