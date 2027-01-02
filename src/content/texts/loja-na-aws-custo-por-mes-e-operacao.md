> [!definicao]
>
> Com a loja no ar, três perguntas se repetem: **quanto custa** cada pedido, **está vendendo** agora e **os números batem**? Esta página responde às três.

> [!analogia] O fechamento do caixa
>
> No fim do dia, a Jandira conta o dinheiro, olha as notas e confere a prateleira. Os três têm de **contar a mesma história**. Faltou uma cesta e não há nota? Alguém errou, e hoje é mais fácil descobrir do que daqui a um mês.

```animacao
fechamento-do-caixa-aws
```

## A conta do mês

2 mil pedidos por dia, com Aurora em média a 3 ACU na principal e 1 na cópia:

```text Preços de São Paulo, janeiro de 2027
Aurora Serverless v2                          2.920 ACU-hora  US$    730,00
Aurora, guardar                                        80 GB  US$     15,20
Aurora, leitura e escrita em disco     120.000.000 operações  US$     33,60
Fargate, CPU (ARM)                           2.920 vCPU-hora  US$    162,64
Fargate, memória (ARM)                         5.840 GB-hora  US$     35,74
Application Load Balancer, ligado                  730 horas  US$     24,82
Application Load Balancer, uso                2.190 LCU-hora  US$     24,09
ElastiCache Valkey cache.t4g.small               1.460 horas  US$     71,25
NAT Gateway, ligado                              1.460 horas  US$    135,78
NAT Gateway, tráfego                                  150 GB  US$     13,95
CloudFront, entrega na América do Sul               1.500 GB  US$    165,00
CloudFront, pedidos HTTPS                 40.000.000 pedidos  US$     88,00
Step Functions Standard                   360.000 transições  US$     13,50
Lambda, chamadas                            400.000 chamadas  US$      0,08
Lambda, tempo (ARM)                             100.000 GB-s  US$      1,33
DynamoDB, escritas                          900.000 escritas  US$      0,84
DynamoDB, leituras                        3.000.000 leituras  US$      0,56
CloudWatch Logs, receber                               40 GB  US$     36,00
---------------------------------------------------------------------------
Total do mês                                                  US$  1.552,39
```

O RDS Proxy fica fora desta lista porque o preço dele acompanha a capacidade do Aurora: confira na página de preços. O provedor de pagamento também não entra, e costuma ser **a maior despesa de todas**: uma porcentagem de cada venda.

```text Por pedido
US$ 1.552,39 ÷ 60.000 pedidos = US$ 0,026 por pedido
```

Esse é o número para acompanhar. A conta total sobe porque a loja cresce, e isso é bom. Se o custo **por pedido** sobe, algo piorou.

## Onde mexer primeiro

| Linha | O que fazer |
|---|---|
| Aurora | consultas lentas primeiro; depois, o mínimo de ACU de madrugada |
| Operações de disco do Aurora | se passarem de um quarto da conta do banco, compare com o modo I/O-Optimized |
| CloudFront | imagens menores cortam direto; compare os planos de preço fixo |
| NAT | caminhos internos para S3 e DynamoDB não custam nada |
| Fargate | depois de dois meses estáveis, um Savings Plan |

## O painel

De cima para baixo, na ordem em que o negócio sente:

1. **Pedidos pagos por minuto**, com a mesma hora da semana passada ao lado.
2. Porcentagem de execuções do fluxo que terminaram em pago, recusado e prazo vencido.
3. Demora (p95) da vitrine e do fechamento.
4. Erros 5xx.
5. Banco: ACU em uso, conexões, atraso da cópia.
6. Filas: idade da mensagem mais antiga e quantas caíram na fila das ruins.

O primeiro item pega o que os outros não pegam. Se o botão de comprar sumiu por um erro de tela, processador e erros continuam ótimos, e as vendas vão a **zero**.

## As conferências da manhã

Uma tarefa agendada roda às 6h e manda o resultado:

```sql pedidos parados no meio
SELECT id, cliente, vence_em FROM pedidos
WHERE estado = 'reservado' AND vence_em < now() - interval '1 hour';
```

```sql o estoque conta a mesma história?
SELECT e.produto, e.livre, c.contado, c.contado - vendido.q AS deveria
FROM estoque e
JOIN contagem c USING (produto)
JOIN LATERAL (SELECT coalesce(sum(i.quantidade), 0) AS q FROM itens i JOIN pedidos p ON p.id = i.pedido
              WHERE i.produto = e.produto AND p.estado <> 'cancelado') AS vendido ON true
WHERE e.livre <> c.contado - vendido.q;
```

A segunda compara com a tabela `contagem`, o inventário feito no depósito. Nos dois casos, **nenhuma linha** é a resposta boa.

A terceira é com o provedor: baixe o extrato do dia e compare, pedido a pedido. Pago lá e cancelado aqui é dinheiro para devolver. Pago aqui e ausente lá é fruta entregue sem receber.

## Quem pode o quê

- O atendimento vê pedidos e reenvia e-mails, e **não** acessa o banco.
- Devolver dinheiro exige duas pessoas acima de um valor.
- Mudança de preço fica registrada com nome e hora.

## Crescer a partir daqui

Quando a busca pedir mais, [OpenSearch](/conceitos/busca-em-texto-no-opensearch-service). Quando os relatórios pesarem no Aurora, mande os eventos para um lago de dados. Quando houver três equipes mexendo no mesmo código, aí sim pense em separar serviços. Nenhum desses passos obriga a refazer os anteriores.

O projeto seguinte é mais modesto e muito comum: [WordPress que aguenta tráfego](/conceitos/wordpress-na-aws-o-caso).

> [!atencao] Olhar só a conta da AWS
>
> A equipe passou uma semana para tirar US$ 40 por mês do NAT. No mesmo período, 8% dos Pix venciam sem pagamento porque o código aparecia pequeno demais no celular. Cada ponto percentual ali valia centenas de vezes mais. Meça o que o cliente vive.
