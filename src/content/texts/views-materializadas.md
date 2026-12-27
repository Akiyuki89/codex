> [!definicao]
>
> Uma **view materializada** guarda o **resultado** da consulta em disco. Ler é rápido como numa tabela, mas os dados ficam **parados** até alguém mandar atualizar.

> [!analogia] A janela e a fotografia
>
> A view comum é a **janela**: sempre ao vivo, e olhar exige que a cena exista. A materializada é a **foto** do quintal na parede: você vê na hora, sem sair do lugar. Só que a folha que caiu hoje não está na foto. Precisa tirar **outra**.

```animacao
janela-e-fotografia
```

## Tirar a foto

```sql
CREATE MATERIALIZED VIEW vendas_por_produto AS
SELECT pr.nome, sum(i.quantidade) AS vendidos
FROM itens_pedido i
JOIN produtos pr ON pr.id = i.produto_id
GROUP BY pr.nome;

SELECT * FROM vendas_por_produto ORDER BY vendidos DESC, nome LIMIT 3;
```

| nome | vendidos |
| --- | --- |
| Lápis | 10 |
| Caderno | 5 |
| Caneta azul | 5 |

## A foto envelhece

```sql
INSERT INTO itens_pedido VALUES (6, 1, 100, 20.00);

SELECT vendidos FROM vendas_por_produto WHERE nome = 'Caderno';
```

| vendidos |
| --- |
| 5 |

Vendemos mais 100 e a foto não sabe. Tire outra:

```sql
REFRESH MATERIALIZED VIEW vendas_por_produto;

SELECT vendidos FROM vendas_por_produto WHERE nome = 'Caderno';
```

| vendidos |
| --- |
| 105 |

## Quando vale

| | View | View materializada |
| --- | --- | --- |
| Guarda dados | Não | Sim |
| Dados ao vivo | Sim | Só até a última atualização |
| Velocidade da leitura | A da consulta por trás | A de uma tabela |
| Aceita índice | Não | Sim |
| Boa para | Simplificar e proteger | Painéis e relatórios pesados |

A pergunta que decide: **quem lê aceita um número de 10 minutos atrás?** Num painel de vendas do mês, sim. No saldo da conta, nunca.

## Nos outros bancos

O PostgreSQL e o Oracle têm. O SQL Server tem *indexed views*, atualizadas a cada gravação. O MySQL não tem: o jeito é uma tabela comum, recarregada por uma tarefa agendada.

> [!atencao] Atualizar também custa
>
> O `REFRESH` roda a consulta **inteira** de novo. Se ela leva 5 minutos, atualizar a cada minuto não funciona. No PostgreSQL, veja como [atualizar sem travar quem lê](/conceitos/materialized-views-no-postgresql).
