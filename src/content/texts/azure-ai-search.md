> [!definicao]
>
> O **Azure AI Search** é um serviço de busca: você envia documentos, e ele encontra os mais relevantes por **palavra**, por **significado** ou pelos dois. A Microsoft passou a chamá-lo de **Foundry IQ** em parte da documentação.

> [!analogia] Bibliotecário
>
> Você pergunta *"como devolvo um tênis?"*. O livro diz *"política de troca de calçados"*. Quem busca **palavras** não acha. O bibliotecário **entende** a pergunta e abre na página certa.

```animacao
bibliotecario
```

## Três jeitos de achar

| Busca | Acha por | Falha em |
| --- | --- | --- |
| **Texto** | Palavras | *tênis* e *calçado* |
| **Vetorial** | Significado | Códigos: *"erro E-4471"* |
| **Híbrida** | Os dois | Quase nada: é o padrão a usar |

Por cima, o **semantic ranker** relê os melhores resultados e reordena.

## Criar

```hcl busca.tf
resource "azurerm_search_service" "loja" {
  name                         = "srch-loja-prod"
  resource_group_name          = azurerm_resource_group.loja.name
  location                     = azurerm_resource_group.loja.location
  sku                          = "basic"
  replica_count                = 2
  partition_count              = 1
  local_authentication_enabled = false
  semantic_search_sku          = "free"

  identity {
    type = "SystemAssigned"
  }
}

resource "azurerm_role_assignment" "api_busca" {
  scope                = azurerm_search_service.loja.id
  role_definition_name = "Search Index Data Reader"
  principal_id         = azurerm_user_assigned_identity.pedidos.principal_id
}
```

**Réplicas** dão mais consultas e disponibilidade: duas para o SLA de leitura, três para leitura e escrita. **Partições** dão espaço. O preço é réplicas **×** partições. Um Basic, na Brazil South, custa cerca de US$ 97 por mês (dez. 2026).

## Responder com os seus documentos (RAG)

```fluxo
Cortar os documentos em trechos com sentido próprio
Guardar cada trecho com o vetor e a fonte
Chega a pergunta: buscar os 5 melhores trechos
Mandar pergunta e trechos ao modelo
Responder citando a fonte, ou dizer que não sabe
```

```ts buscar.ts
import { DefaultAzureCredential } from "@azure/identity";
import { SearchClient } from "@azure/search-documents";

type Trecho = { id: string; texto: string; fonte: string; grupos: string[]; vetor: number[] };

const busca = new SearchClient<Trecho>("https://srch-loja-prod.search.windows.net", "manuais", new DefaultAzureCredential());

export async function trechosPara(pergunta: string, vetor: number[], gruposDoUsuario: string[]) {
  const grupos = gruposDoUsuario.filter((g) => /^[\w-]+$/.test(g)).join(",");
  const r = await busca.search(pergunta, {
    top: 5,
    select: ["id", "texto", "fonte"],
    // só o que esta pessoa pode ler
    filter: `grupos/any(g: search.in(g, '${grupos}'))`,
    vectorSearchOptions: {
      queries: [{ kind: "vector", vector: vetor, fields: ["vetor"], kNearestNeighborsCount: 50 }],
    },
  });

  const trechos: { texto: string; fonte: string }[] = [];
  for await (const { document } of r.results) trechos.push(document);
  return trechos;
}
```

> [!nao] A IA que contou os salários
>
> O assistente interno leu **todos** os documentos, e qualquer um pergunta. A permissão precisa estar **na busca**. Pedir ao modelo para *"não revelar"* não é controle de acesso.

## O corte decide

| Trecho | Resultado |
| --- | --- |
| Uma frase | Perde o contexto |
| O manual inteiro | Traz ruído e custa caro |
| **Uma seção, com o título junto** | Quase sempre o certo |

> [!sim] Meça antes de trocar de modelo
>
> Monte 50 perguntas reais com a página certa. Conte em quantas ela aparece entre os cinco primeiros. Se a busca não traz a página, **nenhum modelo** vai responder bem.

> [!dominio]
>
> A camada nova, de **recuperação por agentes**, recebe uma pergunta complexa, divide em buscas menores, consulta várias fontes e devolve os trechos com citações. Vale para perguntas compostas, ao custo de mais tempo e mais tokens. Comece pela busca híbrida simples e só suba quando os seus testes mostrarem onde ela falha.
