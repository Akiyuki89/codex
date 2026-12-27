> [!definicao]
>
> Um **savepoint** é uma marca no meio da transação. Se algo falhar depois dela, você volta **até a marca**, e não ao começo.

> [!analogia] O ponto de salvamento do jogo
>
> Você passou metade da fase e encontrou uma fogueira que salva o progresso. Caiu no buraco logo depois? Volta para a **fogueira**, não para o início. Mas só vencer a fase guarda tudo de vez: isso é o `COMMIT`.

```animacao
fogueira-do-jogo
```

## Voltar só um pedaço

```sql
BEGIN;
INSERT INTO clientes (nome, email) VALUES ('Gabi', 'gabi@exemplo.com');
SAVEPOINT antes_do_segundo;
```

```sql
INSERT INTO clientes (nome, email) VALUES ('Outra Ana', 'ana@exemplo.com');
```

```text
ERROR: duplicate key value violates unique constraint "clientes_email_key"
DETAIL: Key (email)=(ana@exemplo.com) already exists.
```

O e-mail já existe. Sem o savepoint, a transação estaria perdida. Com ele:

```sql
ROLLBACK TO antes_do_segundo;
INSERT INTO clientes (nome, email) VALUES ('Hugo', 'hugo@exemplo.com');
COMMIT;

SELECT nome FROM clientes WHERE id > 5 ORDER BY nome;
```

| nome |
| --- |
| Gabi |
| Hugo |

A Gabi e o Hugo ficaram. A tentativa repetida sumiu.

## Os três comandos

| Comando | Faz |
| --- | --- |
| `SAVEPOINT nome` | Cria a marca |
| `ROLLBACK TO nome` | Volta até ela. A marca continua valendo |
| `RELEASE nome` | Joga a marca fora e segue |

## Onde você já usa sem saber

- Transação “dentro” de outra, nos ORMs, é um savepoint.
- O bloco `EXCEPTION` do [PL/pgSQL](/conceitos/plpgsql) cria um por baixo.
- No `psql`, `\set ON_ERROR_ROLLBACK interactive` cria um antes de cada comando, e um erro de digitação deixa de matar a transação.

> [!nao] Um savepoint por linha
>
> Importar 1 milhão de linhas com uma marca antes de cada uma deixa tudo lento, inclusive para os outros. Para “ignore se já existe”, use [ON CONFLICT](/conceitos/upsert-e-merge).

> [!atencao] O tempo continua correndo
>
> Voltar à marca não solta as travas que já existiam **antes** dela, e a transação segue aberta. Transação longa com savepoints ainda é transação longa.
