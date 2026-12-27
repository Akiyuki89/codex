> [!definicao]
>
> O **Pub/Sub** é o serviço de mensagens do Google Cloud. Um programa **publica** em um **tópico**, e cada **assinatura** daquele tópico recebe a sua cópia, para ser lida depois.

> [!analogia] O jornal do condomínio
>
> O síndico escreve **um** aviso e coloca no mural. Ele não sabe quem lê. Cada morador que **assina** recebe uma cópia na própria caixa, e lê quando puder. Quem viajou encontra tudo guardado na volta.

```animacao
jornal-do-condominio
```

## As peças

| Peça | O que é |
| --- | --- |
| **Tópico** | O assunto: `pedidos` |
| **Assinatura** | A caixa de correio de um sistema: `pedidos-estoque` |
| **Mensagem** | Dados, até 10 MB, e atributos |
| **Ack** | O "recebi e resolvi" do consumidor |

Dois sistemas diferentes: **duas assinaturas**. Dez cópias do mesmo sistema: **uma** assinatura, e elas dividem as mensagens.

> [!atencao] Assinatura criada depois não recebe o passado
>
> A caixa de correio começa vazia. Publicou antes de existir assinatura? A mensagem se perdeu, a não ser que o **tópico** tenha retenção ligada. Crie as assinaturas antes de publicar.

## Criar

```hcl pedidos.tf
resource "google_pubsub_topic" "pedidos" {
  name = "pedidos"
  # guarda tudo por 7 dias, para poder repetir
  message_retention_duration = "604800s"

  message_storage_policy {
    allowed_persistence_regions = ["southamerica-east1"]
  }
}

resource "google_pubsub_subscription" "estoque" {
  name                 = "pedidos-estoque"
  topic                = google_pubsub_topic.pedidos.id
  ack_deadline_seconds = 60

  expiration_policy {
    ttl = "" # nunca apagar por falta de uso
  }
}
```

> [!atencao] A assinatura que sumiu
>
> Por padrão, uma assinatura parada por **31 dias** é apagada, com as mensagens. O sistema que só roda no fim do mês descobre do pior jeito. É para isso que serve o `ttl = ""`.

## Publicar

```ts publica.ts
import { PubSub } from "@google-cloud/pubsub";

// um cliente só para o programa inteiro
const topico = new PubSub().topic("pedidos", {
  batching: { maxMessages: 100, maxMilliseconds: 10 },
});

export async function publicarPedido(pedido: { id: string; total: number }) {
  return topico.publishMessage({
    json: { id: pedido.id, total: pedido.total },
    // os atributos servem para filtrar sem abrir a mensagem
    attributes: { tipo: "PedidoCriado", versao: "1" },
  });
}
```

## Consumir

```ts consome.ts
import { PubSub, type Message } from "@google-cloud/pubsub";

const assinatura = new PubSub().subscription("pedidos-estoque", {
  flowControl: { maxMessages: 20 }, // só 20 na mão por vez
});

assinatura.on("message", async (mensagem: Message) => {
  try {
    const pedido = JSON.parse(mensagem.data.toString()) as { id: string };
    console.log("baixar estoque do pedido", pedido.id);
    mensagem.ack(); // só DEPOIS de terminar
  } catch (erro) {
    console.error(erro);
    mensagem.nack(); // devolve para tentar de novo
  }
});

assinatura.on("error", (erro) => console.error("assinatura", erro));

process.on("SIGTERM", async () => {
  await assinatura.close(); // para de pegar novas e termina as atuais
  process.exit(0);
});
```

> [!nao] Confirmar antes de trabalhar
>
> `ack()` na primeira linha, e o programa cai na segunda: a mensagem some para sempre. Confirme no **fim**.

> [!dominio]
>
> Publicar é uma chamada pela rede, e ela pode falhar **depois** de você gravar o pedido no banco. O pedido existe, e o aviso nunca saiu. Quem resolve isso é o [outbox](/conceitos/outbox-e-inbox): gravar a mensagem na mesma transação do pedido e publicá-la em seguida.
