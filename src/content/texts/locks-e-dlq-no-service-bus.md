> [!definicao]
>
> No modo **peek-lock**, receber uma mensagem é **pegá-la emprestada**. Você tem um prazo para dizer *"terminei"*. Se não disser, ela volta para a fila.

> [!analogia] Livro da biblioteca
>
> Você retira por um minuto. Terminou? **Dá baixa**. Precisa de mais? **Renova**. Sumiu? A biblioteca o põe de volta na estante. E um livro que **cinco pessoas** devolveram rasgado vai para a sala de reparo.

```animacao
livro-emprestado
```

## As quatro respostas

| Você diz | Efeito |
| --- | --- |
| `completeMessage` | Terminou. A mensagem some |
| `abandonMessage` | Não consegui. Volta já, e conta uma tentativa |
| `deferMessage` | Agora não. Guarde, e eu busco pelo número |
| `deadLetterMessage` | Não tem jeito. Sala de reparo |

O outro modo, **ReceiveAndDelete**, apaga na entrega. É mais rápido, e perde a mensagem se você cair. Só para o que **pode** se perder.

## Decidir pelo tipo de erro

```ts decidir.ts
import type { ServiceBusReceivedMessage, ServiceBusReceiver } from "@azure/service-bus";

class DadosInvalidos extends Error {}

export async function tratar(
  receptor: ServiceBusReceiver,
  mensagem: ServiceBusReceivedMessage,
  cobrar: (pedido: unknown) => Promise<void>,
) {
  try {
    await cobrar(mensagem.body);
    await receptor.completeMessage(mensagem);
  } catch (erro) {
    if (erro instanceof DadosInvalidos) {
      // tentar de novo não conserta: vai direto, com o motivo escrito
      await receptor.deadLetterMessage(mensagem, {
        deadLetterReason: "DadosInvalidos",
        deadLetterErrorDescription: erro.message,
      });
      return;
    }
    await receptor.abandonMessage(mensagem); // passageiro: tenta outra vez
  }
}
```

Use `subscribe` com `autoCompleteMessages: false` quando for decidir à mão.

> [!atencao] Todas as tentativas em dois segundos
>
> `abandon` devolve **na hora**. Se o banco caiu por um minuto, as cinco tentativas acabam em dois segundos, e tudo vai para a dead-letter. Para esperar, **agende uma cópia** com `scheduledEnqueueTimeUtc` e confirme a original.

## O lock venceu

O padrão é 1 minuto, e o máximo, 5. O SDK renova sozinho, até o limite que você der. Quando vence, aparece `MessageLockLost`: outro consumidor **já pode estar** com ela. Por isso o tratamento precisa ser [idempotente](/conceitos/consumidor-idempotente).

## A sala de reparo

Toda fila e toda assinatura têm uma **dead-letter queue** própria.

```ts reprocessar.ts
import { DefaultAzureCredential } from "@azure/identity";
import { ServiceBusClient } from "@azure/service-bus";

const cliente = new ServiceBusClient("sb-loja-prod.servicebus.windows.net", new DefaultAzureCredential());
const reparo = cliente.createReceiver("pedidos", { subQueueType: "deadLetter" });
const fila = cliente.createSender("pedidos");

const mensagens = await reparo.receiveMessages(50, { maxWaitTimeInMs: 5_000 });
for (const m of mensagens) {
  console.log(m.messageId, m.deadLetterReason, m.deadLetterErrorDescription);
  // id novo: com detecção de duplicatas, o antigo seria descartado em silêncio
  await fila.sendMessages({
    body: m.body,
    subject: m.subject,
    messageId: `${m.messageId}-r${Date.now()}`,
    applicationProperties: { ...m.applicationProperties, original: String(m.messageId) },
  });
  await reparo.completeMessage(m);
}
await cliente.close();
```

> [!nao] Reenviar sem consertar
>
> Se o defeito ainda está no código, as 500 mensagens voltam para o reparo em um minuto. Leia os **motivos**, corrija, publique e **só então** reenvie.

```hcl alerta-dlq.tf
resource "azurerm_monitor_metric_alert" "dlq" {
  name                = "pedidos-na-dead-letter"
  resource_group_name = azurerm_resource_group.loja.name
  scopes              = [azurerm_servicebus_namespace.loja.id]
  description         = "Há pedidos que ninguém conseguiu cobrar"
  severity            = 1

  criteria {
    metric_namespace = "Microsoft.ServiceBus/namespaces"
    metric_name      = "DeadletteredMessages"
    aggregation      = "Average"
    operator         = "GreaterThan"
    threshold        = 0

    dimension {
      name     = "EntityName"
      operator = "Include"
      values   = ["pedidos"]
    }
  }

  action {
    action_group_id = azurerm_monitor_action_group.plantao.id
  }
}
```
