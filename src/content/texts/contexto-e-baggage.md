> [!definicao]
>
> **Contexto** é a memória de “em qual span estou agora”. **Baggage** é uma bagagem de pares chave e valor que viaja junto com ele.

> [!analogia] O crachá e a mochila
>
> O **crachá** diz de qual visita você faz parte. Toda porta que você cruza lê o mesmo número.
>
> A **mochila** leva coisas úteis para as próximas salas. Mas qualquer pessoa no caminho pode abri-la.

```animacao
cracha-e-mochila
```

## Dentro do processo

No Node, o contexto atravessa `await`, `setTimeout` e promessas sozinho. Por isso, um span criado dentro de outro já nasce filho, sem você passar nada por parâmetro.

## Entre processos

O contexto vira texto em cabeçalhos HTTP:

```http
traceparent: 00-be701e11227c2315c1cf90e3e097839e-8cb12b6b51d0121d-01
baggage: loja.id=42
```

| Pedaço | Significado |
| --- | --- |
| `00` | Versão do formato |
| `be701e…839e` | O `trace_id`, com 128 bits |
| `8cb12b…121d` | O `span_id` de quem chamou, com 64 bits |
| `01` | Quem chamou decidiu guardar este trace |

## Usando a bagagem

```ts
import { context, propagation } from "@opentelemetry/api";

declare function chamarPagamentos(): Promise<void>;

const bagagem = propagation.createBaggage({
  "loja.id": { value: "42" },
});

const ctx = propagation.setBaggage(context.active(), bagagem);

// Toda chamada HTTP feita aqui dentro leva loja.id=42
await context.with(ctx, () => chamarPagamentos());
```

Do outro lado:

```ts
import { propagation } from "@opentelemetry/api";

const loja = propagation.getActiveBaggage()?.getEntry("loja.id")?.value;
```

> [!atencao] Bagagem não é atributo
>
> O valor viaja, mas não aparece no trace. Para isso, copie com `span.setAttribute` ou use o `BaggageSpanProcessor`, que copia só as chaves que você permitir.

> [!nao] Dados sensíveis na mochila
>
> O cabeçalho segue em **toda** chamada de saída, inclusive para a API de um parceiro. Nada de senha, CPF, e-mail ou token.

> [!atencao] Não confie no que vem de fora
>
> Qualquer pessoa pode mandar `traceparent` e `baggage` inventados. Nunca use bagagem recebida da internet para decidir permissão.
