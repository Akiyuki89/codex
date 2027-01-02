> [!definicao]
>
> Três serviços lidam com fala e idioma. O **Amazon Transcribe** transforma áudio em texto. O **Amazon Polly** transforma texto em áudio. O **Amazon Translate** traduz. Nenhum precisa de treino para começar.

> [!analogia] O telefone sem fio da excursão
>
> Na excursão, um anota o que o guia diz, outro traduz a folha e um terceiro lê em voz alta para o grupo. Cada um faz bem a sua parte. Mas se o primeiro anota "igreja de São **Tomé**" como "São **Tomás**", o erro viaja, **bem traduzido e bem lido**, até o fim da fila.

```animacao
telefone-sem-fio-da-excursao-aws
```

## Onde cada um existe

| | São Paulo | Português do Brasil |
|---|---|---|
| Transcribe | sim, arquivo e ao vivo | sim |
| Polly, voz comum | sim | Camila, Vitória, Ricardo |
| Polly, voz neural | não | Camila, Vitória, Thiago |
| Polly, voz generativa | não | Camila, Carolina, Leo |
| Translate | não | sim, código `pt` |

(Listas da documentação, em janeiro de 2027.)

## Transcribe: do JSON à legenda

O resultado traz cada palavra com começo, fim e confiança. Este trecho foi escrito à mão, no formato da documentação:

```json fala.json
{"results": {"items": [
  {"type": "pronunciation", "start_time": "0.40", "end_time": "0.80", "speaker_label": "spk_0", "alternatives": [{"content": "Chegou", "confidence": "0.99"}]},
  {"type": "pronunciation", "start_time": "0.80", "end_time": "0.95", "speaker_label": "spk_0", "alternatives": [{"content": "a", "confidence": "0.99"}]},
  {"type": "pronunciation", "start_time": "0.95", "end_time": "1.60", "speaker_label": "spk_0", "alternatives": [{"content": "goiaba", "confidence": "0.97"}]},
  {"type": "punctuation", "speaker_label": "spk_0", "alternatives": [{"content": "?", "confidence": "0.0"}]},
  {"type": "pronunciation", "start_time": "2.30", "end_time": "2.60", "speaker_label": "spk_1", "alternatives": [{"content": "Chegou", "confidence": "0.98"}]},
  {"type": "pronunciation", "start_time": "2.60", "end_time": "3.10", "speaker_label": "spk_1", "alternatives": [{"content": "ontem", "confidence": "0.52"}]},
  {"type": "punctuation", "speaker_label": "spk_1", "alternatives": [{"content": ".", "confidence": "0.0"}]}
]}}
```

```py legenda.py
import json
def relogio(s):
    ms = round(float(s) * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

falas = []
for i in json.load(open("fala.json"))["results"]["items"]:
    palavra, certeza = i["alternatives"][0]["content"], float(i["alternatives"][0]["confidence"])
    if i["type"] == "punctuation": falas[-1]["texto"] += palavra; continue
    if certeza < .6: palavra = f"[{palavra}?]"
    if not falas or falas[-1]["quem"] != i["speaker_label"]:
        falas.append({"quem": i["speaker_label"], "de": i["start_time"], "texto": ""})
    falas[-1]["texto"] += (" " if falas[-1]["texto"] else "") + palavra
    falas[-1]["ate"] = i["end_time"]

for n, f in enumerate(falas, 1):
    print(f"{n}\n{relogio(f['de'])} --> {relogio(f['ate'])}\n({f['quem']}) {f['texto']}\n")
```

```text Legenda no formato SRT
1
00:00:00,400 --> 00:00:01,600
(spk_0) Chegou a goiaba?

2
00:00:02,300 --> 00:00:03,100
(spk_1) Chegou [ontem?].
```

A palavra duvidosa saiu marcada para alguém ouvir. O serviço também entrega a legenda pronta, sem essa marca. Para nomes próprios, produtos e siglas, envie um **vocabulário próprio**. E ele sabe esconder dados pessoais falados em português.

```text Para a sua conta
aws transcribe start-transcription-job --transcription-job-name ligacao-812 \
  --language-code pt-BR --media MediaFileUri=s3://quitanda-audios/812.mp3 \
  --settings ShowSpeakerLabels=true,MaxSpeakerLabels=2 --subtitles Formats=srt
```

Ligação gravada com um canal por pessoa separa melhor quem falou que qualquer adivinhação.

## Polly: dizer do jeito certo

O texto pode levar marcas de fala (**SSML**): pausa, velocidade, como ler um número. Cada pedido imediato aceita **3.000 caracteres**. Texto maior precisa ser cortado, e em fim de frase:

```py falar.py
import re
from xml.sax.saxutils import escape

def cortar(texto, limite=3000):
    partes, atual = [], ""
    for frase in re.split(r"(?<=[.!?])\s+", texto):
        if atual and len(atual) + len(frase) + 1 > limite: partes.append(atual); atual = ""
        atual = f"{atual} {frase}".strip()
    return partes + [atual]

aviso = "Pão & cia avisa: a loja fecha às 20h. " * 200
print([len(p) for p in cortar(aviso)])
print(f'<speak>{escape("Pão & cia avisa")}<break time="400ms"/> pedido <say-as interpret-as="digits">812</say-as></speak>')
```

O resultado:

```text saída
[2963, 2963, 1671]
<speak>Pão &amp; cia avisa<break time="400ms"/> pedido <say-as interpret-as="digits">812</say-as></speak>
```

O `&` precisou virar `&amp;`. Sem isso, o pedido com SSML é recusado. Guarde o áudio gerado no S3: o mesmo aviso lido mil vezes se paga **uma**.

## Translate: a lista de nomes

Nome de produto não se traduz. Um arquivo de **terminologia** diz o que manter:

```csv nomes.csv
pt,en
Goiabada da Jandira,Goiabada da Jandira
pão de queijo,pão de queijo
```

O serviço leva a lista em conta, e **não garante** usá-la sempre: confira os nomes depois. O pedido imediato vai até 10.000 bytes, e letra com acento ocupa dois:

```text Caracteres e bytes
26 caracteres, 32 bytes
```

## Ou um modelo do Bedrock?

Tradução com tom, contexto e instrução ("trate por você, mantenha curto") sai melhor num modelo de linguagem. O Translate ganha em volume, previsibilidade e preço fixo por caractere. Transcribe cobra por segundo de áudio, Polly por caractere, com tabela por tipo de voz. Os valores estão na página de cada um.

> [!atencao] A legenda que ninguém leu antes
>
> O vídeo foi ao ar com legenda automática, e "promoção de coco" ganhou um acento que não devia. Para público grande, **uma pessoa lê** antes. Para arquivo interno, a marca de palavra duvidosa já ajuda. E avise quem está sendo gravado: a voz também é dado pessoal.
