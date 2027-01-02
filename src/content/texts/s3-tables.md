> [!definicao]
>
> O **S3 Tables** é um tipo de bucket do S3 que guarda **tabelas**, e não arquivos soltos. Elas usam o formato aberto **Apache Iceberg**, e você as consulta em SQL pelo [Athena](/conceitos/sql-direto-no-s3), pelo Redshift ou pelo Spark. A AWS cuida da faxina que esse formato exige.

> [!analogia] O fichário com arquivista
>
> Guardar fichas em caixas é barato, e em um mês há dez mil papeizinhos fora de ordem. Achar "vendas de março" vira uma tarde. Agora imagine as mesmas caixas com um **arquivista**: toda noite ele junta os papeizinhos em pastas, põe em ordem e joga fora os rascunhos vencidos. Você só pergunta. Quem entrega as fichas nem sabe que ele existe.

```animacao
fichario-com-arquivista-aws
```

## O que é Iceberg, em três linhas

Uma tabela no S3 é um monte de arquivos Parquet. O **Iceberg** acrescenta um índice que diz quais arquivos formam a tabela **agora**. Isso dá o que o arquivo solto não tem: apagar e corrigir linhas, mudar colunas, gravar tudo ou nada, e ver a tabela como estava ontem. Os detalhes estão em [tabelas Iceberg no Athena](/conceitos/tabelas-iceberg-no-athena).

O preço disso é faxina. Cada gravação cria arquivos pequenos e uma nova "foto" da tabela:

```py faxina.py
dias, por_hora, kb = 30, 60, 200                     # um lote por minuto, 200 KB cada
arquivos = dias * 24 * por_hora
total_mb = arquivos * kb / 1000
print(f"sem faxina: {arquivos:,} arquivos de {kb} KB".replace(",", "."))
print(f"com faxina: {-(-total_mb // 512):.0f} arquivos de até 512 MB, com os mesmos {total_mb/1000:.1f} GB".replace(".", ","))
```

```text Um mês de vendas gravadas a cada minuto
sem faxina: 43.200 arquivos de 200 KB
com faxina: 17 arquivos de até 512 MB, com os mesmos 8,6 GB
```

Uma consulta abre cada arquivo que toca. Abrir 43 mil é lento e paga 43 mil pedidos. Em um bucket comum, **você** agenda essa junção. Aqui ela vem ligada.

## O que é feito sozinho

| Tarefa | O padrão |
| --- | --- |
| Juntar arquivos (*compaction*) | até 512 MB cada; ajustável de 64 a 512 |
| Apagar fotos antigas (*snapshots*) | guarda ao menos 1; vence em 120 horas |
| Remover arquivos sem dono | os que nenhuma foto usa mais |

O segundo merece atenção: a "viagem no tempo" alcança **cinco dias**, a não ser que você mude. E o que a faxina remove não volta.

## Criar e consultar

Para rodar na sua conta. Os emuladores deste guia não cobrem o serviço:

```json tabela.json
{
  "tableBucketARN": "arn:aws:s3tables:sa-east-1:123456789012:bucket/quitanda-analise",
  "namespace": "loja",
  "name": "vendas",
  "format": "ICEBERG",
  "metadata": {
    "iceberg": {
      "schema": {
        "fields": [
          { "name": "pedido",  "type": "long", "required": true },
          { "name": "produto", "type": "string" },
          { "name": "valor",   "type": "decimal(10,2)" },
          { "name": "quando",  "type": "timestamptz" }
        ]
      }
    }
  }
}
```

```bash
aws s3tables create-table-bucket --name quitanda-analise
aws s3tables create-namespace --namespace loja \
  --table-bucket-arn arn:aws:s3tables:sa-east-1:123456789012:bucket/quitanda-analise
aws s3tables create-table --cli-input-json file://tabela.json
```

Use **só minúsculas** nos nomes de tabelas e colunas: com maiúsculas, o Athena não enxerga a tabela.

No Athena, a tabela aparece em um catálogo próprio:

```sql
INSERT INTO "s3tablescatalog/quitanda-analise"."loja"."vendas"
VALUES (881, 'banana', DECIMAL '5.90', current_timestamp);

SELECT produto, sum(valor) AS total
FROM "s3tablescatalog/quitanda-analise"."loja"."vendas"
GROUP BY produto ORDER BY total DESC;
```

Criado pelo **console**, o bucket já se liga ao catálogo do Glue. Pela linha de comando, essa ligação é um passo à parte, e é por isso que muita gente não vê a tabela no Athena.

## Como os dados entram

```ramos
De onde vêm?
Já estão em Parquet ou CSV no S3 -> INSERT INTO ... SELECT, no Athena
Chegam sem parar -> Firehose, que grava direto na tabela
Um programa meu tem as linhas -> PutRows, até 100 mil linhas por pedido
Tabela Hive antiga no Glue -> A migração gerenciada do S3
Transformação pesada -> Spark, no Glue ou no EMR
```

## Permissões

A tabela é um recurso com endereço (ARN). Dá para liberar **uma tabela** para o financeiro, com `s3tables:GetTableData`, e nada mais. As ações começam com `s3tables:`, e por isso uma política antiga com `s3:*` **não** dá acesso a elas. O bloqueio de acesso público vem sempre ligado e não se desliga.

Para esconder colunas ou linhas, entra o [Lake Formation](/conceitos/permissoes-por-tabela-e-coluna-no-lake-formation).

## Vale a pena?

| | S3 Tables | Iceberg em bucket comum |
| --- | --- | --- |
| Faxina | inclusa na operação, cobrada à parte | você agenda e paga a execução |
| Preço por GB | próprio, com Intelligent-Tiering opcional | o do S3, em qualquer classe |
| Ver os arquivos por dentro | não | sim |
| Quem consulta | o que fala Iceberg | o que fala Iceberg |

Comece por ele em um projeto novo com **gravação frequente**. Se a tabela é carregada uma vez por mês e nunca muda, Parquet em bucket comum é mais barato e não precisa de arquivista. O custo tem quatro partes: guardar, pedidos, objetos vigiados e dados juntados na faxina. Veja a página de preços do S3 para São Paulo.

> [!atencao] Parece banco, e não é
>
> Uma consulta leva **segundos** e cobra pelo que lê. Ligar a tela do cliente aqui dá uma loja lenta e uma conta imprevisível. O pedido nasce no [banco da aplicação](/conceitos/criar-um-banco-gerenciado-no-rds). O S3 Tables recebe a cópia, para responder perguntas sobre milhões de pedidos.
