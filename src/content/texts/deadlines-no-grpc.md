> [!definicao]
>
> **Deadline** é o **horário** até o qual o cliente aceita esperar. Passou dele, a chamada termina com `DEADLINE_EXCEEDED`.

> [!analogia] "Preciso até as 18h"
>
> Se você diz "até as 18h", todo mundo na cadeia sabe quanto falta. Se cada um disser "me dê 1 hora", o último entrega **amanhã**, para alguém que já foi embora.

## Sempre defina

```animacao
tempo-que-sobra
```

```ts
cliente.BuscarPedido({ id }, { deadline: Date.now() + 2_000 }, responder);
```

No teste, um serviço de 1 segundo com prazo de 150 ms:

```text
DEADLINE_EXCEEDED: Deadline exceeded after 0.150s
```

> [!nao] Sem deadline
>
> O padrão é esperar **sem limite**. Um banco travado segura as chamadas, elas seguram memória, e o serviço de cima cai também.

## Passe adiante o que sobrou

```ts
async function CriarPedido(chamada, responder) {
  const deadline = chamada.getDeadline(); // o horário que o cliente definiu
  const estoque = await reservar(chamada.request.itens, { deadline });
  // ...
}
```

No Node, passe também `parent: chamada` nas opções da chamada seguinte: ela herda o prazo **e** o cancelamento.

## O que o servidor deve fazer

Quando o prazo vence, o cliente desiste, mas o **seu código continua**. Confira nos trabalhos longos:

```ts
if (chamada.cancelled) return;
```

> [!atencao] Venceu, mas pode ter acontecido
>
> O servidor pode ter gravado, e só a resposta não chegou. Por isso, repetir uma criação exige [idempotência](/conceitos/idempotencia).

## Qual prazo?

Um pouco acima do tempo dos **99% mais rápidos**. Se 99% respondem em 300 ms, 1 segundo é razoável, e 30 é o mesmo que não ter.
