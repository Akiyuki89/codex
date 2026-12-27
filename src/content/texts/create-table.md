> [!definicao]
>
> `CREATE TABLE` **cria uma tabela**: dá o nome, lista as colunas, diz o tipo de cada uma e as regras que o banco vai cobrar.

> [!analogia] Desenhar o formulário
>
> Antes de alguém preencher uma ficha, alguém a **desenhou**: quais campos, quais são obrigatórios, onde só cabe número. Um formulário bem feito não deixa a pessoa errar.

```animacao
desenho-do-formulario
```

## Um exemplo completo

```sql
CREATE TABLE cupons (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo VARCHAR(20) NOT NULL UNIQUE,
  desconto NUMERIC(5, 2) NOT NULL CHECK (desconto > 0 AND desconto <= 100),
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  valido_ate DATE
);

INSERT INTO cupons (codigo, desconto) VALUES ('VOLTA10', 10);

SELECT * FROM cupons;
```

| id | codigo | desconto | ativo | valido_ate |
| --- | --- | --- | --- | --- |
| 1 | VOLTA10 | 10.00 | true | NULL |

Só demos o código e o desconto. O resto o banco preencheu sozinho.

## Parte por parte

- **`GENERATED ALWAYS AS IDENTITY`** — o banco numera sozinho: 1, 2, 3. No MySQL, é `AUTO_INCREMENT`.
- **`PRIMARY KEY`** — é o número de identidade da linha. Não repete e não falta.
- **`NOT NULL`** — obrigatório.
- **`UNIQUE`** — não pode haver dois iguais.
- **`CHECK`** — a condição que o valor precisa cumprir.
- **`DEFAULT`** — o que entra se ninguém informar.
- **`valido_ate DATE`** — sem regra: pode ficar vazio. É um cupom sem prazo.

Cada regra tem o seu artigo em [Restrições de Dados](/conceitos/chave-primaria).

## Já existe?

```sql
CREATE TABLE produtos (id INTEGER);
```

```text
ERROR: relation "produtos" already exists
```

`CREATE TABLE IF NOT EXISTS` evita o erro. Cuidado: se a tabela existe com **outras** colunas, o comando também fica quieto, e você acha que criou a nova.

## A partir de uma consulta

```sql
CREATE TABLE pedidos_de_marco AS
SELECT * FROM pedidos WHERE criado_em >= '2026-03-01' AND criado_em < '2026-04-01';

SELECT count(*) AS copiados FROM pedidos_de_marco;
```

| copiados |
| --- |
| 3 |

Bom para uma análise rápida. A cópia leva os **dados** e os tipos, mas **não** leva chaves, índices nem regras.

> [!sim] Comece rígido
>
> Afrouxar uma regra depois é fácil. Apertar é difícil: aí já existem linhas erradas para arrumar. Na dúvida, `NOT NULL`.
