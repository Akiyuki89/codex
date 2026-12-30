> [!definicao]
>
> O Grafana não é só do Prometheus. Com a fonte **PostgreSQL**, um painel faz uma consulta **SQL**. Com a fonte **CloudWatch**, ele lê as métricas da **AWS**. Os dados continuam onde estão, e cada painel pergunta na hora.

> [!analogia] O garçom que fala três línguas
>
> Na mesa estão um francês, um japonês e um brasileiro. O garçom anota cada pedido **na língua do cliente** e traz tudo na **mesma bandeja**. Ninguém precisou aprender a língua do outro.

```animacao
garcom-de-tres-linguas
```

## Para que serve

O Prometheus sabe quantos pedidos por segundo **passaram**. O banco sabe **quanto valeram**, de quem são e quais foram cancelados. Perguntas de negócio, com valores exatos, moram no banco.

## Primeiro, um usuário que só lê

A senha do Grafana vai fazer consultas escritas por muita gente. Ela não pode alterar nada:

```sql usuario.sql
CREATE ROLE grafana LOGIN PASSWORD 'troque-esta-senha';
GRANT USAGE ON SCHEMA public TO grafana;
GRANT SELECT ON pedidos TO grafana;
ALTER ROLE grafana SET statement_timeout = '10s';
```

- **`SELECT` só em `pedidos`**: a tabela de clientes, com CPF, fica fora.
- **`statement_timeout`**: uma consulta ruim morre em 10 segundos, em vez de travar o banco.

## A fonte

```yaml provisioning/datasources/banco.yaml
apiVersion: 1

datasources:
  - name: Banco da pizzaria
    uid: banco
    type: grafana-postgresql-datasource
    url: codex-pg:5432
    user: grafana
    jsonData:
      database: pizzaria
      sslmode: disable
      maxOpenConns: 5
    secureJsonData:
      password: $SENHA_DO_BANCO
```

O `sslmode: disable` só vale neste laboratório. Em produção, use `verify-full`.

## Uma série no tempo

Faturamento por hora. O painel de tempo precisa de uma coluna `time` e de uma de valor:

```sql faturamento.sql
SELECT
  $__timeGroup(criado_em, '1h') AS time,
  sum(valor) AS faturamento
FROM pedidos
WHERE $__timeFilter(criado_em)
  AND situacao = 'entregue'
GROUP BY 1
ORDER BY 1
```

As palavras com `$__` são **macros**. O Grafana as troca antes de enviar:

```sql
SELECT
  floor(extract(epoch from criado_em)/3600)*3600 AS time,
  sum(valor) AS faturamento
FROM pedidos
WHERE criado_em BETWEEN '2026-12-18T14:00:00Z' AND '2026-12-19T00:00:00Z'
  AND situacao = 'entregue'
GROUP BY 1
ORDER BY 1
```

O período da tela entrou no `WHERE`. Sem o `$__timeFilter`, o painel leria a tabela **inteira**, desde a inauguração. O resultado da sexta-feira:

```text saída
11h  R$ 747
12h  R$ 2332
13h  R$ 1297
14h  R$ 382
15h  R$ 264
16h  R$ 394
17h  R$ 1012
18h  R$ 2407
19h  R$ 4476
20h  R$ 5426
```

E se alguém escrever um `DELETE` no painel?

```text saída
db query error: ERROR: permission denied for table pedidos (SQLSTATE 42501)
```

O banco recusou, por causa daquele `GRANT` magrinho.

## Não derrube a loja

- **Índice** na coluna do período, `criado_em`. Sem ele, cada atualização lê a tabela toda.
- Consulte uma **réplica de leitura**, se houver.
- **Atualização** a cada 5 minutos, no mínimo. Faturamento não muda por segundo.
- Para totais de meses, consulte uma **tabela já resumida**.

## CloudWatch

A AWS guarda métricas dos serviços dela: filas SQS, bancos RDS, balanceadores. Na fonte **CloudWatch**, escolha a região e dê acesso por um **papel IAM** só de leitura, com `cloudwatch:GetMetricData` e `cloudwatch:ListMetrics`. Se o Grafana roda na AWS, o papel fica na máquina, e **não há chave** para vazar.

Uma consulta é montada em campos:

| Campo | Exemplo |
| --- | --- |
| Namespace | `AWS/SQS` |
| Metric name | `ApproximateNumberOfMessagesVisible` |
| Statistic | `Maximum` |
| Dimensions | `QueueName = pedidos` |

Três diferenças para quem vem do Prometheus:

- **Atraso**: os números chegam com um a três minutos de demora, ou mais.
- **Grão**: muitas métricas têm um ponto por minuto, ou a cada cinco.
- **Preço**: cada métrica pedida é cobrada. Um painel com 50 métricas, atualizado a cada 10 segundos o dia todo, faz mais de 400 mil pedidos por dia.

## Juntar no mesmo quadro

Escolha a fonte **Mixed**, e cada consulta ganha a sua. Pedidos por segundo do Prometheus, faturamento do banco e fila da AWS, sob o mesmo relógio.

> [!nao] Fuso horário
>
> Se a coluna é `timestamp` sem fuso, o Grafana a trata como UTC, e o gráfico sai três horas deslocado. Use `timestamptz` na tabela.

> [!atencao] Banco serve para anotação
>
> `SELECT inicio AS time, nome AS text FROM campanhas` desenha cada campanha como uma linha vertical em todos os gráficos.
