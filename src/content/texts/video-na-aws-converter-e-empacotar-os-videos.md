> [!definicao]
>
> **Converter** um vídeo é decodificar o original e gravar de novo em outras medidas. **Empacotar** é cortar o resultado em pedaços e escrever o índice. O **MediaConvert** faz os dois, e o Step Functions cuida do pedido, da espera e do erro.

> [!analogia] A lavanderia com ficha
>
> Você entrega o cobertor, recebe uma **ficha** e vai embora. Ninguém fica no balcão. Quando fica pronto, o telefone toca. Se a máquina recusou o cobertor, a ligação conta **por quê**. E a roupa limpa vai para outra prateleira: misturada com a suja, alguém lavaria tudo de novo, para sempre.

```animacao
lavanderia-com-ficha-aws
```

## O começo: um aviso, e não uma ronda

```hcl infra/fluxo.tf
# chegou um original inteiro: começa o fluxo
resource "aws_cloudwatch_event_rule" "chegou" {
  name = "quitanda-aula-chegou"
  event_pattern = jsonencode({
    source      = ["aws.s3"]
    detail-type = ["Object Created"]
    detail      = { bucket = { name = [aws_s3_bucket.b["originais"].id] } }
  })
}

resource "aws_cloudwatch_event_target" "chegou" {
  rule     = aws_cloudwatch_event_rule.chegou.name
  arn      = aws_sfn_state_machine.aula.arn
  role_arn = aws_iam_role.evento.arn
}
```

O evento `Object Created` só sai quando o [envio em partes](/conceitos/video-na-aws-envio-de-arquivos-grandes) é **concluído**. Os pedaços soltos não disparam nada.

O filtro cita o bucket dos **originais**. Se a saída fosse gravada no mesmo bucket, cada pedaço pronto começaria uma nova conversão, que geraria mais pedaços. É um dos acidentes mais caros da AWS, e dois buckets o tornam impossível.

## O pedido de conversão

As quatro qualidades ficam em uma lista. O Terraform repete a saída para cada uma:

```hcl infra/fluxo.tf, as versões
# nome, largura, altura, teto de bits por segundo
versoes = [
  { nome = "1080", largura = 1920, altura = 1080, teto = 5000000 },
  { nome = "720", largura = 1280, altura = 720, teto = 3000000 },
  { nome = "480", largura = 854, altura = 480, teto = 1200000 },
  { nome = "360", largura = 640, altura = 360, teto = 700000 },
]
```

```hcl infra/fluxo.tf, uma saída
Outputs = [for v in local.versoes : {
  NameModifier      = "-${v.nome}"
  ContainerSettings = { Container = "M3U8" }
  VideoDescription = {
    Width  = v.largura
    Height = v.altura
    CodecSettings = {
      Codec = "H_264"
      H264Settings = {
        RateControlMode    = "QVBR"
        MaxBitrate         = v.teto
        QualityTuningLevel = "SINGLE_PASS_HQ"
        SceneChangeDetect  = "TRANSITION_DETECTION"
        GopSize            = 2
        GopSizeUnits       = "SECONDS"
      }
    }
  }
  AudioDescriptions = [{
    AudioSourceName = "som"
    CodecSettings   = { Codec = "AAC", AacSettings = { Bitrate = 96000, CodingMode = "CODING_MODE_2_0", SampleRate = 48000 } }
  }]
}]
```

O que cada escolha faz:

- **QVBR**: você dá o teto, e o MediaConvert gasta menos nas cenas paradas. Uma pessoa falando diante da pia usa bem menos que o teto.
- **`GopSize` de 2 segundos**: a cada dois segundos há uma imagem completa, no mesmo instante em **todas** as qualidades. Sem isso, trocar de qualidade no meio dá um pulo na tela.
- **Pedaço de 6 segundos**: múltiplo de 2. Menor, são mais pedidos; maior, demora a reagir à internet ruim.
- **`Rotate = "AUTO"`**: celular de pé e deitado gravam a mesma imagem com uma anotação de giro. Sem ler a anotação, a aula sai de lado.

## Pedir e esperar

