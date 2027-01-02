> [!definicao]
>
> Um **perímetro de dados** é um conjunto de regras que garante: só **identidades confiáveis** acessam **recursos confiáveis**, a partir de **redes esperadas**. Não é um produto. São condições escritas em três tipos de política, que valem para a empresa inteira por baixo das permissões do dia a dia.

> [!analogia] O laboratório da fábrica
>
> No laboratório da receita secreta valem três regras ao mesmo tempo. Só entra **funcionário**. Funcionário só mexe em frasco **da fábrica**, e não traz nem leva frasco de fora. E só se trabalha **ali dentro**, nunca em casa. Crachá roubado não abre nada na rua.

```animacao
laboratorio-da-fabrica-aws
```

## As três cercas

| Cerca | Pergunta | Condição | Onde se escreve |
| --- | --- | --- | --- |
| **Identidade** | Quem pede é da casa? | `aws:PrincipalOrgID` | [RCP](/conceitos/resource-control-policies-rcps-na-aws) e política do endpoint |
| **Recurso** | O que é pedido é da casa? | `aws:ResourceOrgID` | [SCP](/conceitos/o-que-e-uma-scp) e política do endpoint |
| **Rede** | Vem de onde eu espero? | `aws:SourceIp`, `aws:SourceVpc` | SCP e RCP |

## O que cada uma impede

```ramos
A situação
Um bucket ficou aberto para o mundo, por engano -> Identidade
Um funcionário copia dados para a conta pessoal dele -> Recurso
Uma credencial vazou e é usada de outro lugar -> Rede
Um programa malicioso, dentro da sua VPC, usa a credencial DELE -> Endpoint
```

O quarto caso é o mais sutil. A credencial não é sua, o bucket não é seu, mas os **dados** são. Nem SCP nem RCP enxergam. Só a política do [endpoint](/conceitos/interface-endpoints-na-aws), por onde o tráfego passa.

## Os textos

A cerca do recurso e a da rede, na SCP:

```json scp.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "*", "Resource": "*" },
    { "Sid": "SoRecursosDaCasa", "Effect": "Deny", "Action": ["s3:*", "sqs:*", "dynamodb:*"], "Resource": "*",
      "Condition": { "StringNotEqualsIfExists": { "aws:ResourceOrgID": "o-quitanda123" } } },
    { "Sid": "SoDasRedesEsperadas", "Effect": "Deny", "Action": ["s3:*", "sqs:*", "dynamodb:*"], "Resource": "*",
      "Condition": {
        "NotIpAddressIfExists": { "aws:SourceIp": ["203.0.113.0/24"] },
        "StringNotEqualsIfExists": { "aws:SourceVpc": ["vpc-0loja"] },
        "BoolIfExists": { "aws:ViaAWSService": "false", "aws:PrincipalIsAWSService": "false" }
      } }
  ]
}
```

A da identidade, na RCP:

```json rcp.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "*", "Resource": "*" },
    { "Sid": "SoIdentidadesDaCasa", "Effect": "Deny", "Action": ["s3:*", "sqs:*"], "Resource": "*",
      "Condition": {
        "StringNotEqualsIfExists": { "aws:PrincipalOrgID": "o-quitanda123" },
        "BoolIfExists": { "aws:PrincipalIsAWSService": "false" }
      } }
  ]
}
```

Na regra da rede, as condições se somam com **e**: nega quando **não** é o IP do escritório **e não** é a VPC **e não** é um serviço da AWS agindo por você. Uma delas sendo verdadeira, o pedido passa.

O `aws:ViaAWSService` é o que evita quebrar tudo. Quando o Athena lê o S3 a seu pedido, o endereço de origem é o da **AWS**. Sem essa linha, o Athena para no mesmo dia.

## Conferir

```text saída da calculadora
programa da loja, dentro da VPC              PERMITIDO
escritório, pelo navegador                   PERMITIDO
credencial da loja, usada na rua             NEGADO
Athena lendo a pedido da Ana                 PERMITIDO
funcionário copia para bucket pessoal        NEGADO
estranho lê bucket aberto por engano         NEGADO
```

As três recusas são as três cercas, uma de cada. A [calculadora](/conceitos/como-a-aws-decide-permitir-ou-negar) usa só as políticas que alcançam cada caso: a SCP não pesa sobre o estranho, e a RCP não pesa sobre o bucket pessoal.

## A cerca do endpoint

```json politica-do-endpoint.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",
    "Action": "*",
    "Resource": "*",
    "Condition": { "StringEquals": {
      "aws:PrincipalOrgID": "o-quitanda123",
      "aws:ResourceOrgID": "o-quitanda123"
    } }
  }]
}
```

"Por esta porta, só gente da casa, e só para coisa da casa." A política **padrão** de um endpoint libera tudo para todos, e quase ninguém a muda.

Uma surpresa comum: o `yum` da máquina para de funcionar. Os pacotes do Amazon Linux ficam em buckets **da AWS**, fora da sua organização. Libere esses ARNs, com `s3:GetObject`.

## As exceções de sempre

| Quem | Como tratar |
| --- | --- |
| Serviço da AWS agindo sozinho (CloudTrail) | `aws:PrincipalIsAWSService` |
| Serviço agindo por você (Athena) | `aws:ViaAWSService` |
| Service-linked role | SCP e RCP já não o alcançam |
| Parceiro que lê um bucket | `aws:PrincipalAccount` na RCP, com lista curta |
| Buckets públicos da AWS e de terceiros | `s3:GetObject` liberado, **gravar** nunca |

## Por onde começar

**Do mais seguro para o mais arriscado**

```fluxo
Identidade | Quase nada legítimo quebra
Recurso | Aparecem parceiros e buckets públicos
Endpoint | Aparecem os pacotes do sistema
Rede | Aparece tudo que você não sabia que existia
```

Em cada passo: liste com o [Access Analyzer](/conceitos/iam-access-analyzer) e o CloudTrail, pendure em uma OU pequena, espere o fechamento do mês, e só então suba.

A cerca da **rede** para pessoas é a mais difícil: trabalho remoto e viagem. Muita empresa a aplica só aos papéis de **programas**, e deixa as pessoas com MFA e sessão curta. É um bom acordo.

## O que escapa

Dados saem também pelo que não é API da AWS: um upload para um site qualquer, pela internet. Isso é do [firewall de rede](/conceitos/aws-network-firewall) e das regras de saída. E quem pode **ler** sempre pode copiar da tela.

> [!nao] Não escreva do zero
>
> A AWS mantém um repositório público com esses textos comentados, com as exceções por serviço. Parta dele: as listas mudam toda vez que um serviço novo aparece.

> [!atencao] `IfExists` tem dois gumes
>
> Em uma **negação**, `IfExists` faz valer também para quem não traz a informação. Em uma **permissão**, faz o contrário: abre. Copiar a condição de um `Deny` para um `Allow` inverte a segurança sem nenhum erro na tela.
