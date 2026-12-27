> [!definicao]
>
> O **Microsoft Foundry** é a plataforma de IA do Azure: um catálogo de modelos (OpenAI, Anthropic, Meta, Mistral e outros), agentes, avaliação e controles.

> [!analogia] Agência de especialistas
>
> Você não contrata um tradutor, um redator e um analista. Liga para a **agência**, diz do que precisa e paga pelo que usou. Trocar de especialista não muda o telefone.

O nome mudou várias vezes: Azure OpenAI Service, Azure AI Studio, Azure AI Foundry e, agora, **Microsoft Foundry**.

```animacao
agencia-de-especialistas
```

## Criar

```hcl foundry.tf
variable "modelo" {
  type        = object({ nome = string, versao = string })
  description = "Consulte a lista da sua região: ela muda todo mês"
}

resource "azurerm_cognitive_account" "ia" {
  name                       = "aif-loja-prod"
  resource_group_name        = azurerm_resource_group.loja.name
  location                   = "eastus2"
  kind                       = "AIServices"
  sku_name                   = "S0"
  custom_subdomain_name      = "aif-loja-prod"
  local_auth_enabled         = false # sem chaves
  project_management_enabled = true

  identity {
    type = "SystemAssigned"
  }
}

resource "azurerm_cognitive_deployment" "conversa" {
  name                   = "conversa" # o código usa este nome
  cognitive_account_id   = azurerm_cognitive_account.ia.id
  version_upgrade_option = "NoAutoUpgrade"

  model {
    format  = "OpenAI"
    name    = var.modelo.nome
    version = var.modelo.versao
  }

  sku {
    name     = "GlobalStandard"
    capacity = 50
  }
}

resource "azurerm_role_assignment" "api_usa_ia" {
  scope                = azurerm_cognitive_account.ia.id
  role_definition_name = "Cognitive Services User"
  principal_id         = azurerm_user_assigned_identity.pedidos.principal_id
}
```

> [!sim] Dê um nome de função
>
> A implantação se chama `conversa`, e não o nome do modelo. Quando ele for aposentado (e será), você troca **aqui**, e o código não muda.

## Usar

```ts resumir.ts
import { DefaultAzureCredential, getBearerTokenProvider } from "@azure/identity";
import OpenAI from "openai";

const cliente = new OpenAI({
  baseURL: "https://aif-loja-prod.openai.azure.com/openai/v1/",
  apiKey: getBearerTokenProvider(new DefaultAzureCredential(), "https://ai.azure.com/.default"),
  maxRetries: 4,
  timeout: 30_000,
});

export async function resumir(avaliacoes: string[]) {
  const r = await cliente.responses.create({
    model: "conversa",
    instructions: "Resuma as avaliações em três frases, em português. Não invente nada que não esteja nelas.",
    input: avaliacoes.join("\n---\n"),
    max_output_tokens: 1_000,
  });
  console.log("tokens", r.usage?.input_tokens, r.usage?.output_tokens);
  return r.output_text;
}
```

## Onde o dado é processado?

| Tipo | Processa em | Use quando |
| --- | --- | --- |
| **Global Standard** | Qualquer região do Azure | Padrão: mais barato, modelos novos |
| **Data Zone** | EUA, União Europeia ou Ásia-Pacífico | A lei pede uma zona |
| **Standard** | A geografia escolhida | O dado não pode sair dali |
| **Provisioned** | Conforme a variante | Volume alto e constante |
| **Batch** | Conforme a variante | Pode esperar 24 h, por **metade** do preço |

> [!atencao] Nem todo modelo está no Brasil
>
> A oferta na Brazil South é menor e chega depois. Se o dado **precisa** ficar no país, confira a tabela da região **antes** de desenhar o produto.

## Agentes

Um **agente** é um modelo com instruções e **ferramentas**: buscar um pedido, abrir um chamado. O serviço oferece dois caminhos: o agente **declarado** na plataforma, sem código para hospedar, e o **hospedado**, em que você envia um contêiner com o seu.

> [!nao] Ferramenta sem limite
>
> Dar ao agente uma função `executarSql(texto)` é entregar o banco a quem escrever a mensagem mais esperta. Dê ações **pequenas**, com a permissão **do usuário**, e peça confirmação antes de gastar ou apagar.

## A conta

Você paga por **token**, de entrada e de saída. Corte o que manda, limite a saída, use um modelo **menor** para tarefas simples e registre o consumo por funcionalidade.
