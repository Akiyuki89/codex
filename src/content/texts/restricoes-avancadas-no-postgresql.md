> [!definicao]
>
> As restrições comuns olham **uma linha**. As avançadas comparam a linha nova **com as outras** e recusam conflitos, como duas reservas da mesma sala no mesmo horário.

> [!analogia] A agenda do salão de festas
>
> Não basta a data ser válida: ninguém pode ter reservado **aquele** horário. Se dois casais ligam no mesmo minuto, para atendentes diferentes, só uma agenda **única**, com uma caneta, resolve. Essa agenda é o banco.

```animacao
agenda-do-salao
```

## Reservas que não se cruzam

Do PostgreSQL 18 em diante, a própria chave entende períodos:

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE reservas (
  sala TEXT NOT NULL,
  periodo TSTZRANGE NOT NULL,
  quem TEXT NOT NULL,
  CONSTRAINT sala_ocupada PRIMARY KEY (sala, periodo WITHOUT OVERLAPS)
);

INSERT INTO reservas VALUES ('Azul', '[2026-07-01 14:00-03, 2026-07-01 16:00-03)', 'Ana');
```

Colada, sem cruzar, pode. O `)` no fim quer dizer “até as 16h, **sem** incluir”:

```sql
INSERT INTO reservas VALUES ('Azul', '[2026-07-01 16:00-03, 2026-07-01 17:00-03)', 'Bia')
RETURNING sala, quem;
```

| sala | quem |
| --- | --- |
| Azul | Bia |

Cruzou, não entra:

```sql
INSERT INTO reservas VALUES ('Azul', '[2026-07-01 15:00-03, 2026-07-01 17:00-03)', 'Caio');
```

```text
ERROR: conflicting key value violates exclusion constraint "sala_ocupada"
DETAIL: Key (sala, periodo)=(Azul, ["2026-07-01 15:00:00-03","2026-07-01 17:00:00-03")) conflicts with existing key (sala, periodo)=(Azul, ["2026-07-01 14:00:00-03","2026-07-01 16:00:00-03")).
```

> [!nao] Conferir no código antes
>
> “Existe reserva? Não. Então grava.” Entre a pergunta e a gravação, outra pessoa grava. A regra no banco não tem esse buraco.

## A versão geral: EXCLUDE

Funciona em versões anteriores e aceita condição. Reserva cancelada não ocupa a sala:

```sql
CREATE TABLE agenda (
  sala TEXT, periodo TSTZRANGE, cancelada BOOLEAN NOT NULL DEFAULT false,
  EXCLUDE USING gist (sala WITH =, periodo WITH &&) WHERE (NOT cancelada)
);
```

Leia: “não pode haver duas linhas com sala **igual** e período que **se cruza**, entre as não canceladas”.

## Vazio também conta como repetido

Para o `UNIQUE`, dois `NULL` são diferentes, e passam os dois. Se você quer **um só** vazio:

```sql
CREATE TABLE configuracoes (chave TEXT, loja_id INTEGER, valor TEXT, UNIQUE NULLS NOT DISTINCT (chave, loja_id));
INSERT INTO configuracoes VALUES ('tema', NULL, 'escuro');
```

```sql
INSERT INTO configuracoes VALUES ('tema', NULL, 'claro');
```

```text
ERROR: duplicate key value violates unique constraint "configuracoes_chave_loja_id_key"
DETAIL: Key (chave, loja_id)=(tema, null) already exists.
```

## Conferir só no fim

Trocar as posições 1 e 2 de uma lista quebra o `UNIQUE` **no meio** da troca. Com `DEFERRABLE`, ele espera o `COMMIT`:

```sql
CREATE TABLE faixas (musica TEXT, posicao INTEGER UNIQUE DEFERRABLE INITIALLY DEFERRED);
INSERT INTO faixas VALUES ('Abertura', 1), ('Refrão', 2);

BEGIN;
UPDATE faixas SET posicao = 2 WHERE musica = 'Abertura';
UPDATE faixas SET posicao = 1 WHERE musica = 'Refrão';
COMMIT;

SELECT * FROM faixas ORDER BY posicao;
```

| musica | posicao |
| --- | --- |
| Refrão | 1 |
| Abertura | 2 |

## Um tipo com regra dentro

```sql
CREATE DOMAIN email AS TEXT CHECK (VALUE ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');
SELECT 'ana@exemplo.com'::email AS certo;
```

| certo |
| --- |
| ana@exemplo.com |

Use `email` como tipo em dez tabelas, e a regra é uma só.

> [!atencao] O erro tem código
>
> A aplicação deve tratar o conflito: `23505` é valor repetido, `23P01` é período cruzado. Mostre “este horário acabou de ser reservado”, e não “erro 500”.
