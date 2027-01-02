> [!definicao]
>
> O **Amazon Data Firehose** recebe eventos, **espera juntar** um tanto e grava um arquivo no destino: S3, tabelas Iceberg, Redshift, OpenSearch ou um endereço HTTP. Não há servidor nem programa de leitura para manter. Até 2024 ele se chamava *Kinesis Data Firehose*.

> [!analogia] O malote do condomínio
>
> No prédio da Jandira, ninguém vai ao correio a cada carta. Há um **malote** na portaria. Ele sai quando **enche** ou quando dá **cinco da tarde**, o que vier primeiro. Quem escreve joga a carta e vai embora. E quem recebe ganha um malote só, e não duzentos envelopes soltos pelo chão.

```animacao
malote-do-condominio-aws
```

## Encher ou dar a hora

Dois números mandam em tudo:

- **tamanho**: no S3, de 1 a 128 MiB;
- **tempo**: no S3, até 900 segundos.

O primeiro que estourar fecha o malote. A simulação abaixo usa 5 MiB e 300 segundos, com três ritmos de envio:

```py malote.py
def entregas(kb_por_segundo, limite_mib=5, limite_s=300, total_s=3600):
    arquivos, cheio, inicio = [], 0, 0
    for s in range(1, total_s + 1):
        cheio += kb_por_segundo
        if cheio >= limite_mib * 1024 or s - inicio >= limite_s:
            arquivos.append(cheio); cheio, inicio = 0, s
    return arquivos

for ritmo in (1, 17, 500):
    a = entregas(ritmo)
    print(f"{ritmo:>4} KB/s: {len(a):>3} arquivos por hora, de {a[0]/1024:.1f} MiB")
```

O resultado:

```text saída
   1 KB/s:  12 arquivos por hora, de 0.3 MiB
  17 KB/s:  12 arquivos por hora, de 5.0 MiB
 500 KB/s: 327 arquivos por hora, de 5.4 MiB
```

Com pouco movimento, é o **relógio** que fecha. Com muito, é o **tamanho**. Os arquivos ideais para consulta têm mais de 100 MB. Então, se ninguém precisa do dado em cinco minutos, suba os dois limites: menos arquivos, consulta mais rápida.

## Criar e enviar

```json destino.json
{
  "RoleARN": "arn:aws:iam::123456789012:role/quitanda-firehose",
  "BucketARN": "arn:aws:s3:::quitanda-eventos",
  "Prefix": "pedidos/",
  "BufferingHints": { "SizeInMBs": 64, "IntervalInSeconds": 300 },
  "CompressionFormat": "UNCOMPRESSED"
}
```

```bash
aws firehose create-delivery-stream --delivery-stream-name quitanda-pedidos \
  --delivery-stream-type DirectPut \
  --extended-s3-destination-configuration file://destino.json >/dev/null

aws firehose put-record-batch --delivery-stream-name quitanda-pedidos \
  --cli-binary-format raw-in-base64-out \
  --records '[{"Data":"{\"pedido\":812}"},{"Data":"{\"pedido\":813}"},{"Data":"{\"pedido\":814}"}]' \
  --query FailedPutCount --output text
```

```text saída
0
```

`FailedPutCount` com 0 quer dizer que os três entraram. Olhe **sempre** esse número: a chamada volta com sucesso mesmo quando parte dos registros foi recusada, e só os recusados precisam ser reenviados.

## A surpresa no arquivo

Veja o que chegou ao S3:

```text O arquivo entregue
{"pedido":812}{"pedido":813}{"pedido":814}
```

Os três pedidos viraram **uma linha só**. O Firehose cola um registro no outro, exatamente como vieram. O [Athena](/conceitos/sql-direto-no-s3) espera um JSON por linha e, nesse arquivo, enxergaria um pedido em vez de três.

Há duas correções:

1. Mandar cada registro com `\n` no fim.
2. Ligar **New line delimiter** na configuração do S3.

(O [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) entrega na hora. Na AWS, o arquivo só aparece quando o malote fecha.)

## O que ele faz no caminho

| Recurso | Para quê |
|---|---|
| Transformar com Lambda | limpar, mascarar CPF, descartar o que não serve |
| Converter para Parquet ou ORC | a consulta lê menos: [veja a diferença](/conceitos/particoes-parquet-e-custo-no-athena) |
| Partição dinâmica | separar em pastas por um campo do evento, como a loja |
| Tabelas Iceberg | gravar direto em [tabelas](/conceitos/tabelas-iceberg-no-athena) que aceitam correção |
| Guardar o original | uma cópia crua, para refazer se a transformação errar |

Na partição dinâmica, o limite inicial é de **500 pastas ativas** ao mesmo tempo. Separar por cliente, com 50 mil clientes, estoura: o excesso vai para a pasta de erro.

Se o destino for o Snowflake, saiba que o suporte acaba em 15 de dezembro de 2027.

## Os limites

| O quê | Valor |
|---|---|
| Um registro | 1.000 KiB |
| Um lote | 500 registros ou 4 MiB |
| Entrada direta em São Paulo | 100 mil registros, 1.000 chamadas e 1 MiB por segundo, e sobe sozinha com o uso |
| Destino fora do ar | guarda por até 24 horas |

## Quanto custa

Cobra-se por GB recebido, e **cada registro é arredondado para cima, de 5 em 5 KB**. Evento pequeno paga por espaço vazio:

```py arredonda.py
import math
def cobrado(eventos, bytes_cada):
    real = eventos * bytes_cada / 1024**3
    conta = eventos * math.ceil(bytes_cada / 5120) * 5120 / 1024**3
    return real, conta

for nome, n, b in (("um evento por registro", 100_000_000, 300), ("17 eventos por registro", 100_000_000 // 17, 300 * 17)):
    real, conta = cobrado(n, b)
    print(f"{nome:24} {real:5.1f} GB enviados, {conta:6.1f} GB cobrados")
```

O resultado:

```text saída
um evento por registro    27.9 GB enviados,  476.8 GB cobrados
17 eventos por registro   27.9 GB enviados,   28.0 GB cobrados
```

Os mesmos dados, **dezessete vezes** menos cobrança. Junte vários eventos pequenos em um registro, separados por quebra de linha. O valor do GB está na página do serviço.

> [!atencao] Esperar tempo real dele
>
> O malote espera. Com o S3, são no mínimo alguns instantes, e o normal é de um a cinco minutos. Serve para painel de gestão e para arquivo. Para barrar uma fraude **antes** de o pedido sair, leia o [Kinesis](/conceitos/amazon-kinesis-data-streams) direto.
