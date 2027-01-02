> [!definicao]
>
> **Push** é o aviso que aparece na tela do celular, enviado pelo seu aplicativo. **WhatsApp** é uma conversa em um aplicativo que não é seu. Os dois têm um dono no meio: no push, a Apple e o Google; no WhatsApp, a Meta. A AWS entrega a eles por você e devolve as respostas ao seu sistema.

> [!analogia] O interfone e a visita
>
> O push é o **interfone**: um toque curto, de quem já tem aparelho instalado. O WhatsApp é a **visita na sala**: a pessoa abriu a porta, e a conversa corre por um tempo. Quando ela fecha, você não entra de novo sem bater e mostrar um **convite** que o condomínio aprovou.

```animacao
interfone-e-visita-aws
```

## Push: o caminho

**Do pedido à tela**

```fluxo
Aplicativo | pede licença e recebe um código do aparelho (token)
Sua API | guarda o token ligado ao cliente
SNS | um endereço para cada aparelho
Google (FCM) ou Apple (APNs) | só eles conseguem acordar o telefone
Tela | o aviso aparece
```

Há duas portas na AWS: o **SNS mobile push**, de sempre, e o **AWS End User Messaging Push**. As duas falam com Google e Apple. Usamos o SNS porque ele já distribui para filas e funções, e está em todas as contas. Para o outro, confira antes se a sua região aparece na lista.

Cadastre o aplicativo e o aparelho:

```bash push.sh
APP=$(aws sns create-platform-application --name quitanda-android --platform GCM \
  --attributes PlatformCredential=chave-de-ensaio --query PlatformApplicationArn --output text)
ENDE=$(aws sns create-platform-endpoint --platform-application-arn $APP \
  --token token-do-aparelho-da-ana --custom-user-data cliente-77 --query EndpointArn --output text)
echo "${ENDE%/*}"

cat > aviso.json <<'FIM'
{
  "default": "Seu pedido saiu para entrega",
  "GCM": "{\"fcmV1Message\":{\"message\":{\"notification\":{\"title\":\"Quitanda da Jandira\",\"body\":\"Seu pedido saiu para entrega\"},\"data\":{\"pedido\":\"1042\"}}}}"
}
FIM
aws sns publish --target-arn $ENDE --message-structure json --message file://aviso.json
```

```text saída
arn:aws:sns:sa-east-1:123456789012:endpoint/GCM/quitanda-android
{
    "MessageId": "4b9892f0-d109-4ed4-ada2-2c6143d7bdec"
}
```

Um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) fez o papel do SNS: nenhum celular tocou, e a chave é de mentira. Repare que o texto do Google vai **dentro** de outro texto, com as aspas escapadas. É a parte que mais dá erro. Na AWS, a credencial do Google é o arquivo JSON da conta de serviço do Firebase.

## O aparelho que sumiu

A pessoa desinstala, troca de telefone, e o token morre. O SNS percebe, desliga aquele endereço e recusa o próximo envio:

```bash sumiu.sh
ENDE=$(aws sns list-platform-applications --query 'PlatformApplications[0].PlatformApplicationArn' --output text)
ENDE=$(aws sns list-endpoints-by-platform-application --platform-application-arn $ENDE --query 'Endpoints[0].EndpointArn' --output text)
aws sns set-endpoint-attributes --endpoint-arn $ENDE --attributes Enabled=false
aws sns publish --target-arn $ENDE --message "Oi"
```

```text saída

aws: [ERROR]: An error occurred (EndpointDisabled) when calling the Publish operation: Endpoint is disabled
```

Aqui desligamos à mão para ver o erro. Não religue o endereço: **apague** e espere o aplicativo mandar o token novo. Por isso o app deve enviar o token **a cada abertura**, e não só no cadastro.

## WhatsApp: o que preparar

- Uma **conta do WhatsApp Business**, ligada à AWS pelo console do End User Messaging Social. Funciona em São Paulo.
- Um **número** que não esteja em uso no aplicativo comum.
- A **autorização** do cliente, guardada com data e origem.
- Os **modelos** de mensagem, aprovados pela Meta. A análise leva até 24 horas.

## A janela de 24 horas

```ramos
O cliente escreveu nas últimas 24 horas?
Sim -> pode mandar texto livre
Não, e ele autorizou -> só um modelo aprovado
Não, e não autorizou -> não mande
```

Cada mensagem da pessoa reinicia a contagem. Quem decide isso não é a AWS, é a regra da Meta. Ponha a decisão no código, e não na cabeça do atendente:

