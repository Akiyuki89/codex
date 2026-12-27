> [!definicao]
>
> Uma [view materializada](/conceitos/views-materializadas) guarda o resultado pronto. No PostgreSQL, `REFRESH MATERIALIZED VIEW` refaz esse resultado, e a opção `CONCURRENTLY` faz isso **sem impedir** a leitura.

> [!analogia] Trocar o cartaz do cinema
>
> Se você arranca o cartaz velho **antes** de imprimir o novo, quem passa vê uma parede vazia. Imprima o novo **atrás**, e só então troque. Demora mais, e ninguém fica sem saber o filme.

```animacao
cartaz-do-cinema
```

## Preparar

```sql
CREATE MATERIALIZED VIEW vendas_do_mes AS
SELECT date_trunc('month', p.criado_em)::date AS mes, sum(i.quantidade * i.preco_unitario) AS total, now() AS atualizado_em
FROM pedidos p JOIN itens_pedido i ON i.pedido_id = p.id
WHERE p.status <> 'cancelado'
GROUP BY 1;

CREATE UNIQUE INDEX vendas_do_mes_mes_idx ON vendas_do_mes (mes);

SELECT mes, total FROM vendas_do_mes ORDER BY mes;
```

| mes | total |
| --- | --- |
| 2026-03-01 | 260.00 |
| 2026-04-01 | 190.00 |

## Atualizar

```sql
REFRESH MATERIALIZED VIEW CONCURRENTLY vendas_do_mes;
```

| | `REFRESH` | `REFRESH ... CONCURRENTLY` |
| --- | --- | --- |
| Quem lê | **Espera** | Continua lendo o antigo |
| Velocidade | Mais rápido | Mais lento: compara linha a linha |
| Exige índice único | Não | **Sim** |
| Muitas linhas mudaram | Melhor | Pior |

Sem o índice, ele avisa:

```sql
DROP INDEX vendas_do_mes_mes_idx;
REFRESH MATERIALIZED VIEW CONCURRENTLY vendas_do_mes;
```

```text
ERROR: cannot refresh materialized view "public.vendas_do_mes" concurrently
```

## Agendar

O PostgreSQL não tem relógio próprio. As opções:

- **`pg_cron`** — uma extensão que agenda dentro do banco, comum nos serviços de nuvem:

```sql
SELECT cron.schedule('vendas', '*/10 * * * *', 'REFRESH MATERIALIZED VIEW CONCURRENTLY vendas_do_mes');
```

- **O agendador que você já usa** — [cron](/tecnologias/linux), um CronJob do [Kubernetes](/tecnologias/kubernetes) ou uma fila.

## Alternativa: só o que mudou

O `REFRESH` refaz **tudo**. Se só o mês atual muda, uma tabela comum com [upsert](/conceitos/upsert-e-merge) do mês atual é muito mais barata.

> [!atencao] Mostre a idade
>
> A coluna `atualizado_em` permite escrever na tela “dados das 14h10”. Sem isso, alguém vai comparar com a venda que acabou de fazer e concluir que o sistema está errado.
