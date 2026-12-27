> [!definicao]
>
> **Sessões** mantêm as mensagens de um mesmo assunto **em ordem** e com **um** consumidor por vez. A **detecção de duplicatas** descarta a mensagem que foi enviada duas vezes.

> [!analogia] Atendimento por senha
>
> Dez atendentes trabalham ao mesmo tempo, mas os papéis da **família Silva** ficam todos com o mesmo atendente, na ordem. Ninguém registra o divórcio antes do casamento.

```animacao
atendente-da-familia
```

## Ordem por assunto

A ordem que importa quase nunca é a **geral**. É a de **cada pedido**. Use o ID dele como sessão:

```hcl sessoes.tf
resource "azurerm_servicebus_queue" "entregas" {
  name                                    = "entregas"
  namespace_id                            = azurerm_servicebus_namespace.loja.id
  requires_session                        = true
  requires_duplicate_detection            = true
  duplicate_detection_history_time_window = "PT30M"
}
```

```ts sessoes.ts
import { ServiceBusClient, delay, isServiceBusError } from "@azure/service-bus";

export async function publicar(cliente: ServiceBusClient, pedidoId: string, passo: string, versao: number) {
  const fila = cliente.createSender("entregas");
  await fila.sendMessages({ sessionId: pedidoId, messageId: `${pedidoId}-${versao}`, body: { pedidoId, passo } });
  await fila.close();
}

// cada laço destes cuida de uma sessão por vez; rode vários em paralelo
export async function atender(cliente: ServiceBusClient, tratar: (corpo: unknown) => Promise<void>, continuar: () => boolean) {
  while (continuar()) {
    let sessao;
    try {
      sessao = await cliente.acceptNextSession("entregas", { maxAutoLockRenewalDurationInMs: 5 * 60_000 });
    } catch (erro) {
      if (isServiceBusError(erro) && erro.code === "ServiceTimeout") continue; // ninguém esperando
      await delay(5_000);
      continue;
    }
    for (;;) {
      const [mensagem] = await sessao.receiveMessages(1, { maxWaitTimeInMs: 2_000 });
      if (!mensagem) break;
      await tratar(mensagem.body);
      await sessao.completeMessage(mensagem);
    }
    await sessao.close(); // libera para outro atendente
  }
}
```

> [!atencao] Uma sessão para tudo
>
> Usar `sessionId: "pedidos"` em todas põe **um** consumidor para trabalhar e nove para olhar. A sessão precisa ter **muitos** valores.

> [!atencao] `requires_session` é de nascença
>
> Não dá para ligar em uma fila que já existe. Crie outra e migre.

## Duplicatas

O envio falhou por rede. Chegou ou não? Você envia de novo **com o mesmo `messageId`**, e o Service Bus descarta a segunda, se estiver na janela (de 20 segundos a 7 dias; o padrão é 10 minutos).

| Isso protege de | E não protege de |
| --- | --- |
| Quem **envia** repetir | O consumidor **tratar** duas vezes |

Um consumidor que cai depois de cobrar e antes do `complete` vai receber de novo. Quem resolve é a [idempotência](/conceitos/idempotencia) no seu banco.

## Entregar mais tarde

```ts agendar.ts
import type { ServiceBusClient } from "@azure/service-bus";

export async function lembrarPagamento(cliente: ServiceBusClient, pedidoId: string) {
  const fila = cliente.createSender("pedidos");
  const daqui30min = new Date(Date.now() + 30 * 60_000);
  const [numero] = await fila.scheduleMessages({ body: { pedidoId }, subject: "VerificarPagamento" }, daqui30min);
  await fila.close();
  return numero; // guarde: serve para cancelar com cancelScheduledMessages
}
```

É a forma mais simples de dizer *"se em 30 minutos não pagou, cancele"*, sem um agendador varrendo o banco.