```py zap.py
import json
from datetime import datetime, timedelta, timezone
import boto3
from botocore.stub import Stubber, ANY

zap = boto3.client("socialmessaging")
NUMERO = "phone-number-id-exemplo"

def montar(cliente, texto, agora):
    base = {"messaging_product": "whatsapp", "to": cliente["telefone"]}
    ultima = cliente.get("ultima_mensagem")
    if ultima and agora - ultima < timedelta(hours=24):
        return base | {"type": "text", "text": {"body": texto}}
    if cliente.get("autorizou"):
        return base | {"type": "template", "template": {
            "name": "pedido_saiu", "language": {"code": "pt_BR"},
            "components": [{"type": "body", "parameters": [{"type": "text", "text": cliente["pedido"]}]}]}}
    return None

def enviar(cliente, texto, agora):
    mensagem = montar(cliente, texto, agora)
    if mensagem is None:
        return "não enviado: sem autorização"
    zap.send_whatsapp_message(originationPhoneNumberId=NUMERO, metaApiVersion="v20.0",
                              message=json.dumps(mensagem).encode())
    return f"enviado como {mensagem['type']}"

agora = datetime(2027, 1, 2, 15, 0, tzinfo=timezone.utc)
clientes = [
    {"telefone": "+5511999990001", "pedido": "1042", "ultima_mensagem": agora - timedelta(hours=3)},
    {"telefone": "+5511999990002", "pedido": "1043", "ultima_mensagem": agora - timedelta(days=5), "autorizou": True},
    {"telefone": "+5511999990003", "pedido": "1044"},
]
with Stubber(zap) as duble:
    for _ in range(2):
        duble.add_response("send_whatsapp_message", {"messageId": "ensaio"})
    for c in clientes:
        print(c["pedido"], enviar(c, "Seu pedido saiu!", agora))
```

O resultado:

```text saída
1042 enviado como text
1043 enviado como template
1044 não enviado: sem autorização
```

O *Stubber* é o dublê da biblioteca da AWS: confere os nomes dos campos e devolve a resposta que escrevemos. Nada foi à Meta. A versão `v20.0` é a do exemplo da documentação; use a que estiver valendo para você.

## Ouvir o cliente

As mensagens que chegam, e os avisos de entregue e lido, vão para um **tópico do SNS**. O conteúdo da Meta vem como um texto dentro do aviso:

```py chegou.py
import json

def handler(evento, _):
    for registro in evento["Records"]:
        aviso = json.loads(registro["Sns"]["Message"])
        entrada = json.loads(aviso["whatsAppWebhookEntry"])
        for mudanca in entrada["changes"]:
            valor = mudanca["value"]
            for m in valor.get("messages", []):
                print("mensagem de", m["from"], "->", m.get("text", {}).get("body", m["type"]))
            for s in valor.get("statuses", []):
                print("situação", s["status"])

def aviso(valor):
    entrada = json.dumps({"id": "1", "changes": [{"field": "messages", "value": valor}]})
    return {"Records": [{"Sns": {"Message": json.dumps({"whatsAppWebhookEntry": entrada})}}]}

handler(aviso({"messages": [{"from": "5511999990001", "type": "text", "text": {"body": "Tem jabuticaba?"}}]}), None)
handler(aviso({"statuses": [{"status": "delivered"}]}), None)
```

O resultado:

```text saída
mensagem de 5511999990001 -> Tem jabuticaba?
situação delivered
```

São três camadas de JSON: o do SNS, o da AWS e o da Meta. Grave a hora de cada mensagem recebida. É ela que abre a janela de 24 horas.

Vai responder com IA? Ligue a [um agente](/conceitos/agentes-no-bedrock), diga que é um robô e deixe sempre a saída para uma pessoa.

## Qual canal para cada recado

- **Pedido saiu**: push, para quem tem o app; WhatsApp, para quem autorizou.
- **Código de login**: autenticador ou push; [SMS](/conceitos/sms-com-aws-end-user-messaging) como reserva.
- **Nota e comprovante**: [e-mail](/conceitos/enviar-o-primeiro-e-mail-no-ses), que a pessoa guarda e procura depois.
- **Oferta**: um canal só, o que o cliente escolheu.

Não mande o mesmo aviso pelos quatro. A pessoa silencia todos, inclusive o que importa.

> [!nao] O que custa
>
> O push pelo SNS é cobrado por publicação, e é barato. No WhatsApp há duas contas somadas, a da Meta e a da AWS, e o valor muda com o tipo da mensagem e o país. Consulte a página de preços do AWS End User Messaging antes de prometer o canal.

> [!atencao] A nota do seu número pode cair
>
> Se as pessoas bloqueiam ou denunciam, a Meta baixa a **qualidade** do número e reduz quantas conversas você pode abrir por dia. Mandar propaganda em um modelo de aviso é o caminho mais curto para isso. Recuperar leva dias, e a conta não é da AWS: o suporte dela não resolve.
