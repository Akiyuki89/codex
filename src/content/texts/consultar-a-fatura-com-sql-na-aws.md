> [!definicao]
>
> O **AWS Data Exports** grava no seu S3 a fatura no maior detalhe que existe: uma linha por recurso, por tipo de uso, por hora. Com o [Athena](/conceitos/sql-direto-no-s3), você pergunta em SQL o que nenhuma tela responde.

> [!analogia] A caixa de cupons
>
> A Jandira guarda **todos** os cupons do mercado em uma caixa. O extrato do cartão diz "mercado, R$ 1.900". A caixa diz que foram 41 pacotes de café, sempre na quinta-feira, e que 12 deles ela pagou mais caro. Dá trabalho guardar. E a pergunta certa só tem resposta na caixa.

```animacao
caixa-de-cupons-aws
```

## Os formatos

| Exportação | O que é | Escolha quando |
|---|---|---|
| **CUR 2.0** | tudo o que a AWS sabe, com colunas fixas | quer o máximo de detalhe |
| **FOCUS 1.2** | padrão aberto, igual em várias nuvens | usa mais de uma nuvem |
| **CUR antigo** (*legacy*) | as colunas mudavam conforme o uso | só se já existir |
| Recomendações de economia | o que o Cost Optimization Hub sugere | quer acompanhar os cortes |

**Da cobrança à resposta**

```fluxo
Billing | atualiza os dados até três vezes ao dia
Data Exports | grava arquivos Parquet no seu bucket
Glue | sabe as colunas e as partições
Athena | roda o seu SQL e cobra por dado lido
```

Crie em **Billing → Data Exports → Create**, com granularidade **por hora**, **IDs de recurso** ligados, formato Parquet e a opção de **sobrescrever**. Ligue hoje mesmo sem usar: a exportação começa no mês corrente, e o passado depende de pedido ao suporte.

## Como é uma linha

```text uma linha, deitada
coluna                        valor
----------------------------  ------------------------
line_item_usage_start_date    2026-12-10 00:00:00
line_item_usage_account_name  loja-producao
line_item_product_code        AmazonEC2
line_item_usage_type          SAE1-BoxUsage:m7g.large
line_item_resource_id         i-relatorios
line_item_usage_amount        24.0
line_item_unblended_cost      3.1224
resource_tags                 {user_equipe=relatorios}
```

A fatura real tem mais de cem colunas. Com estas oito você responde quase tudo. Uma conta pequena gera milhares de linhas por dia.

## Pergunta 1: qual recurso, com nome?

```sql recurso.sql
SELECT line_item_resource_id AS recurso,
       CAST(sum(line_item_unblended_cost) AS DOUBLE) AS dolares
FROM fatura
WHERE line_item_usage_start_date >= TIMESTAMP '2026-12-01 00:00:00'
  AND line_item_line_item_type = 'Usage'
GROUP BY 1
ORDER BY 2 DESC
LIMIT 6
```

O resultado:

```text resposta
recurso                   dolares
------------------------  -------
natgateway/nat-0a1         302,04
db:pedidos                 248,40
log-group:/quitanda/site   121,46
i-0esquecida               107,96
db:pedidos-teste           101,93
i-relatorios                96,79
```

O banco de **teste** custa mais que a máquina dos relatórios. Ninguém tinha percebido: na tela por serviço, ele se esconde dentro de "RDS".

## Pergunta 2: o que está sem dono?

```sql sem-dono.sql
SELECT line_item_usage_account_name AS conta,
       line_item_resource_id AS recurso,
       CAST(sum(line_item_unblended_cost) AS DOUBLE) AS dolares
FROM fatura
WHERE line_item_usage_start_date >= TIMESTAMP '2026-12-01 00:00:00'
  AND line_item_line_item_type = 'Usage'
  AND resource_tags['user_equipe'] IS NULL
GROUP BY 1, 2
ORDER BY 3 DESC
```

O resultado:

```text resposta
conta       recurso       dolares
----------  ------------  -------
loja-teste  i-0esquecida   107,96
loja-teste  vol-0orfao1     45,60
```

Uma máquina e um disco, sem etiqueta, na conta de teste. Dinheiro que sai todo mês sem ninguém do outro lado.

No Athena, troque `resource_tags['user_equipe']` por `element_at(resource_tags, 'user_equipe')`. Lá, pedir uma chave que não existe com colchetes é erro; com `element_at`, devolve nulo.

## Pergunta 3: quanto custou por pedido?

Aqui o SQL faz o que o console não faz: juntar a fatura com **os seus** dados.

```sql
SELECT p.mes, sum(f.line_item_unblended_cost) AS dolares, max(p.total) AS pedidos,
       100 * sum(f.line_item_unblended_cost) / max(p.total) AS centavos_por_pedido
FROM fatura f JOIN pedidos p ON month(f.line_item_usage_start_date) = p.mes
WHERE f.line_item_line_item_type = 'Usage'
GROUP BY p.mes
```

```text resposta
mes        dolares  pedidos  centavos_por_pedido
--------  --------  -------  -------------------
novembro  1.040,12  118400                  0,88
dezembro  1.329,35  131900                  1,01
```

A conta subiu **e** cada pedido ficou mais caro. Se o segundo número tivesse caído, o aumento seria crescimento, e boa notícia. Mais em [custo por transação](/conceitos/custo-por-transacao-na-aws).

As consultas rodaram em DuckDB, com uma fatura de exemplo e os nomes de coluna do CUR 2.0. No Athena, a tabela tem outro nome, e as datas seguem a mesma ideia.

## Quanto custa perguntar

A exportação é gratuita. Paga-se o S3 e a leitura no Athena: US$ 9 por TB em São Paulo. Uma fatura de 2 GB em Parquet, lida inteira cem vezes por mês, dá 0,2 TB, ou US$ 1,80. Filtre pela partição do mês (`billing_period`) e caia para centavos.

> [!atencao] O bucket da fatura aberto
>
> O relatório mostra nomes de contas, recursos, times e quanto a empresa gasta. É um mapa para curiosos. Deixe o bucket em uma conta própria, com acesso bloqueado ao público e leitura para poucos. E não apague "aqueles arquivos velhos": são o seu histórico.
