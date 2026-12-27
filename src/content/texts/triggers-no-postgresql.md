> [!definicao]
>
> No PostgreSQL, um [trigger](/conceitos/triggers) é ligado a uma **função** especial, que devolve `trigger`. A mesma função pode servir a **várias** tabelas.

> [!analogia] O sino da portaria
>
> Por **linha**: o sino toca a cada pessoa que entra. Chegou um ônibus de turismo, ele toca 50 vezes. Por **comando**: toca **uma** vez, e o porteiro recebe a lista dos 50 nomes.

```animacao
sino-da-portaria
```

## Um histórico para qualquer tabela

```sql
CREATE TABLE historico (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tabela TEXT NOT NULL, operacao TEXT NOT NULL,
  antes JSONB, depois JSONB,
  quem TEXT NOT NULL DEFAULT session_user, quando TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE FUNCTION registrar() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO historico (tabela, operacao, antes, depois)
  VALUES (TG_TABLE_NAME, TG_OP, to_jsonb(OLD), to_jsonb(NEW));
  RETURN NULL;
END;
$$;

CREATE TRIGGER categorias_hist AFTER INSERT OR UPDATE OR DELETE ON categorias FOR EACH ROW EXECUTE FUNCTION registrar();

UPDATE categorias SET nome = 'Bolsas' WHERE id = 5;

SELECT operacao, antes ->> 'nome' AS antes, depois ->> 'nome' AS depois FROM historico;
```

| operacao | antes | depois |
| --- | --- | --- |
| UPDATE | Mochilas | Bolsas |

Para auditar outra tabela, só mais um `CREATE TRIGGER`. A função é a mesma.

## Por comando

Para muitas linhas de uma vez, receba todas juntas:

```sql
CREATE FUNCTION registrar_lote() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO historico (tabela, operacao, depois)
  SELECT TG_TABLE_NAME, TG_OP, to_jsonb(n) FROM novas n;
  RETURN NULL;
END;
$$;

CREATE TRIGGER produtos_hist AFTER UPDATE ON produtos
REFERENCING NEW TABLE AS novas
FOR EACH STATEMENT EXECUTE FUNCTION registrar_lote();

UPDATE produtos SET preco = preco + 1;

SELECT count(*) AS linhas_no_historico FROM historico WHERE tabela = 'produtos';
```

| linhas_no_historico |
| --- |
| 6 |

O gatilho disparou **uma** vez e gravou as seis num `INSERT` só.

## O que a função devolve

| Momento | Devolva |
| --- | --- |
| `BEFORE`, por linha | `NEW` para seguir, `NULL` para **cancelar** aquela linha |
| `AFTER` | Tanto faz: use `NULL` |

> [!nao] Esquecer o RETURN NEW
>
> Num `BEFORE`, devolver `NULL` por engano faz o `INSERT` não inserir **nada**, sem erro algum.

## Ver e desligar

```sql
SELECT tgrelid::regclass AS tabela, tgname AS gatilho FROM pg_trigger WHERE NOT tgisinternal ORDER BY 1, 2;
```

| tabela | gatilho |
| --- | --- |
| categorias | categorias_hist |
| produtos | produtos_hist |

`ALTER TABLE produtos DISABLE TRIGGER produtos_hist;` desliga para uma carga grande. Religue com `ENABLE`.

> [!atencao] A ordem é alfabética
>
> Dois gatilhos no mesmo momento rodam pela ordem do **nome**. Se importa, chame de `a10_validar` e `a20_calcular`. Melhor ainda: não dependa disso.
