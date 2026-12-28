> [!definicao]
>
> **Row Level Security** (RLS) é um filtro **automático e obrigatório**: o banco acrescenta uma condição a **toda** consulta, conforme quem está perguntando.

> [!analogia] O extrato no caixa eletrônico
>
> Você não digita “mostre só a **minha** conta”. O caixa sabe quem é você pelo cartão, e a conta dos outros **não existe** na sua tela. Não há botão que o programador possa esquecer.

```animacao
caixa-eletronico
```

## Ligar e criar a regra

```sql
CREATE TABLE anotacoes (id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY, dono TEXT NOT NULL, texto TEXT NOT NULL);
INSERT INTO anotacoes (dono, texto) VALUES ('ana', 'Comprar pão'), ('bia', 'Ligar para a mãe'), ('ana', 'Estudar SQL');

ALTER TABLE anotacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE anotacoes FORCE ROW LEVEL SECURITY;

CREATE POLICY so_as_minhas ON anotacoes
USING (dono = current_setting('app.usuario', true))
WITH CHECK (dono = current_setting('app.usuario', true));

CREATE ROLE app_notas;
GRANT SELECT, INSERT, UPDATE, DELETE ON anotacoes TO app_notas;
```

- **`USING`** — quais linhas existentes ele **enxerga**.
- **`WITH CHECK`** — quais linhas ele pode **gravar**.

## Usar

A aplicação diz quem é a pessoa no começo da transação:

```sql
BEGIN;
SET LOCAL ROLE app_notas;
SELECT set_config('app.usuario', 'ana', true) AS usuario;
```

```sql
SELECT id, texto FROM anotacoes ORDER BY id;
```

| id | texto |
| --- | --- |
| 1 | Comprar pão |
| 3 | Estudar SQL |

Nenhum `WHERE`, e só vieram as da Ana. Gravar em nome de outra pessoa:

```sql
INSERT INTO anotacoes (dono, texto) VALUES ('bia', 'Mensagem falsa');
```

```text
ERROR: new row violates row-level security policy for table "anotacoes"
```


E se ninguém informou o usuário? `current_setting(..., true)` devolve vazio, a comparação não é verdadeira, e vêm **zero** linhas. Na dúvida, fecha.

## Os furos comuns

> [!nao] Testar como dono
>
> Superusuário e quem tem `BYPASSRLS` **ignoram** as políticas. O dono da tabela também, sem o `FORCE`. Você testa, vê tudo, e acha que não funciona. Ou não testa, e a aplicação entra como dona.

> [!nao] SET sem LOCAL
>
> Com um [pool de conexões](/conceitos/pgbouncer), a conexão volta para a fila ainda dizendo “sou a Ana”. O próximo da fila **vira** a Ana. Use `SET LOCAL` ou o `true` do `set_config`, que acabam junto com a transação.

## Deixar rápido

O filtro roda em toda consulta. Crie o índice na coluna do dono e chame a função uma vez só: `dono = (SELECT current_setting('app.usuario', true))`.

> [!atencao] Várias regras se somam
>
> Duas políticas comuns valem como **OU**: basta uma permitir. Para uma que vale sempre, por cima das outras, use `AS RESTRICTIVE`.
