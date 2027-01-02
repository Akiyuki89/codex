> [!definicao]
>
> O **S3 Vectors** é um tipo de bucket que guarda **vetores** e encontra os mais parecidos com um que você envia. Um vetor é uma lista de números que resume o **significado** de um texto ou de uma imagem. É a peça por trás de "procure por assunto" e dos assistentes que respondem com base nos seus documentos.

> [!analogia] A prateleira por sabor
>
> Em uma loja de geleias em ordem **alfabética**, quem gosta de morango anda até o M e sai. Em outra, elas ficam por **sabor**: morango ao lado de framboesa e amora, limão lá na outra ponta. O cliente aponta uma e diz "quero **parecidas com esta**". O vendedor olha em volta dela, sem ler rótulo nenhum.

```animacao
prateleira-por-sabor-aws
```

## De onde vêm os números

Um modelo de [embeddings](/conceitos/embeddings) lê o texto e devolve centenas de números. Textos de assunto próximo ganham números próximos. O S3 Vectors **não** faz essa parte: você chama o modelo, por exemplo pelo [Bedrock](/conceitos/modelos-por-api-no-bedrock), e guarda o resultado.

Para caber na página, aqui cada produto tem só três números, inventados à mão: o quanto ele é **doce**, **ácido** e **de limpeza**. Um modelo de verdade usa de 500 a 2.000, sem nome.

## Criar e gravar

```bash cria.sh
aws s3vectors create-vector-bucket --vector-bucket-name quitanda-busca
aws s3vectors create-index --vector-bucket-name quitanda-busca --index-name produtos \
  --data-type float32 --dimension 3 --distance-metric cosine

aws s3vectors put-vectors --vector-bucket-name quitanda-busca --index-name produtos --vectors '[
  {"key": "geleia-morango", "data": {"float32": [0.9, 0.3, 0.0]}, "metadata": {"preco": 18}},
  {"key": "geleia-amora",   "data": {"float32": [0.8, 0.4, 0.0]}, "metadata": {"preco": 24}},
  {"key": "suco-limao",     "data": {"float32": [0.2, 0.9, 0.0]}, "metadata": {"preco": 9}},
  {"key": "detergente",     "data": {"float32": [0.0, 0.2, 0.9]}, "metadata": {"preco": 4}}
]'

aws s3vectors list-vectors --vector-bucket-name quitanda-busca --index-name produtos \
  --return-metadata --query 'vectors[].[key,metadata.preco]' --output text
```

```text saída
geleia-morango	18
geleia-amora	24
suco-limao	9
detergente	4
```

(De um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que guarda os vetores e não faz a busca.)

**Dimensão**, **métrica** e **campos sem filtro** não mudam depois. Trocou de modelo, criou outro índice.

## Perguntar

Na sua conta, a pergunta é esta. O vetor enviado é o da frase que o cliente digitou:

```bash
aws s3vectors query-vectors --vector-bucket-name quitanda-busca --index-name produtos \
  --query-vector '{"float32": [0.9, 0.2, 0.0]}' --top-k 2 \
  --filter '{"preco": {"$lt": 20}}' --return-distance --return-metadata
```

O que o serviço calcula dá para refazer em poucas linhas. Aqui, com os vetores lidos de volta do bucket:

```py busca.py
import boto3
from math import sqrt

s3v = boto3.client("s3vectors")
guardados = s3v.list_vectors(vectorBucketName="quitanda-busca", indexName="produtos",
                             returnData=True, returnMetadata=True)["vectors"]

def distancia(a, b):                                   # cosseno: 0 é igual, 1 não tem nada a ver
    escalar = sum(x * y for x, y in zip(a, b))
    return 1 - escalar / (sqrt(sum(x * x for x in a)) * sqrt(sum(y * y for y in b)))

pergunta = [0.9, 0.2, 0.0]                             # "algo docinho para o pão"
for v in sorted(guardados, key=lambda v: distancia(pergunta, v["data"]["float32"])):
    d = distancia(pergunta, v["data"]["float32"])
    print(f"{v['key']:<15} R$ {v['metadata']['preco']:>2.0f}   distância {d:.3f}".replace(".", ","))
```

O resultado:

```text saída
geleia-morango  R$ 18   distância 0,005
geleia-amora    R$ 24   distância 0,030
suco-limao      R$  9   distância 0,576
detergente      R$  4   distância 0,953
```

As geleias vieram primeiro, e ninguém procurou a palavra "geleia". O filtro por preço, no pedido à AWS, tiraria a de amora.

Com quatro produtos, comparar todos é instantâneo. Com cem milhões, não é. O serviço usa atalhos que olham só a vizinhança certa, e por isso a resposta é **aproximada**: às vezes um dos dez melhores fica de fora.

## Os limites

| | |
| --- | --- |
| Vetores por índice | até 2 bilhões |
| Dimensões | de 1 a 4.096 |
| Gravação | até 2.500 vetores por segundo, por índice |
| Por pedido de gravação | até 500 vetores |
| Consultas | centenas por segundo, por índice |
| Tempo de resposta | perto de 100 ms se é frequente; até 1 segundo se é rara |

Existe em São Paulo. Uma gravação aparece na busca **na hora**. Índices do modo novo (*enhanced*) também fazem busca por **palavra exata** e a mista, que junta as duas. Isso salva quem procura um código como `SKU-4471`, em que significado não ajuda.

## Qual banco de vetores?

```ramos
Como é o seu caso?
Assistente interno, algumas perguntas por minuto -> S3 Vectors
Já uso PostgreSQL, com até alguns milhões de vetores -> pgvector, no mesmo banco
Busca do site, milhares por segundo, com filtros e facetas -> OpenSearch
Quero o pacote pronto, de documento a resposta -> Knowledge Bases do Bedrock, com S3 Vectors por baixo
```

As [Knowledge Bases](/conceitos/knowledge-bases-rag-gerenciado-no-bedrock) aceitam o S3 Vectors como depósito, e é o arranjo mais barato para começar. O OpenSearch também sabe usá-lo para os vetores pouco consultados.

Paga-se por GB guardado, por GB gravado e por consulta, e a consulta pesa conforme o tamanho do índice. Não há mínimo mensal. Os valores estão na página de preços do S3.

## Três cuidados

- **Um índice por cliente** em sistema com vários clientes. Separa os dados, facilita apagar e deixa a busca mais rápida.
- **Guarde o texto original** em um campo sem filtro. Sem ele, você recebe só a chave e precisa buscar o resto em outro lugar.
- **O mesmo modelo** para gravar e para perguntar. Números de modelos diferentes não se comparam, e nenhum erro avisa.

> [!atencao] Apagar o documento não apaga o vetor
>
> O vetor e o texto guardado junto são **cópias** do conteúdo. Se um cliente pede a exclusão dos dados, ou um contrato sai do ar, apague os dois lugares. Ligue as duas coisas desde o início, com um [evento do bucket](/conceitos/replicacao-e-eventos-do-s3) que remove o vetor quando o arquivo é apagado.
