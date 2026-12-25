> [!definicao]
>
> Em um sistema **multi-tenant**, vários clientes usam a mesma aplicação. A fila precisa atender todos **sem misturar** os dados nem deixar um atrapalhar o outro.

> [!analogia] O correio do prédio
>
> O prédio tem **uma** portaria, com o número do apartamento em cada carta. Ninguém constrói uma portaria por morador.

## Uma fila por assunto

| Desenho | Resultado |
| --- | --- |
| `emails`, com `tenantId` nos dados | Poucas filas, fácil de operar |
| `emails-cliente-1`, `emails-cliente-2`... | Milhares de filas, workers e conexões |

O prefixo separa **ambientes**, como produção e homologação, e não clientes.

## Validar no worker

```ts
import { z } from "zod";

const Dados = z.object({ tenantId: z.string(), pedidoId: z.string() });

new Worker("emails", async (job) => {
  const { tenantId, pedidoId } = Dados.parse(job.data);
  const pedido = await buscarPedido({ id: pedidoId, tenantId }); // sempre os dois
  if (!pedido) throw new UnrecoverableError("pedido não é deste cliente");
}, { connection });
```

> [!nao] Buscar só pelo id
>
> Um job com o id trocado mandaria o recibo de um cliente para outro. Filtre sempre pelo `tenantId`.

## O vizinho barulhento

Um cliente importa 500 mil registros, e todos os outros esperam atrás dele. Opções:

- **Alimentar aos poucos:** o cliente tem no máximo 100 jobs na fila; ao terminar um, entra outro.
- **Fila separada para volume:** `importacoes` não disputa com `emails`.
- **Prioridade menor** para lotes.
