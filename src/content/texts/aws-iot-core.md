> [!definicao]
>
> **Internet das coisas** (IoT) é ligar objetos à rede: um termômetro, uma fechadura, um caminhão. O **AWS IoT Core** é a central que recebe esses objetos. Ele confere quem é cada um, recebe o que eles medem e entrega ordens de volta.

> [!analogia] O rádio do galpão
>
> No galpão da quitanda, cada funcionário carrega um **rádio**. Há um canal para a câmara fria, outro para o portão. Quem fala não precisa saber quem está ouvindo. O rádio só funciona com o **crachá** encaixado, e se um rádio some, cancela-se aquele crachá. No mural fica anotado o último recado de cada posto, para quem chega depois.

```animacao
radio-do-galpao-aws
```

## O problema

A quitanda tem 500 câmaras frias pelo país. Se uma passa de 8 graus por dez minutos, a fruta estraga. Cada câmara tem um aparelho do tamanho de um dedo, com pouca memória, em uma rede que cai toda hora.

Uma [API comum](/conceitos/rest-api-http-api-e-websocket-api-no-api-gateway) até receberia as medidas. Mas ela não consegue **chamar o aparelho de volta**, e cada medida pagaria o preço de abrir uma conexão nova.

## As peças

| Peça | Na quitanda | O que faz |
|---|---|---|
| **Coisa** (*thing*) | `camara-017` | o cadastro do aparelho |
| **Certificado** | o crachá | prova quem é, sem senha |
| **Política** | o que o crachá abre | em quais tópicos ele fala e ouve |
| **Tópico** | `quitanda/camara-017/temperatura` | o canal da mensagem |
| **Regra** | "se passar de 8, avise" | manda a mensagem para outro serviço |
| **Sombra** | o mural | o último estado, guardado na nuvem |

**O caminho de uma medida**

```fluxo
O aparelho abre uma conexão e a mantém | uma só, por dias
Publica em um tópico | 6,2 graus
O IoT Core confere o certificado e a política | este aparelho pode falar aqui?
Uma regra lê a mensagem | passou de 8 graus?
A ação acontece | grava no banco, avisa no celular
```

## Por que não usar HTTP

A língua desses aparelhos é o **MQTT**. Ela foi feita para gastar pouco. Este programa monta a mesma medida nas duas línguas e conta os bytes:

```py tamanho.py
import json

topico = "quitanda/camara-017/temperatura"
corpo = json.dumps({"c": 6.2}).encode()

# MQTT: 1 byte do tipo, 1 do tamanho, 2 do tamanho do tópico, e o resto
resto = len(topico).to_bytes(2, "big") + topico.encode() + corpo
mqtt = bytes([0x30, len(resto)]) + resto

http = (f"POST /topics/{topico} HTTP/1.1\r\nHost: exemplo-ats.iot.sa-east-1.amazonaws.com\r\n"
        f"Content-Type: application/json\r\nContent-Length: {len(corpo)}\r\n\r\n").encode() + corpo

print("medida sozinha:", len(corpo), "bytes")
print("em MQTT:       ", len(mqtt), "bytes")
print("em HTTP:       ", len(http), "bytes, sem contar a conexão nova")
```

O resultado:

```text saída
medida sozinha: 10 bytes
em MQTT:        45 bytes
em HTTP:        166 bytes, sem contar a conexão nova
```

O nome do tópico pesa mais que a medida. Em frotas grandes, use nomes curtos. O MQTT do IoT Core tem duas garantias de entrega: **QoS 0** (mandou, esqueceu) e **QoS 1** (repete até receber um "recebi"). O QoS 1 pode entregar duas vezes. A QoS 2 do padrão não existe aqui.

## Ouvir vários canais

Quem ouve pode usar curingas: `+` vale por **um** nível, e `#`, por **todos os que faltam**.

```py curinga.py
def casa(filtro, topico):
    f, t = filtro.split("/"), topico.split("/")
    if f[-1] == "#":
        f, t = f[:-1], t[:len(f) - 1]
    return len(f) == len(t) and all(a in ("+", b) for a, b in zip(f, t))

for filtro in ("quitanda/+/temperatura", "quitanda/camara-017/#", "quitanda/+"):
    for topico in ("quitanda/camara-017/temperatura", "quitanda/camara-017/porta"):
        print(f"{filtro:24} {topico:32} {'ouve' if casa(filtro, topico) else '-'}")
```

O resultado:

```text saída
quitanda/+/temperatura   quitanda/camara-017/temperatura  ouve
quitanda/+/temperatura   quitanda/camara-017/porta        -
quitanda/camara-017/#    quitanda/camara-017/temperatura  ouve
quitanda/camara-017/#    quitanda/camara-017/porta        ouve
quitanda/+               quitanda/camara-017/temperatura  -
quitanda/+               quitanda/camara-017/porta        -
```

Por isso o nome do aparelho vai **no meio** do tópico: dá para ouvir todas as temperaturas ou tudo de uma câmara.

## Cadastrar um aparelho

```bash
aws iot create-thing --thing-name camara-017 --query thingArn --output text

aws iot create-keys-and-certificate --set-as-active \
  --certificate-pem-outfile camara.pem --private-key-outfile camara.key \
  --query 'certificateArn' --output text | cut -c1-58
```

