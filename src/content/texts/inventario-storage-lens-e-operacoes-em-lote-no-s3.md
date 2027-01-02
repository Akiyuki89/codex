> [!definicao]
>
> Um bucket pode ter bilhões de objetos, e aí perguntas comuns ficam difíceis. Três ferramentas do S3 respondem. O **Storage Lens** dá o resumo em gráficos. O **Inventário** (*S3 Inventory*) entrega a lista completa em arquivo. As **Operações em lote** (*Batch Operations*) executam uma ação em todos os objetos de uma lista.

> [!analogia] A contagem de estoque
>
> O dono do atacado olha o **painel na parede**: 70% do galpão é caixa velha. Pede então a **lista completa**, e a recebe no domingo. Risca com a caneta o que deve ir para o depósito barato e entrega a lista à **equipe da noite**. De manhã, tudo foi movido, e há um relatório do que não deu certo. Ninguém andou pelos corredores com uma prancheta.

```animacao
contagem-de-estoque-aws
```

## Por que não um laço?

O `aws s3 ls --recursive` traz mil nomes por pedido, um pedido depois do outro:

```py laco.py
for objetos in (100_000, 10_000_000, 1_000_000_000):
    pedidos = objetos // 1000
    seg = pedidos * 0.15                          # supondo 150 ms por pedido
    tempo = f"{seg:.0f} segundos" if seg < 60 else f"{seg/60:.0f} minutos" if seg < 3600 else f"{seg/3600:.0f} horas"
    print(f"{objetos:>13,} objetos: {pedidos:>9,} pedidos, {tempo}".replace(",", ".").replace(" pedidos.", " pedidos,"))
```

O resultado:

```text saída
      100.000 objetos:       100 pedidos, 15 segundos
   10.000.000 objetos:    10.000 pedidos, 25 minutos
1.000.000.000 objetos: 1.000.000 pedidos, 42 horas
```

Com poucos milhões, tudo bem. Daí em diante, e principalmente se for preciso olhar **cada um**, use as ferramentas abaixo.

## Storage Lens: o resumo

Já existe um painel pronto na sua conta, chamado `default-account-dashboard`, no menu **Storage Lens** do S3. As métricas básicas não custam nada e guardam 14 dias. As avançadas são pagas: 15 meses, detalhe por prefixo e recomendações.

O que procurar na primeira visita:

| Métrica | O que revela |
| --- | --- |
| Bytes de versões não atuais | [versionamento](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3) sem limpeza |
| Bytes de envios incompletos | falta a regra que [aborta envios](/conceitos/upload-em-partes-no-s3) |
| Distribuição por classe | tudo em Standard, inclusive o que ninguém lê |
| Tamanho médio do objeto | abaixo de 128 KB, classes frias não compensam |
| Buckets sem regra de ciclo de vida | onde começar |

Em meia hora dá para achar mais economia aqui do que em semanas de otimização de código.

## Inventário: a lista

```json inventario.json
{
  "Id": "semanal",
  "IsEnabled": true,
  "IncludedObjectVersions": "Current",
  "Schedule": { "Frequency": "Weekly" },
  "OptionalFields": ["Size", "LastModifiedDate", "StorageClass", "EncryptionStatus"],
  "Destination": {
    "S3BucketDestination": {
      "Bucket": "arn:aws:s3:::quitanda-relatorios",
      "Prefix": "inventario",
      "Format": "Parquet"
    }
  }
}
```

```bash
aws s3api put-bucket-inventory-configuration --bucket quitanda-arquivos \
  --id semanal --inventory-configuration file://inventario.json
aws s3api get-bucket-inventory-configuration --bucket quitanda-arquivos --id semanal \
  --query 'InventoryConfiguration.[Id,Schedule.Frequency,IsEnabled]' --output text
```

```text saída
semanal	Weekly	True
```

(De um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que guarda a configuração e não produz a lista.)

