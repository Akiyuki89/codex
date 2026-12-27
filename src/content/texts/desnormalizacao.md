> [!definicao]
>
> **Desnormalizar** é guardar um dado **repetido** ou já **calculado**, de propósito, para ler mais rápido. O preço é ter de mantê-lo certo.

> [!analogia] O número na capa do caderno
>
> Para saber quantas receitas há, você pode contar as páginas ou olhar o “**47**” anotado na capa. Rápido! Desde que **alguém** lembre de mudar para 48 quando entrar mais uma. Capa errada é pior que capa em branco.

```animacao
numero-na-capa
```

## Primeiro: isto não é cópia

```sql
SELECT p.nome, p.preco AS preco_hoje, i.preco_unitario AS preco_na_compra
FROM itens_pedido i JOIN produtos p ON p.id = i.produto_id
WHERE i.pedido_id = 5 ORDER BY p.nome;
```

| nome | preco_hoje | preco_na_compra |
| --- | --- | --- |
| Agenda 2027 | 45.00 | 40.00 |
| Caderno | 20.00 | 20.00 |

O preço aparece nas duas tabelas e está **certo**: são dois fatos diferentes. Um é o preço de hoje, o outro é quanto a pessoa **pagou**. Se você buscasse o de hoje, a nota antiga mudaria sozinha.

## Um contador mantido pelo banco

A tela mostra “3 pedidos” ao lado de cada cliente, e contar toda vez ficou caro:

```sql
ALTER TABLE clientes ADD COLUMN total_pedidos INTEGER NOT NULL DEFAULT 0;
UPDATE clientes c SET total_pedidos = (SELECT count(*) FROM pedidos p WHERE p.cliente_id = c.id);

CREATE FUNCTION contar_pedidos() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP IN ('DELETE', 'UPDATE') THEN
    UPDATE clientes SET total_pedidos = total_pedidos - 1 WHERE id = OLD.cliente_id;
  END IF;
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    UPDATE clientes SET total_pedidos = total_pedidos + 1 WHERE id = NEW.cliente_id;
  END IF;
  RETURN NULL;
END;
$$;
CREATE TRIGGER pedidos_contador AFTER INSERT OR DELETE OR UPDATE OF cliente_id ON pedidos
FOR EACH ROW EXECUTE FUNCTION contar_pedidos();

INSERT INTO pedidos (cliente_id) VALUES (4);
DELETE FROM pedidos WHERE id = 6 AND NOT EXISTS (SELECT 1 FROM itens_pedido WHERE pedido_id = 6);
SELECT nome, total_pedidos FROM clientes ORDER BY id;
```

| nome | total_pedidos |
| --- | --- |
| Ana | 3 |
| Bia | 2 |
| Caio | 1 |
| Duda | 1 |
| Edu | 0 |

O gatilho é o **dono** da cópia: nenhum programa precisa lembrar.

> [!nao] O ponto quente
>
> Se mil pessoas curtem o mesmo post por segundo, todas atualizam a **mesma linha** e fazem fila. Aí, some as curtidas em lotes.

## A ordem certa de tentar

**Antes de duplicar**

```fluxo
Ver o plano da consulta lenta
Criar o índice que falta
Usar uma view materializada, se aceita atraso
Duplicar o dado, com um dono definido
```

## Quem mantém a cópia?

| Dono | Bom quando |
| --- | --- |
| [Coluna gerada](/conceitos/generated-columns) | O valor vem da **mesma** linha |
| [Gatilho](/conceitos/triggers-no-postgresql) | Precisa estar certo **sempre** |
| Tarefa agendada | Pode atrasar alguns minutos |

> [!atencao] Tenha o conserto pronto
>
> Guarde a consulta que **recalcula tudo**, como o primeiro `UPDATE` acima. Um dia a cópia vai divergir, e você vai querer consertar em um minuto.
