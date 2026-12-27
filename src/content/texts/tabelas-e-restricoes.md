> [!definicao]
>
> Uma **tabela** guarda linhas do mesmo assunto. As **restrições** são as regras que toda linha precisa cumprir. No PostgreSQL, elas valem para **qualquer** programa, inclusive para quem entra pelo terminal.

> [!analogia] A receita com regras de segurança
>
> A ficha da cozinha diz os ingredientes e também “forno **nunca** acima de 250°”. O cozinheiro novo não precisa conhecer a história do incêndio de 2019: a regra está na ficha.

```animacao
ficha-com-regras
```

## Uma tabela caprichada

```sql
CREATE TABLE entregas (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pedido_id INTEGER NOT NULL REFERENCES pedidos (id) ON DELETE RESTRICT,
  situacao TEXT NOT NULL DEFAULT 'separando',
  peso_kg NUMERIC(6, 2) NOT NULL,
  prevista_para DATE NOT NULL,
  entregue_em TIMESTAMPTZ,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT entregas_situacao_valida CHECK (situacao IN ('separando', 'a caminho', 'entregue')),
  CONSTRAINT entregas_peso_positivo CHECK (peso_kg > 0),
  CONSTRAINT entregas_data_coerente CHECK ((situacao = 'entregue') = (entregue_em IS NOT NULL))
);

CREATE INDEX entregas_pedido_idx ON entregas (pedido_id);
```

- **`GENERATED ALWAYS AS IDENTITY`** — o número automático do padrão SQL. Substitui o antigo `SERIAL`, que deixava passar id escrito à mão.
- **`CONSTRAINT nome`** — o nome aparece no erro.
- **A última regra** — só há data de entrega se foi entregue, e vice-versa.

```sql
INSERT INTO entregas (pedido_id, situacao, peso_kg, prevista_para) VALUES (1, 'entregue', 2.5, '2026-07-01');
```

```text
ERROR: new row for relation "entregas" violates check constraint "entregas_data_coerente"
DETAIL: Failing row contains (1, 1, entregue, 2.50, 2026-07-01, null, 2026-12-27 04:59:56.740237-03).
```

Pelo nome, você sabe na hora o que faltou.

## Quando o pai some

| Regra | Ao apagar o pedido |
| --- | --- |
| `RESTRICT` | Não deixa, se houver entrega |
| `NO ACTION` | Igual, mas confere só no fim. É o padrão |
| `CASCADE` | Apaga as entregas junto |
| `SET NULL` | A entrega fica, sem pedido |

`CASCADE` combina com partes que não existem sozinhas, como itens de um pedido. Para o resto, prefira `RESTRICT`.

## O índice que falta

O PostgreSQL cria índice para a chave **primária**, mas **não** para a estrangeira. Sem ele, apagar um pedido faz o banco ler a tabela de entregas **inteira**, para conferir. Por isso o `CREATE INDEX` acima.

## Pôr regra em tabela que já tem dados

Numa tabela enorme, conferir tudo trava a gravação. Faça em dois passos:

```sql
ALTER TABLE produtos ADD CONSTRAINT produtos_preco_max CHECK (preco < 100000) NOT VALID;
ALTER TABLE produtos VALIDATE CONSTRAINT produtos_preco_max;
```

O primeiro vale já para as linhas **novas**, e é instantâneo. O segundo confere as antigas sem impedir ninguém de gravar.

> [!atencao] Ver o que existe
>
> No `psql`, `\d entregas` mostra colunas, regras, índices e quem aponta para ela. É a primeira coisa a fazer numa tabela desconhecida.