A primeira lista leva até **48 horas**. Depois vem todo dia ou todo domingo. O destino precisa estar na mesma região e ter uma política que aceite a gravação pelo S3. Com a lista em Parquet, o [Athena](/conceitos/sql-direto-no-s3) responde em SQL:

```sql
SELECT split_part(key, '/', 1) AS pasta,
       count(*)                AS arquivos,
       sum(size) / 1e9         AS gb
FROM inventario
WHERE storage_class = 'STANDARD'
  AND last_modified_date < current_date - INTERVAL '180' DAY
GROUP BY 1 ORDER BY gb DESC;
```

A lista é uma **fotografia**, com horas ou dias de idade. Quem precisa de algo mais vivo pode ligar o **S3 Metadata**: tabelas Iceberg mantidas pela AWS, com as mudanças quase na hora e um inventário atualizado em até uma hora.

## Operações em lote: a ação

Você entrega três coisas: a **lista**, a **ação** e um **papel** com permissão.

**Um trabalho em lote**

```fluxo
Lista | o inventário, um CSV, ou um filtro que o próprio S3 resolve
Ação | uma só, igual para todos
Confirmação | o S3 conta os objetos e espera o seu sim
Execução | em paralelo, com repetição nas falhas
Relatório | o que deu certo e o que não deu, linha por linha
```

As ações: copiar (o que também troca classe e dono), trocar etiquetas, restaurar do Glacier, aplicar [Object Lock](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3), replicar o que já existia, mudar a criptografia, calcular soma de verificação e **chamar uma Lambda** para cada objeto.

Um exemplo, para rodar na sua conta. Ele restaura os arquivos de uma lista:

```bash
aws s3control create-job --account-id 123456789012 --priority 10 --confirmation-required \
  --role-arn arn:aws:iam::123456789012:role/quitanda-lote \
  --operation '{"S3InitiateRestoreObject": {"ExpirationInDays": 7, "GlacierJobTier": "BULK"}}' \
  --manifest '{
    "Spec": {"Format": "S3BatchOperations_CSV_20180820", "Fields": ["Bucket", "Key"]},
    "Location": {"ObjectArn": "arn:aws:s3:::quitanda-relatorios/lista.csv", "ETag": "…"}
  }' \
  --report '{"Enabled": true, "Bucket": "arn:aws:s3:::quitanda-relatorios",
    "Prefix": "lote", "Format": "Report_CSV_20180820", "ReportScope": "FailedTasksOnly"}'
```

O `lista.csv` é isto, sem cabeçalho, com o nome **codificado** como em um endereço da web:

```py lista.py
from urllib.parse import quote
for chave in ["notas/2021/881.xml", "notas/2021/pão de queijo.xml"]:
    print(f"quitanda-arquivos,{quote(chave, safe='/')}")
```

```text lista.csv
quitanda-arquivos,notas/2021/881.xml
quitanda-arquivos,notas/2021/p%C3%A3o%20de%20queijo.xml
```

Com `--confirmation-required`, o trabalho para em `Suspended` até alguém confirmar. Aproveite para conferir o **total de objetos**: é a sua última chance de perceber que a lista é a errada.

Paga-se por trabalho, por milhão de objetos e pelos pedidos que cada ação faz. Os valores estão na página de preços do S3.

## Qual usar

```ramos
O que você quer?
"Quanto tenho, e onde?" -> Storage Lens
"Quais arquivos são assim?" -> Inventário e Athena
"Mude todos estes, uma vez" -> Operações em lote
"Mude os que envelhecerem, sempre" -> Ciclo de vida
"Apague milhões" -> Ciclo de vida, com prazo de 1 dia
```

O último surpreende. Não existe ação de apagar nas operações em lote, e o [ciclo de vida](/conceitos/classes-de-armazenamento-e-ciclo-de-vida-no-s3) apaga sem cobrar pedidos.

> [!atencao] A conta vem antes da ação
>
> Copiar **200 milhões** de objetos para outra classe são 200 milhões de gravações pagas. Faça a multiplicação com o preço da sua região, e teste com uma lista de **cem** linhas antes de soltar a lista inteira.
