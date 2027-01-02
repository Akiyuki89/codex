> [!definicao]
>
> Se o registro do que aconteceu mora na **mesma conta** do sistema, quem tomar a conta apaga o registro. Por isso, empresas separam duas contas: a de **registros**, um cofre, e a de **segurança**, uma sala de vigilância.

> [!analogia] A caixa-preta do avião
>
> A caixa-preta grava tudo, e **ninguém a bordo** consegue apagar. Ela é laranja, resistente e fica longe da cabine. A torre de controle acompanha todos os voos, sem pilotar nenhum. Se a gravação ficasse em um caderno do piloto, não serviria para investigar o piloto.

```animacao
caixa-preta-do-pagamento-aws
```

## Duas contas, dois trabalhos

| | Conta de registros | Conta de segurança |
|---|---|---|
| Papel | cofre | vigia |
| Guarda | quem fez o quê, tráfego, mudanças | achados e alertas |
| Quem entra | quase ninguém, só leitura | o time de segurança |
| Programas rodando | nenhum | GuardDuty, Security Hub, Config |
| Se for invadida | os arquivos estão travados | os registros estão em outro lugar |

A de registros deve ser **chata**. Cada programa que roda nela é uma porta a mais.

## O caminho de um registro

**Da conta da loja ao cofre**

```fluxo
Alguém muda uma regra | na conta da loja
CloudTrail da organização | grava, e a conta da loja não consegue desligar
Balde na conta de registros | só recebe; trava de exclusão ligada
Conta de segurança | lê, e cruza com as outras contas
Alerta | chega a uma pessoa
```

## O balde que só recebe

A política do balde faz o trabalho pesado. Ela deixa o CloudTrail escrever, desde que a trilha seja a da organização, e recusa conexão sem cadeado:

```json politica-do-balde.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "OCloudTrailEscreve",
      "Effect": "Allow",
      "Principal": { "Service": "cloudtrail.amazonaws.com" },
      "Action": "s3:PutObject",
      "Resource": "arn:aws:s3:::quitanda-registros/AWSLogs/*",
      "Condition": {
        "StringEquals": {
          "aws:SourceArn": "arn:aws:cloudtrail:sa-east-1:123456789012:trail/organizacao"
        }
      }
    },
    {
      "Sid": "SemCadeadoNaoEntra",
      "Effect": "Deny",
      "Principal": "*",
      "Action": "s3:*",
      "Resource": ["arn:aws:s3:::quitanda-registros", "arn:aws:s3:::quitanda-registros/*"],
      "Condition": { "Bool": { "aws:SecureTransport": "false" } }
    }
  ]
}
```

O CloudTrail também precisa de uma frase para consultar o balde (`s3:GetBucketAcl`). Some a ela o [Object Lock](/conceitos/object-lock-arquivos-que-ninguem-apaga-no-s3), para que nem o administrador da conta apague antes do prazo.

## A trava, experimentada

Em um emulador local, com um balde de trava ligada:

```bash
aws s3api create-bucket --bucket quitanda-registros --object-lock-enabled-for-bucket --create-bucket-configuration LocationConstraint=sa-east-1 > /dev/null
aws s3api put-object-lock-configuration --bucket quitanda-registros --object-lock-configuration '{"ObjectLockEnabled":"Enabled","Rule":{"DefaultRetention":{"Mode":"COMPLIANCE","Days":400}}}'
echo '{"evento":"AuthorizeSecurityGroupIngress"}' > registro.json
V=$(aws s3api put-object --bucket quitanda-registros --key AWSLogs/loja/registro.json --body registro.json --query VersionId --output text)
aws s3api get-object-lock-configuration --bucket quitanda-registros --query 'ObjectLockConfiguration.Rule.DefaultRetention.[Mode,Days]' --output text
aws s3api delete-object --bucket quitanda-registros --key AWSLogs/loja/registro.json --version-id "$V" 2>&1 | grep -o 'An error.*'
```

```text saída
COMPLIANCE	400
An error occurred (AccessDenied) when calling the DeleteObject operation: Access Denied
```

O pedido de apagar a versão foi **negado**, e quem pediu era o administrador. Na AWS, o modo `COMPLIANCE` vale até para o usuário raiz. Teste antes com prazo de um dia.

## Delegar, e não usar a conta de gestão

A conta que criou a organização pode tudo em todas. Quanto menos gente entrar nela, melhor. Muitos serviços aceitam um **administrador delegado**: a conta de segurança passa a mandar no GuardDuty de todas, sem ser a dona da organização.

```bash o comando, feito uma vez na conta de gestão
aws organizations register-delegated-administrator \
  --account-id 210987654321 \
  --service-principal guardduty.amazonaws.com
```

Alguns serviços têm um comando próprio para isso; a página de cada um diz qual.

## O que centralizar

```ramos
Quem vai usar este registro?
Uma investigação, daqui a um ano -> centralize, com trava: CloudTrail, Config, login
O time de segurança, hoje -> centralize os achados, e não o log bruto
O programador, para achar um erro -> deixe na conta do sistema
Ninguém sabe dizer -> não guarde, ou guarde por sete dias
```

O CloudWatch também copia logs entre contas da organização por regra. A primeira cópia não paga a entrada no destino, e a guarda é cobrada em cada lugar. Ainda assim, **copiar tudo** dobra a guarda e raramente alguém lê.

Quanto pesa guardar, por mês, 500 GB de registros no S3 e no CloudWatch:

```text no S3
S3 Standard, guardar  500 GB  US$     20,25
-------------------------------------------
Total do mês                  US$     20,25
```

```text no CloudWatch, sem contar a entrada
CloudWatch Logs, guardar  500 GB  US$     20,40
-----------------------------------------------
Total do mês                      US$     20,40
```

O preço de **guardar** é quase igual. O que pesa no CloudWatch é a entrada, cobrada uma vez por GB. Por isso, o registro volumoso que só serve para auditoria vai direto ao S3. Preços de São Paulo, em janeiro de 2027.

## Testar a vigilância

Uma vez por trimestre, faça algo que **deveria** gerar alerta, com aviso ao time: abrir uma porta em uma conta de testes, criar um usuário com chave. Conte os minutos até uma pessoa ser avisada. Se ninguém for avisado, o sistema de segurança é um arquivo caro.

> [!atencao] O cofre com a chave na porta
>
> De que adianta a conta de registros, se o mesmo papel de administrador entra nela e na da loja? Use permissões separadas, para pessoas diferentes, e faça de qualquer entrada ali um alerta. Ela deve ser tão rara que cada acesso vire pergunta.
