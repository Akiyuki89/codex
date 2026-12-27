> [!definicao]
>
> O Pub/Sub garante que a mensagem **chega**. Por padrão, não garante que chegue **uma vez só** nem **na ordem**. Há recursos para cada caso, e um jeito de escrever o consumidor que dispensa quase todos.

> [!analogia] As cartas do amigo viajante
>
> Ele manda dez cartões-postais. Chegam **fora de ordem**, e um chega **duas vezes**. Se você lê a **data** em cada um e reconhece o repetido, nada disso atrapalha. Se cola no álbum sem olhar, vira bagunça.

```animacao
cartoes-postais
```

## Repetição: o consumidor que não se importa

```sql consumidor.sql
BEGIN;

-- a mensagem já passou por aqui? então não insere nada
INSERT INTO eventos_vistos (evento_id) VALUES ('8412-PedidoCriado')
ON CONFLICT DO NOTHING;

-- só continue se a linha acima inseriu 1
UPDATE produtos SET estoque = estoque - 2 WHERE id = 'camiseta';

COMMIT;
```

Marcar e trabalhar na **mesma transação** é o que torna isso seguro.

> [!atencao] Use um identificador seu, e não o messageId
>
> Se quem publica tenta duas vezes, são duas mensagens com **messageId diferente** para o mesmo pedido. Mande o identificador do evento dentro da mensagem.

## Exatamente uma vez

`enable_exactly_once_delivery = true` faz o Pub/Sub não entregar de novo o que já foi confirmado, e avisa se a confirmação **não valeu**.

| Cobre | Não cobre |
| --- | --- |
| Pull, dentro de uma região | Push |
| Reentrega depois do ack | O publicador que mandou duas vezes |
| | O seu programa cair **entre** cobrar e confirmar |

É útil, custa velocidade e **não** aposenta a idempotência.

## Ordem

```ts ordem.ts
import { PubSub } from "@google-cloud/pubsub";

const topico = new PubSub().topic("pedidos", { messageOrdering: true });
const chave = "pedido-8412";

for (const tipo of ["PedidoCriado", "PedidoPago", "PedidoEnviado"]) {
  try {
    await topico.publishMessage({ json: { tipo }, orderingKey: chave });
  } catch (erro) {
    // depois de um erro, a chave fica travada para não sair fora de ordem
    topico.resumePublishing(chave);
    throw erro;
  }
}
```

A assinatura precisa de `enable_message_ordering = true`, escolhido **na criação**.

> [!atencao] Uma chave só trava tudo
>
> Com a mesma chave em todas as mensagens, elas andam em fila única, e uma com defeito para as outras. Use o identificador do pedido ou do cliente: ordem **dentro** de cada um, e muitos ao mesmo tempo.

> [!sim] Pergunte se precisa mesmo de ordem
>
> Muitas vezes basta mandar uma **versão** no evento: chegou a 3, e o banco já tem a 5? Ignore. Fica mais simples e mais rápido do que ordenar.

## Voltar no tempo

O consumidor novo tinha um erro e processou errado a tarde inteira. Conserte e **rebobine**:

```bash
gcloud pubsub subscriptions seek pedidos-estoque \
  --time=2026-12-26T17:00:00Z
```

Só volta o que está guardado: ligue a retenção no **tópico**, de até 31 dias.

O contrário também existe: um `seek` para **agora** descarta o acumulado. É a saída quando há um milhão de avisos velhos que não servem mais.

> [!nao] Rebobinar sem idempotência
>
> Todos os e-mails da tarde saem de novo, para todos os clientes. Antes do `seek`, tenha certeza de que cada consumidor reconhece o repetido.

> [!dominio]
>
> Antes de publicar uma versão arriscada do consumidor, tire um **snapshot** da assinatura, com `gcloud pubsub snapshots create`. Ele guarda exatamente o que já foi confirmado. Deu errado? O `seek` para o snapshot devolve o estado de antes, sem adivinhar o horário.
