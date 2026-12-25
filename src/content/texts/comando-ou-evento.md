> [!definicao]
>
> Um **comando** pede uma ação a um responsável. Um **evento** informa um fato, para quem se interessar.

> [!analogia] O chefe e o jornal
>
> "João, envie a proposta" é um **comando**: tem dono, e João pode dizer que não consegue. "A empresa fechou o contrato" é uma **notícia**: quem quiser, reage. O jornal não sabe quem leu.

## Lado a lado

| | Comando | Evento |
| --- | --- | --- |
| Diz | "Faça X" | "X aconteceu" |
| Verbo | `cobrar-pedido` | `pedido.cobrado` |
| Quantos recebem | **Um** | Zero, um ou vários |
| Quem conhece quem | Quem manda conhece quem faz | Ninguém |
| Pode ser recusado? | Sim | Não: já aconteceu |
| No RabbitMQ | `direct` e uma fila | `topic` ou `fanout`, uma fila por serviço |

```ts
// comando: vai para uma fila com um responsável
canal.publish("pagamentos.comandos", "cobrar-pedido", corpo, { persistent: true });

// evento: conta o fato e segue a vida
canal.publish("pagamentos.eventos", "pagamento.pedido.cobrado", corpo, { persistent: true });
```

## Como escolher

```fluxo
Sei exatamente quem precisa fazer? → comando
Só quero contar o que aconteceu? → evento
```

> [!nao] Evento com segunda intenção
>
> `email.precisa.ser.enviado` não é um fato. É uma ordem fantasiada. Chame de `enviar-email`, e o acoplamento fica à vista.
