> [!definicao]
>
> Um **trace quebrado** aparece como dois traces soltos no lugar de um inteiro, ou como um span cujo pai ninguém encontra.

> [!analogia] A corda da escalada
>
> Cada pessoa segura na corda e passa para a de trás. Se uma solta, as de trás continuam andando, só que **em outro grupo**. Procure quem soltou.

```animacao
quem-soltou-a-corda
```

## Três minutos de investigação

1. Pegue um `trace_id` do **primeiro** serviço.
2. Registre o cabeçalho no **segundo**:

```ts
import type { NextFunction, Request, Response } from "express";

export function espiar(req: Request, _res: Response, next: NextFunction) {
  console.log("traceparent:", req.headers.traceparent);
  next();
}
```

3. Compare os dois.

```ramos
O cabeçalho chegou?
Não chegou -> Quem envia não injetou, ou alguém no meio removeu
Chegou, com o mesmo id -> O segundo serviço não está lendo
Chegou, com outro id -> Há um serviço no meio criando trace novo
```

## Causas e consertos

| Causa | Conserto |
| --- | --- |
| Fila sem instrumentação | `inject` ao publicar e `extract` ao consumir |
| Proxy ou gateway remove cabeçalhos | Liberar `traceparent`, `tracestate` e `baggage` |
| CORS bloqueia no navegador | Permitir `traceparent` nos cabeçalhos aceitos |
| Instrumentação carregada depois do app | `--import` na partida, e o hook em módulos ES |
| Formatos diferentes, W3C e B3 | Mesmo `OTEL_PROPAGATORS` em todos |
| Cada serviço amostra por conta | Sampler `parentbased_*` |
| `setTimeout` ou `EventEmitter` fora do contexto | `context.bind` ou um span com link |

> [!atencao] Pai ausente nem sempre é bug
>
> Se o proxy cria o span pai, mas não exporta para o seu backend, os filhos aparecem com “pai não encontrado”. O trace está certo: você só não recebe um dos pedaços.
