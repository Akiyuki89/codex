> [!definicao]
>
> A **garantia de entrega** diz o que acontece quando algo falha no meio: a mensagem se perde ou se repete?

> [!analogia] Avisar de uma festa
>
> **No máximo uma vez:** você manda o convite e não confere. Alguém pode não receber.
>
> **Pelo menos uma vez:** você insiste até a pessoa responder "recebi". Se a resposta se perder, ela ganha dois convites. Chato, mas ninguém fica de fora.

## As três

| Garantia | Pode perder? | Pode repetir? | Onde usar |
| --- | --- | --- | --- |
| At-most-once | Sim | Não | Métrica, posição do mouse |
| At-least-once | Não | **Sim** | Pedido, pagamento, e-mail |
| Exactly-once | Não | Não | Só dentro de um mesmo sistema |

## Por que "exatamente uma vez" não existe

Processar e confirmar são **duas ações**. O processo pode cair entre elas:

```fluxo
Recebe a mensagem
Cobra o cartão
💥 cai antes do ack
O broker entrega de novo
```

O broker não tem como saber que a cobrança aconteceu. O que se consegue é o **efeito** único: entrega repetida mais [consumidor idempotente](/conceitos/consumidor-idempotente).

## A corrente toda

Para "pelo menos uma vez" valer, os três elos precisam existir:

1. **Publicar** com [confirmação](/conceitos/publisher-confirms).
2. **Guardar** em fila e mensagem [duráveis](/conceitos/durabilidade-no-rabbitmq).
3. **Consumir** com [ack manual](/conceitos/confirmacao-de-mensagens).

> [!nao] Um elo só
>
> Fila durável com `noAck: true` perde mensagens do mesmo jeito: elas são apagadas no instante em que saem.
