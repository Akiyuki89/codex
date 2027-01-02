> [!definicao]
>
> **Devolução** (*bounce*) é o e-mail que volta: o endereço não existe, a caixa encheu. **Reclamação** (*complaint*) é a pessoa que clicou em "isto é spam". O SES mede as duas. Passou do limite, a conta entra em análise e pode ser **pausada**: nem a senha nova sai mais.

> [!analogia] O entregador e o porteiro
>
> Um **entregador** que toca sempre em apartamento vazio cansa o porteiro. Se ainda por cima os moradores reclamam, o porteiro **fecha o portão** para ele, inclusive quando traz remédio. O bom entregador anota na **caderneta** quem se mudou e quem pediu para não tocar mais, e olha antes de sair.

```animacao
entregador-e-porteiro-aws
```

## Os dois números

- **Devolução**: mantenha abaixo de **2%**.
- **Reclamação**: mantenha abaixo de **0,1%**. É uma pessoa em mil.

O painel **Reputation metrics** do SES mostra os dois e a situação: saudável, em análise ou pausada. O aviso também vai para o e-mail da **conta da AWS**. Se ninguém lê essa caixa, a pausa chega de surpresa.

A reclamação pesa vinte vezes mais, e faz sentido: endereço errado é descuido, spam é incômodo.

## Nem toda devolução é igual

```ramos
O que veio no campo bounceType?
Permanent -> o endereço não existe; nunca mais envie
Transient -> caixa cheia ou servidor fora; o SES já insistiu, tente outro dia
Undetermined -> não deu para saber; conte, e pare se repetir
```

## A rede de proteção que já vem ligada

O SES guarda uma **lista de supressão** da conta. Endereço que devolveu de forma permanente ou reclamou entra nela sozinho. No envio seguinte, o SES **aceita** a mensagem, devolve um `MessageId` e **não manda**.

Isso protege a reputação, e engana o programa: para ele, deu tudo certo. Por isso a loja precisa saber também.

```bash
aws sesv2 list-suppressed-destinations --reasons BOUNCE COMPLAINT
aws sesv2 delete-suppressed-destination --email-address ana@exemplo.com
```

O primeiro comando lista. O segundo tira alguém, quando a pessoa arrumou a caixa e pediu. O emulador não tem essa parte, então os dois ficam aqui sem saída.

## Ouça os avisos

**Da devolução até o cadastro**

```fluxo
SES | o e-mail volta do provedor
Configuration set | a etiqueta que diz para onde mandar os avisos
SNS | espalha o aviso
Lambda | lê o motivo e decide
DynamoDB | o cliente fica marcado
```

O *configuration set* é uma etiqueta que você cola em cada envio. Em Terraform:

```hcl avisos.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}
resource "aws_sns_topic" "avisos" {
  name = "quitanda-email-avisos"
}
resource "aws_sesv2_configuration_set" "loja" {
  configuration_set_name = "quitanda"
}
resource "aws_sesv2_configuration_set_event_destination" "sns" {
  configuration_set_name = aws_sesv2_configuration_set.loja.configuration_set_name
  event_destination_name = "avisos"
  event_destination {
    enabled              = true
    matching_event_types = ["BOUNCE", "COMPLAINT", "REJECT", "RENDERING_FAILURE"]
    sns_destination { topic_arn = aws_sns_topic.avisos.arn }
  }
}
```

```bash
terraform init -input=false >/dev/null && terraform validate
```

```text saída
Success! The configuration is valid.
```

A escrita está certa. O tópico ainda precisa de uma política que deixe o `ses.amazonaws.com` publicar nele. No envio, acrescente `ConfigurationSetName="quitanda"`. **Sem essa linha, não há aviso**, e nada no retorno conta isso. Para não depender da memória, defina o conjunto como padrão do domínio.

## A função que decide

