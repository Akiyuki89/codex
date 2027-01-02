> [!definicao]
>
> O **AWS Budgets** guarda um valor que você não quer passar e **manda um aviso** quando o gasto chega perto. O aviso vai por e-mail ou para um programa seu.

> [!analogia] O caderno da feira
>
> A Jandira separa R$ 500 por semana para comprar fruta. Quando o caderno chega em R$ 400, a sobrinha avisa: "tia, já foi quase tudo, e ainda é quarta". O caderno **não segura a mão dela**. Ele conta na hora certa, enquanto ainda dá para mudar de ideia.

```animacao
caderno-da-feira-aws
```

## Um orçamento pela linha de comando

Dois arquivos descrevem o que queremos: **quanto** e **quando avisar**.

```json orcamento.json
{
  "BudgetName": "quitanda-mensal",
  "BudgetLimit": { "Amount": "5", "Unit": "USD" },
  "TimeUnit": "MONTHLY",
  "BudgetType": "COST"
}
```

```json avisos.json
[
  {
    "Notification": {
      "NotificationType": "ACTUAL",
      "ComparisonOperator": "GREATER_THAN",
      "Threshold": 50
    },
    "Subscribers": [{ "SubscriptionType": "EMAIL", "Address": "nuvem@quitanda.example" }]
  },
  {
    "Notification": {
      "NotificationType": "FORECASTED",
      "ComparisonOperator": "GREATER_THAN",
      "Threshold": 100
    },
    "Subscribers": [{ "SubscriptionType": "EMAIL", "Address": "nuvem@quitanda.example" }]
  }
]
```

- **`ACTUAL`**: o que já foi gasto. Aqui, avisa em 50% de US$ 5, ou seja, US$ 2,50.
- **`FORECASTED`**: a previsão. Avisa quando a AWS calcula que o mês **vai fechar** acima de US$ 5, mesmo que hoje seja dia 8.

```bash
aws budgets create-budget --account-id 123456789012 \
  --budget file://orcamento.json \
  --notifications-with-subscribers file://avisos.json

aws budgets describe-budgets --account-id 123456789012 \
  --query 'Budgets[].[BudgetName, BudgetLimit.Amount, TimeUnit]' --output text
```

```text saída
quitanda-mensal	5	MONTHLY
```

No console, o caminho é **Billing and Cost Management → Budgets → Create budget**, e há um modelo pronto chamado *Zero spend budget*, que avisa quando sair o primeiro centavo.

## Quantos avisos pôr

| Aviso | Serve para |
|---|---|
| Real em 50% | saber que o ritmo está alto |
| Real em 80% | agir ainda dentro do mês |
| Previsão em 100% | descobrir cedo um recurso esquecido |
| Real em 100% | parar e olhar agora |

Para um time, faça um orçamento por sistema, usando [etiquetas](/conceitos/etiquetas-de-alocacao-na-aws). Um aviso geral de "a conta passou" não diz quem precisa agir.

## E desligar sozinho?

O Budgets tem **ações**: ao passar do valor, ele pode aplicar uma política que proíbe criar coisas novas ou parar servidores escolhidos. Serve bem em conta de estudo. Em produção, pense duas vezes: um dia de venda recorde também passa do orçamento, e ninguém quer a loja desligada na hora do pico.

## O atraso

O custo **não aparece na hora**. Os dados de cobrança são atualizados algumas vezes por dia, então um laço infinito chamando um serviço caro pode gastar por horas antes do aviso. Por isso o alerta de custo anda junto com [cotas](/conceitos/o-que-sao-as-cotas-na-aws), limites de concorrência e [detecção de anomalias](/conceitos/deteccao-de-anomalias-na-aws).

> [!atencao] Alerta que ninguém lê
>
> O aviso vai para o e-mail que abriu a conta, aquele que ninguém olha desde 2024. Mande para um grupo ou para o canal de conversa do time, e **teste**: crie um orçamento de US$ 0,01 e veja se a mensagem chega.
