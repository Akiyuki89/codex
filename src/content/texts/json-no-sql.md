> [!definicao]
>
> **JSON** é um formato de texto com campos e valores, que pode variar de uma linha para outra. Os bancos relacionais aceitam uma **coluna JSON** dentro de uma tabela comum.

> [!analogia] A gaveta de bagunça
>
> A cozinha tem gaveta de talheres, de panos, de potes. E toda casa tem **uma** gaveta de bagunça: pilha, elástico, vela. Ela é útil porque é **uma**. Se todas virarem gaveta de bagunça, ninguém acha a colher.

```animacao
gaveta-de-bagunca
```

## Atributos que mudam por produto

Caderno tem folhas. Mochila tem litros. Criar uma coluna para cada característica encheria a tabela de vazios:

```sql
ALTER TABLE produtos ADD COLUMN detalhes JSONB NOT NULL DEFAULT '{}';

UPDATE produtos SET detalhes = '{"folhas": 96, "pautado": true}' WHERE id = 1;
UPDATE produtos SET detalhes = '{"litros": 22, "cores": ["preta", "verde"]}' WHERE id = 2;

SELECT nome, detalhes ->> 'folhas' AS folhas, detalhes -> 'cores' ->> 0 AS primeira_cor
FROM produtos WHERE id <= 2 ORDER BY id;
```

| nome | folhas | primeira_cor |
| --- | --- | --- |
| Caderno | 96 | NULL |
| Mochila | NULL | preta |

- **`->`** — entra e devolve **JSON**.
- **`->>`** — entra e devolve **texto**.

## Montar um JSON com as tabelas

Uma API quer o pedido com os itens dentro. O banco entrega pronto:

```sql
SELECT json_build_object(
         'pedido', p.id,
         'itens', json_agg(json_build_object('produto', pr.nome, 'qtd', i.quantidade) ORDER BY pr.nome)
       ) AS resposta
FROM pedidos p
JOIN itens_pedido i ON i.pedido_id = p.id
JOIN produtos pr ON pr.id = i.produto_id
WHERE p.id = 1
GROUP BY p.id;
```

| resposta |
| --- |
| {"pedido" : 1, "itens" : [{"produto" : "Caderno", "qtd" : 2}, {"produto" : "Caneta azul", "qtd" : 5}]} |

Uma viagem ao banco no lugar de uma por item: adeus, [consultas N+1](/conceitos/consultas-n-mais-1).

## Coluna ou JSON?

> [!sim] JSON
>
> Características que variam, a resposta crua de outro sistema, preferências do usuário.

> [!nao] JSON
>
> Preço, status, datas, o id de outra tabela. Dentro do JSON não há chave estrangeira, e o tipo não é conferido.

## Nos outros bancos

| Banco | Ler um campo |
| --- | --- |
| PostgreSQL | `d ->> 'folhas'` |
| MySQL | `d ->> '$.folhas'` |
| SQL Server e Oracle | `JSON_VALUE(d, '$.folhas')` |
| SQLite | `d ->> 'folhas'` |

> [!atencao] O sinal de alerta
>
> Você está escrevendo `detalhes ->> 'preco'` em cinco consultas? Esse campo quer virar **coluna**. Veja [JSONB ou coluna](/conceitos/jsonb-ou-coluna).
