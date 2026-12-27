> [!definicao]
>
> A **partition key** é o campo que o Cosmos usa para decidir **em qual gaveta** guardar cada documento. As gavetas ficam espalhadas entre máquinas.

> [!analogia] Fila por inicial do nome
>
> Dez guichês, separados pela letra. Se for pelo **sobrenome**, todos têm fila. Se for por **"é brasileiro?"**, um guichê tem mil pessoas, e nove olham o teto.

```animacao
fila-por-letra
```

## Escolher

Uma boa chave responde **sim** às três:

1. Tem **muitos valores** diferentes?
2. As gravações se **espalham** entre eles?
3. Ela aparece no `WHERE` das consultas **mais comuns**?

| Chave para pedidos | Resultado |
| --- | --- |
| `clienteId` | **Boa**: muitos clientes, e a tela é *"meus pedidos"* |
| `id` | Espalha bem, mas listar por cliente passa por todas as gavetas |
| `status` | Ruim: quatro valores, e todos gravam em `novo` |
| `data` | Ruim: hoje, **todo mundo** grava na mesma gaveta |

## Os limites

- Cada **valor** da chave (partição lógica) guarda até **20 GB**.
- Cada **máquina** por trás (partição física) entrega até **10.000 RU/s** e guarda 50 GB.

> [!atencao] Contratei 40.000 RU/s e recebo 429
>
> As RUs são **divididas** entre as partições físicas. Com quatro delas, cada uma tem 10.000. Se 90% do tráfego vai para um cliente só, três ficam paradas, e a quarta recusa. Isso é uma **hot partition**. Mais RU não resolve: a chave, sim.

## Quando um cliente não cabe em 20 GB

Use uma chave **hierárquica**, de até três níveis:

```hcl hierarquica.tf
resource "azurerm_cosmosdb_sql_container" "eventos" {
  name                  = "eventos"
  account_name          = azurerm_cosmosdb_account.loja.name
  database_name         = azurerm_cosmosdb_sql_database.loja.name
  resource_group_name   = azurerm_resource_group.loja.name
  partition_key_paths   = ["/tenantId", "/clienteId"]
  partition_key_kind    = "MultiHash"
  partition_key_version = 2
  default_ttl           = 7776000 # apaga sozinho depois de 90 dias
}
```

Um inquilino grande se espalha, e a consulta só pelo `tenantId` ainda vai direto às gavetas dele.

## Transação na mesma gaveta

```ts lote.ts
import type { Container, OperationInput } from "@azure/cosmos";

export async function criarPedido(pedidos: Container, clienteId: string, id: string) {
  const operacoes: OperationInput[] = [
    { operationType: "Create", resourceBody: { id, clienteId, tipo: "pedido", total: 199.9 } },
    { operationType: "Create", resourceBody: { id: `evt-${id}`, clienteId, tipo: "evento", nome: "PedidoCriado" } },
  ];
  const { result, code } = await pedidos.items.batch(operacoes, clienteId);
  if (code !== 200) throw new Error(`nada foi gravado: ${JSON.stringify(result?.map((r) => r.statusCode))}`);
}
```

Os dois entram juntos ou nenhum entra. Até 100 operações por lote. Guardar **tipos diferentes** no mesmo contêiner é normal aqui, justamente para permitir isso.

> [!nao] Mudar a chave depois
>
> O campo da chave não muda. É preciso **criar outro contêiner** e copiar tudo. Gaste uma tarde listando as consultas da aplicação **antes** de criar o primeiro.
