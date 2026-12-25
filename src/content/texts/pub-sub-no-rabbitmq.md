> [!definicao]
>
> Em **publish/subscribe**, quem publica fala uma vez, e **cada assinante** recebe a sua cópia.

> [!analogia] A assinatura da revista
>
> A editora imprime uma edição. Cada assinante recebe **a sua**, na própria caixa de correio. Se você viajar, a sua fica esperando, e ninguém mais percebe.

## Uma fila por serviço

```animacao
cada-servico-sua-fila
```

```ts
// no serviço de estoque
await canal.assertQueue("estoque.pedido-criado", fila);
await canal.bindQueue("estoque.pedido-criado", "vendas.eventos", "vendas.pedido.criado");

// no serviço de e-mail
await canal.assertQueue("email.pedidos", fila);
await canal.bindQueue("email.pedidos", "vendas.eventos", "vendas.pedido.*");
```

Quem publica não muda **nada** quando chega um assinante novo.

## Por que filas separadas

| Situação | O que acontece |
| --- | --- |
| O e-mail caiu | A fila dele cresce; o estoque segue normal |
| O estoque teve um bug | Reprocessa a fila dele, sem reenviar e-mails |
| O e-mail tem 3 instâncias | As três dividem **uma** fila, e cada pedido gera um e-mail |

> [!nao] Dois serviços na mesma fila
>
> Cada um fica com metade dos eventos. Parece funcionar em teste, com uma mensagem só.

> [!atencao] Quem chega depois não vê o passado
>
> A fila recebe a partir do momento em que foi ligada. Para ler o histórico, use uma [stream](/conceitos/tipos-de-fila).