```hcl infra/fluxo.tf, o passo Converter
Converter = {
  Type           = "Task"
  Resource       = "arn:aws:states:::mediaconvert:createJob.sync"
  TimeoutSeconds = 14400
  Assign         = { video = "{% $split($states.input.detail.object.key, '/')[1] %}" }
  Arguments = {
    Role               = aws_iam_role.conversor.arn
    ClientRequestToken = "{% $split($states.input.detail.object.key, '/')[1] %}"
    Settings = { … }   # entrada e saídas, mostradas acima
  }
  Retry = [{ ErrorEquals = ["MediaConvert.TooManyRequestsException"], IntervalSeconds = 20, BackoffRate = 2, MaxAttempts = 5, JitterStrategy = "FULL" }]
  Catch = [{ ErrorEquals = ["States.ALL"], Next = "Marcar com erro", Output = "{% $states.errorOutput %}" }]
  Next  = "Marcar pronto"
}
```

O `.sync` no fim do recurso diz: peça e **espere terminar**. Uma aula leva minutos, e a espera não cobra por tempo; o Step Functions cobra por passo.

O `ClientRequestToken` evita conversão em dobro. O EventBridge pode entregar o mesmo aviso duas vezes; com o mesmo número, o MediaConvert não cria um segundo trabalho.

Testado no emulador: o pedido que este passo monta quando chega o arquivo `jandira/aula-7`.

```text saída
lê:      s3://quitanda-aulas-originais-123456789012/jandira/aula-7
grava:   s3://quitanda-aulas-prontos-123456789012/v/aula-7/aula
versão:  -1080 1920x1080, até 5 Mbit/s
versão:  -720 1280x720, até 3 Mbit/s
versão:  -480 854x480, até 1,2 Mbit/s
versão:  -360 640x360, até 0,7 Mbit/s
tabela:  aula-7 → pronto /v/aula-7/aula.m3u8
```

O emulador não converte vídeo. O que ficou provado é que os caminhos e as qualidades saem certos.

## Os dois papéis

```hcl infra/papeis.tf
resource "aws_iam_role_policy" "fluxo" {
  role = aws_iam_role.fluxo.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["mediaconvert:CreateJob", "mediaconvert:GetJob", "mediaconvert:CancelJob"], Resource = "*" },
      { Effect = "Allow", Action = ["iam:PassRole"], Resource = aws_iam_role.conversor.arn, Condition = { StringLike = { "iam:PassedToService" = "mediaconvert.amazonaws.com" } } },
      { Effect = "Allow", Action = ["events:PutTargets", "events:PutRule", "events:DescribeRule"], Resource = "arn:aws:events:sa-east-1:${data.aws_caller_identity.eu.account_id}:rule/StepFunctionsGetEventsForMediaConvertJobRule" },
      { Effect = "Allow", Action = ["dynamodb:UpdateItem"], Resource = aws_dynamodb_table.videos.arn },
    ]
  })
}

# quem abre os arquivos é o MediaConvert, com este papel
resource "aws_iam_role_policy" "conversor" {
  role = aws_iam_role.conversor.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["s3:GetObject"], Resource = "${aws_s3_bucket.b["originais"].arn}/*" },
      { Effect = "Allow", Action = ["s3:PutObject"], Resource = "${aws_s3_bucket.b["prontos"].arn}/v/*" },
      { Effect = "Allow", Action = ["s3:ListBucket"], Resource = [for b in aws_s3_bucket.b : b.arn] },
    ]
  })
}
```

O fluxo pode **pedir** conversões, e não lê vídeo nenhum. Quem abre os arquivos é o MediaConvert, com o papel dele. O `iam:PassRole` restrito impede que o fluxo entregue outro papel, mais poderoso, ao serviço.

## Quando dá errado

| O que aparece | Motivo comum | O que fazer |
|---|---|---|
| Estado "erro" em segundos | arquivo que não é vídeo, ou formato não aceito | mostrar o `motivo` ao professor |
| Trabalho parado em "na fila" | muitos envios de uma vez | a fila comum processa em ordem; separe uma fila para urgentes |
| `AccessDenied` ao gravar | o papel do conversor sem o caminho `v/*` | conferir o segundo papel |
| Aula sem som | gravação sem faixa de áudio | avisar antes de publicar |

A página do professor lê o estado da tabela: "convertendo", "pronto" ou "erro". Sem o passo que marca o erro, a aula ficaria em "convertendo" para sempre, e a Jandira mandaria de novo.

A seguir, [entregar](/conceitos/video-na-aws-entregar-so-para-quem-pagou).

> [!atencao] Aumentar a qualidade do original
>
> Uma gravação em 720p convertida para 1080p fica **maior**, e não melhor: você paga conversão e entrega de pontos inventados. Leia a altura do original antes e retire da lista as versões maiores que ela.
