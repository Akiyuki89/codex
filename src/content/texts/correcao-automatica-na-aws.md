> [!definicao]
>
> **Correção automática** é ligar um achado a um **conserto**: a [regra](/conceitos/regras-gerenciadas-e-proprias-na-aws) diz que uma porta foi aberta, e um pequeno programa a fecha, em segundos. Serve para erros **conhecidos**, com **um** conserto certo.

> [!analogia] A torneira que fecha sozinha
>
> A torneira da quitanda vivia pingando. Trocaram por uma com mola: soltou, **fecha**. Ela não tenta adivinhar se você queria encher o balde. Por isso, no tanque, onde se enche balde, a Jandira **não** pôs a de mola. Automatizar é escolher em qual pia.

```animacao
torneira-de-mola-aws
```

## Os dois caminhos

**Remediação do Config**

```fluxo
Regra | NON_COMPLIANT
Config | Chama um documento do Systems Manager
Automation | Executa os passos com um papel próprio
Config | Avalia de novo
```

**EventBridge e Lambda**

```fluxo
Chamada na API | Alguém abre a porta
CloudTrail e EventBridge | O evento chega em segundos
Lambda | Confere e desfaz
SNS | Avisa quem abriu
```

| | Config + SSM | EventBridge + Lambda |
| --- | --- | --- |
| Rapidez | Minutos | Segundos |
| Código seu | Pouco: há documentos prontos | Todo |
| Novas tentativas | Embutidas, 5 por padrão | Você cuida |
| Melhor para | Configuração errada que persiste | Mudança perigosa que acaba de acontecer |

## Fechar a porta, de verdade

A função recebe o evento, confere **só** o que interessa e desfaz **só** aquela regra:

```py fechar.py
import json, boto3

ec2 = boto3.client("ec2")
PROIBIDAS = {22, 3389, 5432, 3306}

def handler(event, context):
    grupo = event["detail"]["requestParameters"]["groupId"]
    atual = ec2.describe_security_groups(GroupIds=[grupo])["SecurityGroups"][0]
    etiquetas = {t["Key"]: t["Value"] for t in atual.get("Tags", [])}
    if "excecao-ate" in etiquetas:
        return {"grupo": grupo, "feito": "exceção registrada, nada mudou"}

    abertas = [
        {"IpProtocol": r["IpProtocol"], "FromPort": r["FromPort"], "ToPort": r["ToPort"],
         "IpRanges": [{"CidrIp": "0.0.0.0/0"}]}
        for r in atual["IpPermissions"]
        if r.get("FromPort") in PROIBIDAS and any(i["CidrIp"] == "0.0.0.0/0" for i in r["IpRanges"])
    ]
    if abertas:
        ec2.revoke_security_group_ingress(GroupId=grupo, IpPermissions=abertas)
    portas = [r["FromPort"] for r in abertas]
    print(json.dumps({"grupo": grupo, "fechadas": portas, "por": event["detail"]["userIdentity"]["arn"]}))
    return {"grupo": grupo, "feito": f"fechadas {portas}" if portas else "nada a fazer"}
```

Um grupo com o site aberto (certo) e o SSH aberto (errado):

```text saída
portas abertas antes:  [22, 443]
{"grupo": "sg-0a1b2c3d", "fechadas": [22], "por": "arn:aws:sts::123456789012:assumed-role/equipe-loja/davi"}
primeira vez:          fechadas [22]
portas abertas depois: [443]
{"grupo": "sg-0a1b2c3d", "fechadas": [], "por": "arn:aws:sts::123456789012:assumed-role/equipe-loja/davi"}
de novo:               nada a fazer
```

A função leu o grupo **de verdade**, e não confiou só no evento. Rodar duas vezes não estragou nada, o que importa porque o [EventBridge pode entregar o mesmo evento de novo](/conceitos/eventos-pelo-menos-uma-vez-por-que-tudo-repete-na-aws). Essa saída vem do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Ligar ao evento

```json padrao-do-eventbridge.json
{
  "source": ["aws.ec2"],
  "detail-type": ["AWS API Call via CloudTrail"],
  "detail": {
    "eventSource": ["ec2.amazonaws.com"],
    "eventName": ["AuthorizeSecurityGroupIngress", "ModifySecurityGroupRules"]
  }
}
```

Sem uma trilha do CloudTrail ligada na região, esse evento **não chega**. É o primeiro lugar a olhar quando a função nunca é chamada.

## Pelo Config, sem código

```hcl trecho
resource "aws_config_remediation_configuration" "bucket_publico" {
  config_rule_name = "bucket-sem-acesso-publico"
  target_type      = "SSM_DOCUMENT"
  target_id        = "AWSConfigRemediation-ConfigureS3BucketPublicAccessBlock"

  parameter {
    name         = "AutomationAssumeRole"
    static_value = "arn:aws:iam::123456789012:role/quitanda-remediacao"
  }
  parameter {
    name           = "BucketName"
    resource_value = "RESOURCE_ID"
  }

  automatic                  = true
  maximum_automatic_attempts = 5
  retry_attempt_seconds      = 60
}
```

Se as cinco tentativas falharem na janela, o recurso ganha uma **exceção** e o Config para de tentar. Vigie essas exceções, ou o conserto morre em silêncio.

## A escada da confiança

**Um degrau por vez**

```fluxo
1. Só avisar | Duas semanas. Conte os alarmes falsos
2. Um botão | A pessoa aprova, o programa executa
3. Automático em testes | Ninguém acorda se errar
4. Automático em produção | Só o que passou pelos três
```

## Quando não automatizar

- O conserto pode **derrubar** o sistema: desligar instância, trocar chave, apagar.
- Há mais de um conserto possível, e a escolha depende de contexto.
- O recurso é criado por [Terraform](/conceitos/estado-do-terraform). O conserto fecha, o próximo `apply` abre de novo, e os dois brigam para sempre. Corrija no código.
- Uma [política declarativa](/conceitos/politicas-declarativas-na-aws) resolveria sem nada disso.

> [!nao] O papel que conserta
>
> Ele tem poder para mudar coisas em toda a conta, e o código dele roda sozinho. Dê só as ações do conserto, e proteja a função: quem altera a Lambda ganha o papel.

> [!atencao] Avise a pessoa, e não só o canal
>
> "Fechei a porta 22 do grupo da loja, que você abriu às 14h02. Use o [Session Manager](/conceitos/conectar-com-session-manager-no-ec2)." Sem a explicação, ela reabre e conclui que a AWS está com defeito.
