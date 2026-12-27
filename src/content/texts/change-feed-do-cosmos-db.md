> [!definicao]
>
> O **change feed** é um registro contínuo do que foi **criado ou alterado** em um contêiner, na ordem em que aconteceu em cada partição.

> [!analogia] Fita do caixa
>
> Cada venda sai impressa na fita. A contabilidade lê **depois**, no próprio ritmo, e marca com caneta **até onde leu**. Se sair para o almoço, volta e continua dali.

```animacao
fita-do-caixa
```

## Para que serve

- **Visões prontas:** pedidos são gravados por cliente, mas a loja quer ver **por produto**. A fita alimenta um segundo contêiner com a outra chave.
- **Avisar o mundo:** gravou o pedido, publica no [Service Bus](/conceitos/azure-service-bus). É um [outbox](/conceitos/outbox-e-inbox) sem tabela extra.
- **Alimentar a busca** ou limpar um cache.

## Ler com Functions

```ts src/functions/projetar.ts
import { app, output } from "@azure/functions";

interface Pedido {
  id: string;
  clienteId: string;
  itens: { sku: string; quantidade: number }[];
}

const porProduto = output.cosmosDB({
  connection: "COSMOS",
  databaseName: "loja",
  containerName: "vendas-por-produto",
});

app.cosmosDB("projetarVendas", {
  connection: "COSMOS",
  databaseName: "loja",
  containerName: "pedidos",
  leaseContainerName: "leases", // onde ele marca até onde leu
  createLeaseContainerIfNotExists: false,
  return: porProduto,
  handler: async (documentos: unknown[]) =>
    (documentos as Pedido[]).flatMap((p) =>
      p.itens.map((i) => ({ id: `${p.id}-${i.sku}`, sku: i.sku, quantidade: i.quantidade })),
    ),
});
```

O `id` é montado com o pedido e o produto. Se a mesma mudança chegar **duas vezes**, ela grava por cima do mesmo documento, e o resultado não muda.

## Os dois modos

| | Latest version | All versions and deletes |
| --- | --- | --- |
| Três mudanças rápidas | Aparece só a **última** | Aparecem as três |
| Exclusões | **Não** aparecem | Aparecem |
| Desde quando | Desde sempre | Só na janela do backup contínuo |

> [!atencao] A exclusão invisível
>
> No modo padrão, apagar um pedido **não avisa ninguém**, e a visão por produto fica com um fantasma. O costume é marcar `excluido: true` com um `ttl`: a marca aparece na fita, e o documento some sozinho depois.

> [!atencao] Um erro trava ou perde?
>
> Se a função falha, o lote pode ser **pulado** após as tentativas. Trate o erro por documento e mande o que falhou para uma fila à parte, para não perder nem travar o resto.
