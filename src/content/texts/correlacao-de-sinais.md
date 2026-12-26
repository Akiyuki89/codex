> [!definicao]
>
> **Correlacionar** é ter o mesmo identificador nos três sinais. O `trace_id` já faz esse papel, então não é preciso inventar outro número.

> [!analogia] O número do protocolo
>
> Você liga para a operadora e passa o protocolo. O atendente encontra a gravação, o cadastro e o técnico que foi à sua casa. Sem ele, começa tudo de novo.

```animacao
numero-do-protocolo
```

## Log que se pesquisa

```text Difícil de buscar
Erro ao cobrar pedido 8731 do cliente 42: saldo insuficiente
```

```json Fácil de buscar
{
  "level": "error",
  "msg": "cobrança recusada",
  "pedido": 8731,
  "motivo": "saldo_insuficiente",
  "trace_id": "a44c0beac2e9d7cb57b7104e68a0e165"
}
```

No segundo, “todas as cobranças recusadas por saldo” é um filtro, e não uma expressão regular.

## Devolva o número ao cliente

```ts
import { trace } from "@opentelemetry/api";
import type { NextFunction, Request, Response } from "express";

export function erroFinal(_e: Error, _req: Request, res: Response, _n: NextFunction) {
  res.status(500).json({
    erro: "Não foi possível concluir",
    protocolo: trace.getActiveSpan()?.spanContext().traceId,
  });
}
```

O usuário manda o protocolo, e você cai direto na requisição dele. O número não revela nada de sensível.

## As três pontes

| De | Para | Como |
| --- | --- | --- |
| Métrica | Trace | Exemplar |
| Trace | Log | Filtro por `trace_id` |
| Log | Trace | Campo derivado no Grafana |

> [!atencao] Já tenho um X-Request-Id
>
> Pode manter, principalmente se parceiros usam. Coloque-o como **atributo do span**, e os dois mundos ficam ligados.
