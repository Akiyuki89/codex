> [!definicao]
>
> O `.proto` garante que `quantidade` é um número. **Não** garante que seja maior que zero, nem que veio.

> [!analogia] A caixa do formato certo
>
> O Protobuf é o buraco quadrado: só passa peça quadrada. Mas não olha se a peça está **quebrada**.

## Na mão

```ts
import { z } from "zod";

const CriarPedido = z.object({
  clienteId: z.string().min(1),
  itens: z.array(z.object({ sku: z.string().min(1).max(64), quantidade: z.number().int().min(1).max(999) })).min(1).max(100),
});

function validar<T>(esquema: z.ZodType<T>, dados: unknown): T {
  const r = esquema.safeParse(dados);
  if (r.success) return r.data;

  const metadata = new grpc.Metadata();
  metadata.set("campos", r.error.issues.map((i) => i.path.join(".")).join(","));
  throw Object.assign(new Error("dados inválidos"), { code: grpc.status.INVALID_ARGUMENT, metadata });
}
```

## No contrato

Com o Protovalidate, a regra fica ao lado do campo e vale em **todas** as linguagens:

```proto
import "buf/validate/validate.proto";

message Item {
  string sku = 1 [(buf.validate.field).string = { min_len: 1, max_len: 64 }];
  int32 quantidade = 2 [(buf.validate.field).int32 = { gte: 1, lte: 999 }];
}
```

O contrato só **descreve** a regra. Alguém precisa executá-la: a biblioteca, em um interceptor.

## Formato não é regra de negócio

| Validação | Regra |
| --- | --- |
| Quantidade entre 1 e 999 | Há estoque para isso? |
| `INVALID_ARGUMENT` | `FAILED_PRECONDITION` |
| Na entrada | No domínio |

> [!atencao] Limite as listas
>
> `repeated Item itens` sem teto aceita cem mil itens em uma chamada só. Ponha o máximo, e também o [tamanho da mensagem](/conceitos/tamanho-de-mensagens-no-grpc).