```py avisos.py
import json
import boto3

tabela = boto3.resource("dynamodb").Table("quitanda-emails")

def bloquear(endereco, motivo, quando):
    tabela.put_item(Item={"email": endereco.lower(), "motivo": motivo, "quando": quando})

def handler(evento, _):
    for registro in evento["Records"]:
        aviso = json.loads(registro["Sns"]["Message"])
        tipo = aviso.get("eventType") or aviso.get("notificationType")
        if tipo == "Bounce":
            volta = aviso["bounce"]
            for pessoa in volta["bouncedRecipients"]:
                if volta["bounceType"] == "Permanent":
                    bloquear(pessoa["emailAddress"], "não existe", volta["timestamp"])
                else:
                    print("passageiro, sem bloqueio:", pessoa["emailAddress"])
        elif tipo == "Complaint":
            for pessoa in aviso["complaint"]["complainedRecipients"]:
                bloquear(pessoa["emailAddress"], "reclamou", aviso["complaint"]["timestamp"])
        else:
            print("outro aviso:", tipo)

def pode_enviar(endereco):
    return "Item" not in tabela.get_item(Key={"email": endereco.lower()})
```

O aviso chega como texto dentro do aviso do SNS, e por isso o `json.loads`. O campo se chama `eventType` pelo *configuration set* e `notificationType` pelo caminho antigo. Aceite os dois.

Três avisos de ensaio, no formato da documentação:

```py ensaio.py
import json
from avisos import handler, pode_enviar

def sns(aviso):
    return {"Records": [{"Sns": {"Message": json.dumps(aviso)}}]}

def volta(tipo, email):
    return sns({"eventType": "Bounce", "bounce": {
        "bounceType": tipo, "timestamp": "2027-01-02T09:00:00.000Z",
        "bouncedRecipients": [{"emailAddress": email}]}})

handler(volta("Permanent", "Ana@exemplo.com"), None)
handler(volta("Transient", "beto@exemplo.com"), None)
handler(sns({"eventType": "Complaint", "complaint": {
    "timestamp": "2027-01-02T09:05:00.000Z",
    "complainedRecipients": [{"emailAddress": "caio@exemplo.com"}]}}), None)

for quem in ["ana", "beto", "caio", "dora"]:
    print(quem, "recebe" if pode_enviar(f"{quem}@exemplo.com") else "não recebe mais")
```

```text saída
passageiro, sem bloqueio: beto@exemplo.com
ana não recebe mais
beto recebe
caio não recebe mais
dora recebe
```

A tabela vive em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). O mesmo aviso pode chegar duas vezes, e aqui não faz mal: gravar o mesmo bloqueio de novo dá no mesmo. Veja [idempotência](/conceitos/idempotencia-em-funcoes-na-lambda).

## Quem reclamou ainda recebe a nota?

Depende do que você guardou. Separe **propaganda** de **aviso do pedido** em dois conjuntos e, se puder, em dois subdomínios. Quem reclamou da oferta sai da oferta. Mas a supressão da conta vale para tudo: depois da reclamação, nem a nota vai por e-mail. Mostre isso na tela do pedido e ofereça outro caminho.

## Evite a devolução antes

- **Confirme o endereço no cadastro**, com um link. É a medida que mais funciona: erro de digitação nunca entra na lista.
- **Não compre lista.** Lista comprada tem endereço morto e armadilha de provedor.
- **Deixe sair com um clique.** No e-mail de propaganda, os cabeçalhos `List-Unsubscribe` fazem o Gmail mostrar o botão. Quem acha a saída não clica em spam.
- **Pare de insistir** com quem não abre nada há meses.

## Ensaie sem se sujar

O SES tem endereços de mentira que provocam cada caso:

```bash
aws sesv2 send-email --configuration-set-name quitanda \
  --from-email-address pedidos@quitandadajandira.com.br \
  --destination ToAddresses=bounce+teste1@simulator.amazonses.com \
  --content '{"Simple": {"Subject": {"Data": "Teste"}, "Body": {"Text": {"Data": "Teste"}}}}'
```

Troque `bounce` por `complaint`, `ooto` (resposta de férias) ou `suppressionlist`. Não contam na cota diária nem na reputação. Inventar um endereço no Gmail para testar conta.

> [!nao] Muitos clientes na mesma conta
>
> Se o seu sistema envia em nome de várias lojas, uma só pode derrubar todas. O SES tem **tenants**: cada loja com a sua reputação e a sua pausa. Vale ligar antes de precisar.

> [!atencao] Pausada, a conta não manda nem senha
>
> Não existe "só mais este envio". Com a conta pausada, o pedido de revisão exige explicar o que deu errado e o que mudou. Ponha um alarme nas métricas `Reputation.BounceRate` e `Reputation.ComplaintRate` em valores menores que os limites, e pare a propaganda você antes que a AWS pare tudo.
