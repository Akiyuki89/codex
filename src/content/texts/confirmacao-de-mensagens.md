> [!definicao]
>
> O **ack** (acknowledgement) é o consumidor dizendo ao broker: "terminei, pode apagar". Até lá, a mensagem fica **reservada**.

> [!analogia] A assinatura na entrega
>
> O pacote só sai do sistema quando o cliente **assina**. Se o entregador assinar antes de sair do galpão e o caminhão quebrar, ninguém vai procurar o pacote.

## As respostas

```animacao
ack-so-no-fim
```

| Resposta | Significa | O que acontece |
| --- | --- | --- |
| `ack(msg)` | Deu certo | Apagada |
| `nack(msg, false, false)` | Falhou, não devolva | Vai para a [fila de mortos](/conceitos/dead-letter-queue), ou some |
| `reject(msg, true)` | Falhou, tente de novo | Volta e **conta** como falha |
| `nack(msg, false, true)` | Devolvo, sem culpa | Volta, e **não conta** (desde a 4.3) |
| Caiu sem responder | — | Volta sozinha |

O segundo parâmetro do `nack` é `allUpTo`: com `true`, vale para todas as anteriores.

## Ack depois do efeito

```ts
await canal.consume("estoque", async (msg) => {
  if (!msg) return;
  try {
    await reservarEstoque(JSON.parse(msg.content.toString()));
    canal.ack(msg);
  } catch (erro) {
    canal.reject(msg, ehPassageiro(erro)); // true devolve, false descarta
  }
});
```

> [!nao] Confirmar ao receber
>
> Com `ack` na primeira linha ou `noAck: true`, uma queda no meio **perde** a mensagem.

> [!nao] Devolver sem espera
>
> A mensagem volta, falha e volta de novo, milhares de vezes por minuto. Use [retry com atraso](/conceitos/retry-no-rabbitmq).

> [!atencao] Confirme no mesmo canal
>
> O `ack` precisa sair pelo canal que entregou. Se ele fechou, a mensagem já voltou para a fila, e o `ack` atrasado causa erro.
