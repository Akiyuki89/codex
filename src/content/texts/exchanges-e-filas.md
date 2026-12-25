> [!definicao]
>
> A **exchange** recebe a mensagem e decide para quais **filas** ela vai. A decisão usa os **bindings** (as ligações) e a **routing key** (a etiqueta).

> [!analogia] A mesa de triagem
>
> O pacote chega com uma **etiqueta**: "SP-capital". Na parede, há as regras: "SP-capital vai para a esteira 3". A mesa não guarda nada. Ela só lê e encaminha.

## O caminho da mensagem

```animacao
exchange-distribui
```

```fluxo
Producer publica com a routing key
A exchange compara com os bindings
Uma cópia vai para cada fila que combina
Um consumer de cada fila processa
```

```ts
await canal.assertExchange("pedidos.eventos", "topic", { durable: true });
await canal.assertQueue("estoque", { durable: true, arguments: { "x-queue-type": "quorum" } });
await canal.bindQueue("estoque", "pedidos.eventos", "pedido.criado");

canal.publish("pedidos.eventos", "pedido.criado", Buffer.from(JSON.stringify(evento)), { persistent: true });
```

## Fila ou cópia?

| Desenho | O que acontece |
| --- | --- |
| 1 fila com 3 consumers | Eles **dividem** as mensagens |
| 3 filas ligadas à exchange | Cada fila recebe **todas** |

Essa é a diferença entre dividir trabalho e avisar vários sistemas.

## E o sendToQueue?

Parece ir direto para a fila, mas usa a **exchange padrão**, de nome vazio. Toda fila nasce ligada a ela, com o próprio nome como etiqueta.

> [!nao] Etiqueta que ninguém espera
>
> Sem binding compatível, a mensagem **some**, e o broker ainda confirma o recebimento. Use [`mandatory`](/conceitos/publisher-confirms) para ser avisado.