```text saída, em um emulador, com o código cortado
arn:aws:iot:sa-east-1:123456789012:thing/camara-017
arn:aws:iot:sa-east-1:123456789012:cert/e8a60632dd0456fc64
```

(As saídas vêm de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).) A chave privada aparece **uma vez**. Ela vai para dentro do aparelho e não sai mais. Falta dizer o que esse crachá abre:

```json politica.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "iot:Connect",
      "Resource": "arn:aws:iot:sa-east-1:123456789012:client/${iot:Connection.Thing.ThingName}" },
    { "Effect": "Allow", "Action": "iot:Publish",
      "Resource": "arn:aws:iot:sa-east-1:123456789012:topic/quitanda/${iot:Connection.Thing.ThingName}/*" }
  ]
}
```

O trecho `${iot:Connection.Thing.ThingName}` vira o nome do aparelho conectado. Uma política serve para os 500, e a câmara 17 não consegue falar em nome da 18.

## A sombra

Você quer mudar o alvo da câmara para 4 graus, e ela está sem internet. Escreva o **desejo** na sombra:

```bash
aws iot-data update-thing-shadow --thing-name camara-017 \
  --cli-binary-format raw-in-base64-out \
  --payload '{"state": {"reported": {"alvo_c": 6, "porta": "fechada"}, "desired": {"alvo_c": 4}}}' \
  resposta.json

aws iot-data get-thing-shadow --thing-name camara-017 sombra.json
python3 -c "import json; [print(k.ljust(9), v) for k, v in json.load(open('sombra.json'))['state'].items()]"
```

```text o que a sombra guarda
desired   {'alvo_c': 4}
reported  {'alvo_c': 6, 'porta': 'fechada'}
delta     {'alvo_c': 4}
```

`reported` é o que o aparelho disse. `desired` é o que você quer. O `delta` é a **diferença**, calculada pelo serviço. Quando a câmara voltar, ela recebe o delta, ajusta o motor e publica o novo `reported`. O delta some. O aplicativo sempre lê a sombra, e nunca precisa perguntar se a câmara está ligada.

## A regra

A regra é uma consulta parecida com SQL, feita em cada mensagem que passa:

```json regra.json
{
  "sql": "SELECT topic(2) AS camara, c FROM 'quitanda/+/temperatura' WHERE c > 8",
  "actions": [{ "sns": { "targetArn": "arn:aws:sns:sa-east-1:123456789012:quitanda-alerta-frio",
                         "roleArn": "arn:aws:iam::123456789012:role/quitanda-iot-avisa" } }]
}
```

O `topic(2)` pega o segundo pedaço do tópico: o nome da câmara. Há ações prontas para DynamoDB, S3, SQS, Lambda e dezenas de outros. Ponha também uma `errorAction`. Sem ela, uma permissão errada faz a mensagem sumir calada.

## Quanto custa

Os preços são os de São Paulo na lista pública da AWS, em janeiro de 2027, por milhão:

```py conta.py
CONEXAO, MENSAGEM, REGRA, ACAO = 0.12, 1.50, 0.225, 0.225     # US$ por milhão
aparelhos, minutos = 500, 730 * 60

def mes(mensagens_por_hora):
    msg = aparelhos * mensagens_por_hora * 730 / 1e6
    return aparelhos * minutos / 1e6 * CONEXAO + msg * (MENSAGEM + REGRA + ACAO)

print(f"uma medida por segundo, uma por mensagem   US$ {mes(3600):8.2f}")
print(f"uma medida por minuto, uma por mensagem    US$ {mes(60):8.2f}")
print(f"uma por minuto, dez juntas por mensagem    US$ {mes(6):8.2f}")
```

```text 500 aparelhos, um mês, com uma regra que grava tudo
uma medida por segundo, uma por mensagem   US$  2564.93
uma medida por minuto, uma por mensagem    US$    45.33
uma por minuto, dez juntas por mensagem    US$     6.90
```

Uma mensagem é cobrada a cada **5 KB**. Uma medida de 10 bytes paga o mesmo que dez medidas juntas. Junte o que não tem pressa e mande na hora só o que é urgente.

## Números que importam

| Limite | Valor |
|---|---|
| Tamanho da mensagem | 128 KB |
| Mensagens por segundo, por conexão | 100 |
| Tamanho da sombra | 8 KB, e dá para pedir mais |
| Intervalo máximo do "ainda estou aqui" (*keep-alive*) | 1.200 segundos |

## O que não existe mais

Muitos tutoriais citam serviços que fecharam: **IoT 1-Click** (janeiro de 2025), **IoT Analytics** (dezembro de 2025) e **IoT Events** (maio de 2026). A detecção de comportamento do **Device Defender** fechou para clientes novos, em mudança anunciada em junho de 2026. No lugar deles, use regras com Lambda, Kinesis ou Step Functions. O IoT Core segue ativo e existe em São Paulo.

> [!atencao] Dois aparelhos com o mesmo nome
>
> Cada conexão tem um **client ID**. Se outra chega com o mesmo, a primeira é derrubada. Ela reconecta e derruba a segunda. O sintoma é uma frota que "cai e volta" o dia todo, e quase sempre é o mesmo programa gravado em dois aparelhos sem trocar o nome.
