> [!definicao]
>
> Uma **saga** é um processo dividido em passos, cada um em um serviço. Se um passo falha, os anteriores são **compensados**.

> [!analogia] Organizar uma viagem
>
> Você reserva o hotel, compra a passagem e aluga o carro. Se não há carro, você não volta no tempo: **cancela** a passagem e o hotel. Cada cancelamento é uma ação nova.

## O caminho feliz e o triste

```animacao
saga-que-desfaz
```

| Passo | Publica se deu certo | Publica se falhou | Compensação |
| --- | --- | --- | --- |
| Criar pedido | `pedido.criado` | — | Cancelar o pedido |
| Reservar estoque | `estoque.reservado` | `estoque.insuficiente` | Liberar a reserva |
| Cobrar | `pagamento.aprovado` | `pagamento.recusado` | Estornar |

```ts
await canal.bindQueue("estoque.saga", "pagamentos.eventos", "pagamento.recusado");

await canal.consume("estoque.saga", async (msg) => {
  if (!msg) return;
  const { pedidoId } = JSON.parse(msg.content.toString()).dados;
  await liberarReserva(pedidoId); // repetir não muda nada
  canal.ack(msg);
});
```

## O que não pode faltar

- **Estado:** uma tabela com o passo atual de cada pedido.
- **Prazo:** se o pagamento não responder em 15 minutos, trate como falha.
- **Idempotência:** nos passos **e** nas compensações.

> [!nao] A compensação que falha em silêncio
>
> O cliente pagou, o pedido foi cancelado e o estorno deu erro. Esse caso vai para a [quarentena](/conceitos/limite-de-entregas), com alerta para uma pessoa.

Quem decide o próximo passo pode ser cada serviço ou um coordenador. Veja a comparação em [Sagas](/conceitos/sagas).
