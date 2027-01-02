> [!definicao]
>
> A **replicação** copia cada objeto novo para outro bucket, em outra região ou outra conta. As **notificações de evento** avisam quando algo acontece no bucket, e uma Lambda, uma fila ou o EventBridge reage. As duas tiram do seu programa a obrigação de ficar olhando o bucket.

> [!analogia] A vitrine da filial
>
> Toda vez que a Jandira põe um cartaz novo na vitrine, um funcionário faz uma **cópia e leva à filial**. Ele leva os cartazes de hoje em diante, e não os que já estavam lá. Na porta há também um **sininho**: toda entrega o faz tocar, e quem está no estoque sai para guardar. Se o estoquista, ao guardar, **esbarra no sininho**, passa o dia correndo.

```animacao
vitrine-da-filial-aws
```

## Eventos

```ramos
Para onde mandar o aviso?
Um programa só, rápido -> Lambda direto
Muitos arquivos de uma vez -> Fila SQS, e a Lambda lê da fila
Vários interessados no mesmo arquivo -> EventBridge, ou SNS
Filtrar por tamanho, ou guardar e repetir eventos -> EventBridge
```

O recado: toda foto `.jpg` que cair em `recebidas/` vai para uma fila.

```json avisos.json
{
  "QueueConfigurations": [
    {
      "QueueArn": "arn:aws:sqs:sa-east-1:123456789012:fotos-novas",
      "Events": ["s3:ObjectCreated:*"],
      "Filter": { "Key": { "FilterRules": [
        { "Name": "prefix", "Value": "recebidas/" },
        { "Name": "suffix", "Value": ".jpg" }
      ] } }
    }
  ]
}
```

```bash envia.sh
aws s3api put-bucket-notification-configuration --bucket quitanda-fotos \
  --notification-configuration file://avisos.json

aws s3 cp foto.jpg "s3://quitanda-fotos/recebidas/limão.jpg" --quiet
aws s3 cp foto.jpg s3://quitanda-fotos/recebidas/leia-me.txt --quiet   # final errado
aws s3 cp foto.jpg s3://quitanda-fotos/prontas/uva.jpg --quiet         # pasta errada
```

O que chegou na fila, só com os campos principais:

```text As mensagens

aws: [ERROR]: argument of type 'NoneType' is not a container or iterable
{"Service": "Amazon S3", "Event": "s3:TestEvent", "Bucket": "quitanda-fotos"}
{
  "eventName": "ObjectCreated:Put",
  "eventTime": "2027-01-02T07:40:59.816Z",
  "s3": {
    "bucket": {
      "name": "quitanda-fotos"
    },
    "object": {
      "key": "recebidas/lim%C3%A3o.jpg",
      "size": 5,
      "sequencer": "0055AED6DCD90281E5"
    }
  }
}
```

Três lições em uma saída (de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack)):

1. A primeira mensagem é um **teste**, enviado quando a configuração é salva. O seu programa precisa ignorar o que não tem `Records`.
2. Dos três arquivos, só um passou no filtro.
3. O nome vem **codificado**: `limão` virou `lim%C3%A3o`, e na AWS um espaço vira `+`. Decodifique antes de usar:

```py
from urllib.parse import unquote_plus
chave = unquote_plus(registro["s3"]["object"]["key"])
```

O aviso costuma chegar em segundos, às vezes em mais de um minuto, **ao menos uma vez** e sem ordem garantida. O programa precisa aguentar [repetição](/conceitos/idempotencia-em-funcoes-na-lambda). O `sequencer` diz qual de dois eventos do **mesmo arquivo** é o mais novo.

A fila de destino precisa de uma política que aceite o S3, e não pode ser FIFO. Para FIFO, passe pelo EventBridge.

## O sininho que se toca

Uma função que lê `foto.jpg` e grava `foto-pequena.jpg` **no mesmo bucket** recebe o aviso da própria gravação, e recomeça. São milhares de execuções e de arquivos em minutos.

- Grave o resultado em **outro bucket**. É o certo.
- Se for o mesmo, filtre por prefixo: escuta em `recebidas/`, grava em `prontas/`.

A Lambda tem um freio que corta alguns desses laços, mas não conte com ele.

## Replicação

Serve para ter os arquivos em outra região, perto de outros clientes, ou em **outra conta**, fora do alcance de quem invadir a primeira. Os dois buckets precisam de [versionamento](/conceitos/versionamento-e-protecao-contra-exclusao-no-s3), e o S3 precisa de um papel que leia de um e grave no outro.

```json copia.json
{
  "Role": "arn:aws:iam::123456789012:role/quitanda-replicacao",
  "Rules": [
    {
      "ID": "notas-para-a-virginia",
      "Status": "Enabled",
      "Priority": 1,
      "Filter": { "Prefix": "notas/" },
      "DeleteMarkerReplication": { "Status": "Disabled" },
      "Destination": {
        "Bucket": "arn:aws:s3:::quitanda-notas-copia",
        "StorageClass": "GLACIER_IR"
      }
    }
  ]
}
```

```bash
aws s3api put-bucket-replication --bucket quitanda-notas \
  --replication-configuration file://copia.json
```

Esqueceu o versionamento, e o S3 recusa:

```text saída

aws: [ERROR]: An error occurred (InvalidRequest) when calling the PutBucketReplication operation: Versioning must be 'Enabled' on the bucket to apply a replication configuration
```

A cópia em si não foi testada aqui, porque o emulador guarda a regra e não copia nada.

| O que acontece na origem | Vai para a cópia? |
| --- | --- |
| Arquivo novo ou alterado | sim |
| Arquivo que já existia antes da regra | **não** |
| Apagar (marca de exclusão) | só se você ligar |
| Apagar uma **versão** de vez | **nunca** |
| Apagado por ciclo de vida | não |
| Arquivo em Glacier Flexible ou Deep Archive | não |
| O que chegou por outra replicação | não |

Para levar o que já existia, use o *Batch Replication*, uma [operação em lote](/conceitos/inventario-storage-lens-e-operacoes-em-lote-no-s3).

A cópia costuma levar segundos ou minutos, e pode levar horas em arquivo grande. Com o **Replication Time Control**, pago à parte, a AWS se compromete com 99,99% dos objetos em até 15 minutos. Confira um arquivo pelo campo `ReplicationStatus` do `head-object`: `PENDING`, `COMPLETED` ou `FAILED`.

## Quanto custa

Replicar para outra região cobra três coisas: guardar duas vezes, um pedido de gravação por objeto e o **tráfego entre regiões**. Para 500 GB novos por mês:

```text Só o tráfego de São Paulo para outra região
Tráfego de São Paulo para a Virgínia  500 GB  US$     69,00
-----------------------------------------------------------
Total do mês                                  US$     69,00
```

Preços de 1º de janeiro de 2027. De São Paulo, essa é a maior parcela. Replicar só o prefixo que importa corta a conta.

> [!atencao] Espelho não é cofre
>
> Se um programa com defeito gravar lixo em cima de mil notas, a replicação **copia o lixo**, e rápido. Quem salva você são as **versões** no destino, melhor ainda com [Object Lock](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3) e em outra conta. Deixe também desligada a cópia das marcas de exclusão.
