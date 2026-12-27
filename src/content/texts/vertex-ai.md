> [!definicao]
>
> A **Vertex AI** é a plataforma de inteligência artificial do Google Cloud: modelos prontos, treino, publicação e agentes. Em 2026, a documentação passou a chamá-la de **Gemini platform**. O nome antigo continua em comandos, bibliotecas e no dia a dia.

> [!analogia] A oficina de roupas
>
> Você pode **comprar pronto**, levar para **ajustar** a barra, ou **mandar fazer** sob medida. Quase todo mundo resolve com a primeira opção. Sob medida é lindo, caro, e só compensa quando **nada serve**.

```animacao
pronto-ajuste-ou-sob-medida
```

## A escada

Suba um degrau **só** quando o anterior não bastar:

**Do mais simples ao mais caro**

```fluxo
Um modelo pronto com uma boa instrução
O modelo pronto com os seus documentos: RAG
O modelo com ferramentas: um agente
Um ajuste fino com exemplos seus
Um modelo treinado por você
```

## O que é cada parte

| Parte | Para |
| --- | --- |
| [Gemini](/conceitos/gemini-na-vertex-ai) | Texto, imagem, áudio e código, por API |
| **Model Garden** | Escolher entre modelos do Google, de parceiros como o Claude, e abertos |
| [RAG e busca vetorial](/conceitos/rag-no-gcp) | Responder com os seus documentos |
| **Agentes** | Um kit para criar, um lugar para rodar e regras para controlar |
| [Treino e pipelines](/conceitos/mlops-na-vertex-ai) | O ciclo do modelo próprio |

## Por API ou em uma máquina sua

| | API, sem máquina | Endpoint com máquina |
| --- | --- | --- |
| Paga | Por **token** | Por **hora**, usando ou não |
| Prepara | Nada | Tipo de máquina e GPU |
| Quando | Quase sempre | Modelo próprio, aberto ajustado, ou volume enorme e constante |

> [!nao] O endpoint esquecido
>
> Publicar um modelo aberto com GPU para um teste, na sexta. Na segunda, foram 60 horas de GPU **sem um pedido sequer**. Endpoint de teste tem hora para ser desligado, e um orçamento com alerta.

## Modelo próprio sem sair do SQL

Para prever um número ou uma categoria a partir de uma tabela, o BigQuery treina ali mesmo:

```sql
-- quem vai parar de comprar?
CREATE OR REPLACE MODEL vendas.vai_embora
OPTIONS (
  model_type = 'BOOSTED_TREE_CLASSIFIER',
  input_label_cols = ['foi_embora']
) AS
SELECT estado, pedidos_90d, dias_sem_comprar, reclamacoes, foi_embora
FROM vendas.clientes_historico;

SELECT cliente_id, predicted_foi_embora
FROM ML.PREDICT(MODEL vendas.vai_embora, TABLE vendas.clientes_hoje);
```

## Preparar o projeto

```hcl ia.tf
resource "google_project_service" "ia" {
  service = "aiplatform.googleapis.com"
}

resource "google_project_iam_member" "api_ia" {
  project = "loja-prod"
  role    = "roles/aiplatform.user"
  member  = google_service_account.api.member
}
```

> [!atencao] O crédito de boas-vindas
>
> Contas criadas desde 16 de novembro de 2026 **não** podem gastar o crédito de US$ 300 com os modelos do Gemini. Para aprender, veja antes o que está incluído.

> [!dominio]
>
> Antes de escolher o modelo, escreva **cinquenta perguntas com a resposta certa**. Essa planilha simples decide tudo: qual modelo basta, se o RAG ajudou, se a troca de versão piorou. Quem começa sem ela troca de modelo toda semana, por impressão.
