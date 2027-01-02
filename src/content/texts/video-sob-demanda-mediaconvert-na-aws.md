> [!definicao]
>
> **Vídeo sob demanda** (VOD) é o que se assiste quando quer: uma aula, uma receita, um filme. O **AWS Elemental MediaConvert** recebe o arquivo original e gera versões em vários tamanhos, cortadas em pedaços de poucos segundos. Não há servidor: você entrega um trabalho e paga por minuto de vídeo.

> [!analogia] A sopa em três potes
>
> A Jandira faz uma panela de sopa e enche **três potes**: grande, médio e pequeno. Quem chega de carro leva o grande. Quem está a pé leva o pequeno. Se a pessoa cansa no caminho, na próxima esquina há outro ponto, e ela troca de pote **sem perder a sopa**. A receita é a mesma nos três.

```animacao
sopa-em-tres-potes-aws
```

## Por que não mandar o arquivo direto

O celular da Jandira gravou a receita em 4K: 10 minutos, 3,5 GB. Pôr esse arquivo no S3 e colar o link funciona na sua casa. No ônibus, dá nisto:

```py trava.py
def assiste(nome, arquivo_mbps, internet_mbps):
    espera = max(0, arquivo_mbps / internet_mbps - 1) * 600
    print(f"{nome:22} internet de {internet_mbps:>3} Mbps: {'toca direto' if espera == 0 else f'{espera / 60:.0f} minutos parado, em 10 de vídeo'}")

assiste("original 4K, 47 Mbps", 47, 100)
assiste("original 4K, 47 Mbps", 47, 10)
assiste("original 4K, 47 Mbps", 47, 3)
assiste("versão de 1,5 Mbps", 1.5, 3)
```

O resultado:

```text saída
original 4K, 47 Mbps   internet de 100 Mbps: toca direto
original 4K, 47 Mbps   internet de  10 Mbps: 37 minutos parado, em 10 de vídeo
original 4K, 47 Mbps   internet de   3 Mbps: 147 minutos parado, em 10 de vídeo
versão de 1,5 Mbps     internet de   3 Mbps: toca direto
```

**Mbps** é quanto passa pelo cano em um segundo. Se o vídeo pede mais do que o cano dá, ele para e espera.

## A escada

A solução se chama **taxa adaptável** (ABR). O vídeo vira uma escada de versões, e cada versão é cortada em pedaços. Um arquivo de texto lista os degraus. O formato mais comum é o **HLS**:

```py lista.py
degraus = [("1080p", 1920, 1080, 5000), ("720p", 1280, 720, 2800), ("480p", 854, 480, 1200), ("270p", 480, 270, 400)]

print("#EXTM3U")
for nome, l, a, kbps in degraus:
    print(f"#EXT-X-STREAM-INF:BANDWIDTH={kbps * 1000},RESOLUTION={l}x{a}\nreceita_{nome}.m3u8")
```

```text receita.m3u8
#EXTM3U
#EXT-X-STREAM-INF:BANDWIDTH=5000000,RESOLUTION=1920x1080
receita_1080p.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=2800000,RESOLUTION=1280x720
receita_720p.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=1200000,RESOLUTION=854x480
receita_480p.m3u8
#EXT-X-STREAM-INF:BANDWIDTH=400000,RESOLUTION=480x270
receita_270p.m3u8
```

O tocador baixa um pedaço, mede quanto demorou e escolhe o degrau do próximo. Veja a mesma pessoa saindo de casa, entrando no metrô e chegando ao trabalho:

```py tocador.py
degraus = [5.0, 2.8, 1.2, 0.4]
internet = [20, 20, 6, 2.1, 0.8, 0.6, 2.0, 5, 12, 20]     # Mbps em cada pedaço de 6 segundos
linha = []
for mbps in internet:
    folga = mbps * 0.8                                     # não usa o cano inteiro
    linha.append(next((d for d in degraus if d <= folga), degraus[-1]))
print("internet:", *[f"{m:>4}" for m in internet])
print("degrau:  ", *[f"{d:>4}" for d in linha])
```

O resultado:

```text saída
internet:   20   20    6  2.1  0.8  0.6  2.0    5   12   20
degrau:    5.0  5.0  2.8  1.2  0.4  0.4  1.2  2.8  5.0  5.0
```

A imagem piora no túnel e **não para**. É isso que uma plataforma de vídeo faz e um link direto não faz.

## O desenho na AWS

**Do celular da Jandira ao seu**

```fluxo
Enviar o original para o S3 | com uma URL assinada, direto do navegador
O S3 avisa que chegou | um evento chama uma função
A função cria o trabalho no MediaConvert | com a escada pronta
O MediaConvert grava os pedaços em outro bucket | centenas de arquivos pequenos
O EventBridge avisa "terminou" | o sistema libera a aula
O CloudFront entrega | perto de quem assiste
```

Use **dois buckets**: um para originais, outro para os prontos. Com um só, o arquivo pronto dispara o evento de chegada, que cria outro trabalho, que grava outro arquivo. Essa roda gira até alguém ver a fatura. Veja [eventos do S3](/conceitos/replicacao-e-eventos-do-s3).

## O trabalho

O pedido diz de onde ler, para onde gravar e quais degraus fazer. Este faz dois, para caber na tela:

