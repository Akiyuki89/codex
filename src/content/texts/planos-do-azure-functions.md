> [!definicao]
>
> O **plano** decide onde a sua função roda, como ela **escala**, quanto **espera** para acordar e como você **paga**. O código é o mesmo.

> [!analogia] Táxi, motorista à disposição ou carro próprio
>
> **Flex** é o táxi: paga a corrida, e às vezes espera ele chegar. Com **always ready**, um táxi já fica na porta. **Premium** é o motorista contratado. **Dedicated** é o seu carro: já está pago, use quanto quiser.

```animacao
taxi-na-porta
```

## Os planos

| | Flex Consumption | Premium | Dedicated | Consumption antigo |
| --- | --- | --- | --- | --- |
| Paga por | Uso | Hora, mínimo de 1 | O plano do App Service | Uso |
| Vai a zero | Sim | Não | Não | Sim |
| Rede privada | **Sim** | Sim | Sim | Não |
| Máximo de instâncias | **1.000** | 100 (Windows), 20 a 100 (Linux) | 10 a 30 | 200 |
| Tempo padrão por execução | 30 min | 30 min | 30 min | 5 min, até 10 |
| Situação | **Recomendado** | Em uso | Em uso | Legado |

> [!atencao] O plano antigo tem data
>
> O Consumption em **Linux** termina em **30 de setembro de 2028** e não recebe versões novas de linguagem: o Node para no 22. Escolha Flex para o que é novo e planeje a mudança do resto.

## Quanto custa

No Flex, cada mês inclui **100 mil GB-segundo** e **250 mil execuções**. Depois, na Brazil South (dez. 2026), são cerca de **US$ 0,000037** por GB-segundo.

Um milhão de execuções de 200 ms, com 2 GB de memória:

| Conta | Valor |
| --- | --- |
| 1.000.000 × 0,2 s × 2 GB | 400.000 GB-s |
| Menos o que é grátis | 300.000 GB-s |
| × US$ 0,000037 | **US$ 11,10** |
| 750 mil execuções × US$ 0,40 por milhão | **US$ 0,30** |

## A espera do primeiro

Depois de um tempo parada, a primeira chamada espera a função **nascer** (*cold start*): em geral, de um a poucos segundos. Para uma fila, tanto faz. Para uma pessoa olhando a tela, não.

```hcl sempre-pronta.tf
always_ready {
  name           = "http" # vale para as funções HTTP
  instance_count = 1
}
```

Outras medidas: pacote menor, menos dependências e abrir conexões **fora** da função, para reaproveitá-las:

```ts src/functions/estoque.ts
import { app } from "@azure/functions";
import { CosmosClient } from "@azure/cosmos";
import { DefaultAzureCredential } from "@azure/identity";

// fora do handler: criado uma vez por instância, e não a cada chamada
const cosmos = new CosmosClient({
  endpoint: process.env.COSMOS_ENDPOINT!,
  aadCredentials: new DefaultAzureCredential(),
});

app.http("estoque", {
  route: "estoque/{sku}",
  handler: async (req) => {
    const sku = req.params.sku!;
    const { resource } = await cosmos.database("loja").container("estoque").item(sku, sku).read();
    return resource ? { jsonBody: resource } : { status: 404 };
  },
});
```

> [!sim] Limite para proteger os outros
>
> A função chega a centenas de instâncias em um minuto. O seu banco aguenta? Use `maximum_instance_count` como freio, pensando no **elo mais fraco**.
