> [!definicao]
>
> Uma **regra do Config** olha a foto de um recurso e responde: **conforme** ou **não conforme**. A AWS oferece centenas prontas, as **gerenciadas**. Quando a regra é só da sua empresa, você escreve a **própria**.

> [!analogia] O fiscal da feira
>
> O fiscal tem a lista da prefeitura: balança aferida, lixeira com tampa, extintor na validade. Essas são iguais para todos. A associação acrescentou uma **da casa**: toda banca com placa de preço por quilo. Ele anota, e não fecha a banca. O papel dele é dizer quem está fora.

```animacao
fiscal-da-feira-aws
```

## Uma regra pronta

```json etiquetas.json
{
  "ConfigRuleName": "todo-recurso-tem-dono",
  "Source": { "Owner": "AWS", "SourceIdentifier": "REQUIRED_TAGS" },
  "InputParameters": "{\"tag1Key\": \"dono\"}",
  "Scope": { "ComplianceResourceTypes": ["AWS::S3::Bucket", "AWS::EC2::Instance"] }
}
```

```bash
aws configservice put-config-rule --config-rule file://etiquetas.json
aws configservice describe-config-rules --query 'ConfigRules[].[ConfigRuleName,Source.SourceIdentifier,ConfigRuleState]' --output text
```

```text saída
todo-recurso-tem-dono	REQUIRED_TAGS	ACTIVE
```

Errar o nome do identificador é comum, porque no site ele aparece em minúsculas e com traço:

```bash
aws configservice put-config-rule --config-rule \
  '{"ConfigRuleName": "teste", "Source": {"Owner": "AWS", "SourceIdentifier": "required-tags"}}'
```

```text saída
aws: [ERROR]: An error occurred (InvalidParameterValueException) when calling the PutConfigRule operation: The sourceIdentifier required-tags is invalid.  Please refer to the documentation for a list of valid sourceIdentifiers that can be used when AWS is the Owner
```

O nome do site é `required-tags`. O identificador da API é `REQUIRED_TAGS`.

## Boas primeiras regras

| Identificador | Acusa |
| --- | --- |
| `S3_BUCKET_LEVEL_PUBLIC_ACCESS_PROHIBITED` | Bucket sem bloqueio público |
| `RESTRICTED_INCOMING_TRAFFIC` | Porta sensível aberta para o mundo |
| `ENCRYPTED_VOLUMES` | Disco EBS sem criptografia |
| `RDS_INSTANCE_PUBLIC_ACCESS_CHECK` | Banco exposto |
| `ACCESS_KEYS_ROTATED` | Chave de usuário velha |
| `IAM_POLICY_NO_STATEMENTS_WITH_ADMIN_ACCESS` | Política com `*` em `*` |

## Quando a regra roda

- **Por mudança**: cada foto nova do recurso dispara a avaliação.
- **Periódica**: de hora em hora até uma vez por dia. Serve para o que envelhece, como chave antiga.

## Escrever a própria

Há dois jeitos:

| | Guard | Lambda |
| --- | --- | --- |
| O que é | Uma linguagem curta de comparação | Código seu |
| Precisa manter algo | Não | Uma função e as permissões dela |
| Consulta outros recursos | Não | Sim |

Em **Guard**, "todo banco tem backup de 7 dias ou mais" fica assim:

```text trecho de regra em Guard
rule backup_de_uma_semana when resourceType == "AWS::RDS::DBInstance" {
    configuration.backupRetentionPeriod >= 7
}
```

Em **Lambda**, o esqueleto é sempre o mesmo: receber a foto, julgar e devolver o veredito. Separe o julgamento em uma função pura, e ele se testa sem AWS:

```py regra.py
import json

PROIBIDAS = {22, 3389, 5432, 3306}

def julgar(foto):
    if foto["resourceType"] != "AWS::EC2::SecurityGroup" or foto["configurationItemStatus"] == "ResourceDeleted":
        return "NOT_APPLICABLE", ""
    for regra in foto["configuration"]["ipPermissions"]:
        de, ate = regra.get("fromPort", 0), regra.get("toPort", 65535)
        aberta = any(r["cidrIp"] == "0.0.0.0/0" for r in regra["ipv4Ranges"])
        achadas = sorted(p for p in PROIBIDAS if de <= p <= ate)
        if aberta and achadas:
            return "NON_COMPLIANT", f"portas {achadas} abertas para a internet"
    return "COMPLIANT", ""

def handler(event, context):
    import boto3
    foto = json.loads(event["invokingEvent"])["configurationItem"]
    veredito, motivo = julgar(foto)
    boto3.client("config").put_evaluations(ResultToken=event["resultToken"], Evaluations=[{
        "ComplianceResourceType": foto["resourceType"], "ComplianceResourceId": foto["resourceId"],
        "ComplianceType": veredito, "Annotation": motivo or "ok",
        "OrderingTimestamp": foto["configurationItemCaptureTime"]}])
```

```py testar.py
from regra import julgar

def grupo(de, ate, origem, estado="OK"):
    return {"resourceType": "AWS::EC2::SecurityGroup", "configurationItemStatus": estado,
            "configuration": {"ipPermissions": [{"fromPort": de, "toPort": ate, "ipv4Ranges": [{"cidrIp": origem}]}]}}

print("site        ", julgar(grupo(443, 443, "0.0.0.0/0")))
print("ssh ao mundo", julgar(grupo(22, 22, "0.0.0.0/0")))
print("faixa larga ", julgar(grupo(0, 65535, "0.0.0.0/0")))
print("banco interno", julgar(grupo(5432, 5432, "10.0.0.0/16")))
print("já apagado  ", julgar(grupo(22, 22, "0.0.0.0/0", "ResourceDeleted")))
```

```bash
python3 testar.py
```

```text saída
site         ('COMPLIANT', '')
ssh ao mundo ('NON_COMPLIANT', 'portas [22] abertas para a internet')
faixa larga  ('NON_COMPLIANT', 'portas [22, 3306, 3389, 5432] abertas para a internet')
banco interno ('COMPLIANT', '')
já apagado   ('NOT_APPLICABLE', '')
```

O último caso é esquecido por quase todo mundo. O recurso **apagado** também gera foto, e sem o `NOT_APPLICABLE` a lista enche de fantasmas.

## Pacotes de conformidade

Um *conformance pack* é um arquivo com dezenas de regras, publicado inteiro em uma conta ou na organização. A AWS mantém modelos para PCI, HIPAA e boas práticas por serviço. Cada avaliação é cobrada como a de uma regra avulsa.

Um pacote de 80 regras sobre 500 recursos que mudam pouco cabe em poucos dólares. Sobre 50 mil recursos, faça a conta antes.

## O erro comum

Ligar tudo no primeiro dia e receber três mil achados. Ninguém lê, e em um mês a tela vira paisagem. Ligue **cinco**, zere os cinco, e acrescente mais cinco.

> [!nao] Exceções com data
>
> Um recurso pode ser exceção legítima. Marque-o com uma etiqueta, como `excecao-ate = 2027-06-30`, e faça a regra lê-la. Exceção sem data vira regra.

> [!atencao] Detectar não é impedir
>
> Entre a porta ser aberta e a regra acusar, passam-se minutos. Para o que não pode acontecer **nem por um minuto**, use [controle proativo](/conceitos/barrar-antes-de-criar-controles-proativos-na-aws) ou uma [SCP](/conceitos/o-que-e-uma-scp).