```json trabalho.json
{
  "Role": "arn:aws:iam::123456789012:role/quitanda-mediaconvert",
  "Settings": {
    "Inputs": [
      {
        "FileInput": "s3://quitanda-originais/receita.mp4",
        "AudioSelectors": { "Audio Selector 1": { "DefaultSelection": "DEFAULT" } }
      }
    ],
    "OutputGroups": [
      {
        "OutputGroupSettings": {
          "Type": "HLS_GROUP_SETTINGS",
          "HlsGroupSettings": { "Destination": "s3://quitanda-prontos/receita/", "SegmentLength": 6, "MinSegmentLength": 0 }
        },
        "Outputs": [
          {
            "NameModifier": "_1080p",
            "ContainerSettings": { "Container": "M3U8" },
            "VideoDescription": {
              "Width": 1920, "Height": 1080,
              "CodecSettings": { "Codec": "H_264", "H264Settings": { "RateControlMode": "QVBR", "MaxBitrate": 5000000, "GopSize": 2, "GopSizeUnits": "SECONDS" } }
            },
            "AudioDescriptions": [
              { "CodecSettings": { "Codec": "AAC", "AacSettings": { "Bitrate": 96000, "CodingMode": "CODING_MODE_2_0", "SampleRate": 48000 } } }
            ]
          },
          {
            "NameModifier": "_480p",
            "ContainerSettings": { "Container": "M3U8" },
            "VideoDescription": {
              "Width": 854, "Height": 480,
              "CodecSettings": { "Codec": "H_264", "H264Settings": { "RateControlMode": "QVBR", "MaxBitrate": 1200000, "GopSize": 2, "GopSizeUnits": "SECONDS" } }
            },
            "AudioDescriptions": [
              { "CodecSettings": { "Codec": "AAC", "AacSettings": { "Bitrate": 96000, "CodingMode": "CODING_MODE_2_0", "SampleRate": 48000 } } }
            ]
          }
        ]
      }
    ]
  }
}
```

O **GOP** de 2 segundos é a distância entre imagens completas. O tocador só troca de degrau em uma delas, então o pedaço de 6 segundos precisa ser múltiplo dele.

A biblioteca da AWS traz a lista de campos de cada serviço. Dá para conferir o pedido **sem enviar nada**:

```py confere.py
import json, sys
import boto3
from botocore.validate import ParamValidator

forma = boto3.client("mediaconvert").meta.service_model.operation_model("CreateJob").input_shape
pedido = json.load(open(sys.argv[1]))
print(sys.argv[1], "->", ParamValidator().validate(pedido, forma).generate_report() or "formato aceito")
```

```text o arquivo acima, e uma cópia com "SegmentLength": "6"
trabalho.json -> formato aceito
errado.json -> Invalid type for parameter Settings.OutputGroups[0].OutputGroupSettings.HlsGroupSettings.SegmentLength, value: 6, type: <class 'str'>, valid types: <class 'int'>
```

Essa conferência pega campo desconhecido, campo obrigatório faltando e tipo trocado, como o número entre aspas. Uma combinação proibida só aparece no serviço de verdade, e este pedido não foi enviado a ele.

## Quanto custa

Cem receitas de 10 minutos, com quatro degraus cada (dois em HD e dois em SD), assistidas 20 mil vezes no mês:

```text um mês
converter, HD                  2.000 minutos  US$     37,60
converter, SD                  2.000 minutos  US$     18,80
guardar as versões                  70,50 GB  US$      2,86
entregar, 2 Mbps em média           3.000 GB  US$    330,00
pedaços entregues          2.000.000 pedidos  US$      4,40
-----------------------------------------------------------
Total do mês                                  US$    393,66
```

Converter se paga **uma vez**. Entregar se paga em toda visita, e é quase toda a conta. Por isso a economia está em comprimir melhor, e não em converter menos. Existe também um [plano de preço fixo do CloudFront](/conceitos/origem-privada-cabecalhos-e-planos-do-cloudfront) que pode mudar esse número. Preços de janeiro de 2027; não entrou o arquivo original.

O nível **Basic** faz H.264 em uma passada. O **Professional** faz HEVC, AV1, legendas avançadas e proteção contra cópia, e custa mais.

## Quando não usar

```ramos
Qual é o seu caso?
Poucos vídeos, sem controle de acesso -> YouTube ou Vimeo, e um quadro na sua página
Curso ou catálogo próprio, centenas de vídeos -> MediaConvert com S3 e CloudFront
Transmissão acontecendo agora -> IVS ou MediaLive
Um corte ou uma miniatura de vez em quando -> ffmpeg em um contêiner
```

O **Elastic Transcoder**, que aparece em muitos cursos, foi encerrado em 13 de novembro de 2025. O caminho dele é o MediaConvert, que existe em São Paulo. O sistema inteiro, com a função e as permissões, está no [projeto de vídeo](/conceitos/video-na-aws-converter-e-empacotar-os-videos).

> [!atencao] Vídeo pago com link aberto
>
> Quem compra o curso copia o endereço do `.m3u8` e manda no grupo. Feche o bucket e use **cookies assinados** do CloudFront, com prazo curto. Eles valem para a pasta inteira. Uma URL assinada vale para um arquivo só, e o vídeo tem centenas.
