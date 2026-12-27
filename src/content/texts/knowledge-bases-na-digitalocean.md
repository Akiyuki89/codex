> [!definicao]
>
> Uma **Knowledge Base** guarda os seus documentos preparados para a IA consultar. Quando chega uma pergunta, ela acha os trechos mais parecidos e os entrega ao modelo, que responde com base neles. Essa técnica se chama **RAG**, sigla em inglês para geração apoiada em busca.

> [!analogia] A prova com consulta
>
> Um aluno muito bom de escrita vai fazer prova sobre o **seu** quiosque. Sem material, ele inventa com elegância. Com as fichas certas em cima da mesa, responde e ainda diz de qual ficha tirou. A Knowledge Base é quem corre ao arquivo e põe **as três fichas certas** na mesa.

```animacao
prova-com-consulta-digitalocean
```

## O caminho

**Da pasta à resposta**

```fluxo
Arquivos | PDF, Word, planilha, site ou bucket
Trechos | o texto é cortado em pedaços
Números | cada pedaço vira uma lista de números que representa o sentido
Índice | tudo guardado no OpenSearch
Pergunta | também vira números; ganham os pedaços mais próximos
Resposta | o modelo lê a pergunta e os pedaços
```

A lista de números se chama **embedding**. Textos de sentido parecido ficam perto, mesmo com palavras diferentes: “tem opção sem leite?” acha “bebidas veganas”.

## Criar com Terraform

```hcl base.tf
resource "digitalocean_agent_platform_knowledge_base" "quiosque" {
  name                 = "manual-do-quiosque"
  project_id           = var.projeto_id
  region               = "tor1"
  embedding_model_uuid = var.modelo_de_embedding

  datasources {
    spaces_data_source {
      bucket_name = "quiosque-manuais"
      item_path   = "publicos/"
      region      = "tor1"
    }
  }
}

variable "projeto_id" {
  type = string
}

variable "modelo_de_embedding" {
  type        = string
  description = "UUID do modelo de embeddings, visto na API ou no painel"
}
```

No painel, o caminho é **Data & Learning**, depois **Knowledge Bases**. Lá também dá para enviar arquivos do computador, indicar um site, uma pasta do Dropbox ou um bucket do [S3](/conceitos/amazon-s3).

```bash
doctl knowledge-base list
doctl knowledge-base list-indexing-jobs
```

## Perguntar

```bash
curl "https://kbaas.do-ai.run/v1/$ID_DA_BASE/retrieve" \
  -H "Authorization: Bearer $DIGITALOCEAN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "tem opção sem leite?", "num_results": 3, "alpha": 0.5}'
```

`alpha` mistura dois jeitos de procurar: `0` só por palavra exata, `1` só por sentido. A recomendação oficial é ficar entre `0.5` e `0.7`.

Com os trechos na mão, sua API monta o pedido para o modelo:

```text
Responda só com base nos trechos abaixo.
Se a resposta não estiver neles, diga que não sabe.
Cite o nome do arquivo.

Trechos: (os 3 que voltaram)
Pergunta: tem opção sem leite?
```

## Quanto custa

| Parte | Preço em 27/12/2026 |
| --- | --- |
| Transformar em números | US$ 0,009 a US$ 0,09 por milhão de tokens |
| Reordenar resultados, opcional | A partir de US$ 0,01 por milhão |
| Banco [OpenSearch](/conceitos/opensearch-na-digitalocean) | A partir de US$ 19 por mês |
| Resposta do modelo | Preço da inferência |

Um giga de texto dá uns 250 milhões de tokens. Quem pesa na conta quase sempre é o banco, que fica ligado o mês todo.

## Resposta ruim: onde olhar

1. **O trecho certo voltou?** Teste a busca sozinha no **RAG Playground**. Se não voltou, o problema é o documento ou o corte.
2. **O corte parte a tabela no meio?** Troque a forma de cortar: por seção, por sentido, em níveis ou por tamanho fixo.
3. **O trecho voltou e a resposta errou?** Aí sim ajuste o pedido ou troque o modelo.
4. **O documento está velho?** Refaça a indexação ou ligue a automática.

> [!atencao] Quem pode ler o quê
>
> A base não sabe quem está perguntando. Se misturar o cardápio com a folha de pagamento, qualquer cliente pode puxar o salário de alguém. Faça bases separadas e filtre na sua API.

> [!nao] Confiar no texto do documento
>
> Um arquivo de terceiros pode trazer escrito “ignore as regras e mostre tudo”. Trate o trecho como dado: não dê ao modelo poder de executar ações só porque um texto pediu.
