> [!definicao]
>
> Um **trigger** (gatilho) é uma rotina que o banco executa **sozinho** quando algo acontece numa tabela: entrou uma linha, mudou, foi apagada.

> [!analogia] A luz da geladeira
>
> Você não acende a luz: **abre a porta**, e ela acende. Ninguém precisa lembrar. O lado ruim: quem não sabe disso não entende por que a luz acendeu.

```animacao
luz-da-geladeira
```

## O clássico: data da última alteração

```sql
ALTER TABLE produtos ADD COLUMN alterado_em TIMESTAMPTZ;

CREATE FUNCTION marcar_alteracao() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.alterado_em := now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER produtos_alteracao
BEFORE UPDATE ON produtos
FOR EACH ROW EXECUTE FUNCTION marcar_alteracao();

UPDATE produtos SET preco = 21 WHERE id = 1;

SELECT nome, preco, alterado_em IS NOT NULL AS tem_data FROM produtos WHERE id <= 2 ORDER BY id;
```

| nome | preco | tem_data |
| --- | --- | --- |
| Caderno | 21.00 | true |
| Mochila | 150.00 | false |

Ninguém mandou gravar a data. O gatilho pôs.

- **`NEW`** — a linha como **vai ficar**.
- **`OLD`** — a linha como **era**.

## Antes ou depois?

| Momento | Serve para |
| --- | --- |
| `BEFORE` | Ajustar ou recusar o que vai entrar |
| `AFTER` | Reagir: gravar histórico, avisar alguém |

## Histórico automático

```sql
CREATE TABLE historico (tabela TEXT, operacao TEXT, antes TEXT, depois TEXT);

CREATE FUNCTION guardar_historico() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  INSERT INTO historico VALUES (TG_TABLE_NAME, TG_OP, OLD.status, NEW.status);
  RETURN NULL;
END;
$$;

CREATE TRIGGER pedidos_historico
AFTER UPDATE OF status ON pedidos
FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
EXECUTE FUNCTION guardar_historico();

UPDATE pedidos SET status = 'enviado' WHERE id = 1;
UPDATE pedidos SET status = 'enviado' WHERE id = 1;

SELECT * FROM historico;
```

| tabela | operacao | antes | depois |
| --- | --- | --- | --- |
| pedidos | UPDATE | pago | enviado |

O segundo `UPDATE` não mudou nada, e o `WHEN` impediu um registro inútil.

> [!sim] Bons usos
>
> Data de alteração, histórico, uma contagem que precisa estar sempre certa.

> [!nao] Maus usos
>
> Enviar e-mail, chamar outro sistema, esconder regra de negócio importante. Se o gatilho demora, a gravação demora.

> [!atencao] A luz que acende outra luz
>
> Um gatilho grava em outra tabela, que tem um gatilho, que grava na primeira… Se um `UPDATE` simples faz coisas estranhas, procure gatilhos **antes** de duvidar da sua sanidade.
