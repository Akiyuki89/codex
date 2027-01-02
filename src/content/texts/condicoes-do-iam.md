> [!definicao]
>
> O bloco **`Condition`** diz **quando** a frase vale. Ele compara dados que chegam junto com o pedido, chamados de **chaves de contexto**: a região, o endereço de quem chama, se houve MFA, a etiqueta do recurso. Se a comparação falha, é como se a frase **não existisse**.

> [!analogia] A regra da entrega
>
> "O entregador pode deixar a cesta com o vizinho, **se** o morador autorizou **e** for antes das dez da noite." A permissão é a mesma todo dia. O que muda é a situação. Se ninguém sabe dizer se o morador autorizou, a resposta é não.

```animacao
entrega-com-vizinho-aws
```

## Como se lê

```json so-aqui.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::quitanda-notas/*",
    "Condition": {
      "StringEquals": { "aws:RequestedRegion": ["sa-east-1", "us-east-1"] },
      "Bool": { "aws:MultiFactorAuthPresent": "true" }
    }
  }]
}
```

Três níveis: o **operador** (`StringEquals`), a **chave** (`aws:RequestedRegion`) e os **valores** aceitos.

- Dois operadores, ou duas chaves: valem **juntos** (E).
- Dois valores na mesma chave: vale **qualquer um** (OU).

Leia assim: "se a região for São Paulo **ou** Virgínia, **e** tiver entrado com MFA".

## Conferindo com a calculadora

O emulador não avalia condições. Por isso usamos aqui a pequena calculadora que o artigo [como a AWS decide](/conceitos/como-a-aws-decide-permitir-ou-negar) constrói, que segue a regra escrita na documentação. Ela recebe a ação, o recurso, a política e o contexto:

```bash
A="s3:GetObject arn:aws:s3:::quitanda-notas/7.pdf --identidade so-aqui.json"
python3 decide.py $A --contexto aws:RequestedRegion=sa-east-1 --contexto aws:MultiFactorAuthPresent=true
python3 decide.py $A --contexto aws:RequestedRegion=eu-west-1 --contexto aws:MultiFactorAuthPresent=true
python3 decide.py $A --contexto aws:RequestedRegion=sa-east-1
```

```text saída
PERMITIDO  s3:GetObject em arn:aws:s3:::quitanda-notas/7.pdf
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-notas/7.pdf
           ninguém permitiu (negação implícita)
NEGADO     s3:GetObject em arn:aws:s3:::quitanda-notas/7.pdf
           ninguém permitiu (negação implícita)
```

O terceiro caso é o sutil. Ninguém disse que **não** houve MFA. A informação simplesmente não veio, e foi reprovada.

## Chave que não veio

Com chave de acesso fixa, `aws:MultiFactorAuthPresent` **não vem** no pedido. Isso gera duas armadilhas opostas:

| Frase | Sem a chave no pedido |
| --- | --- |
| `Allow` com `"Bool": {"…MFA…": "true"}` | Não vale: ninguém é liberado. Seguro |
| `Deny` com `"Bool": {"…MFA…": "false"}` | Não vale: **ninguém é barrado**. Furo |
| `Deny` com `"BoolIfExists": {"…MFA…": "false"}` | Vale: barra. Correto |

```json sem-mfa-nao.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "*", "Resource": "*" },
    { "Effect": "Deny", "Action": "*", "Resource": "*",
      "Condition": { "BoolIfExists": { "aws:MultiFactorAuthPresent": "false" } } }
  ]
}
```

```bash
sed 's/IfExists//' sem-mfa-nao.json > com-furo.json
python3 decide.py s3:DeleteBucket arn:aws:s3:::quitanda-notas --identidade com-furo.json
python3 decide.py s3:DeleteBucket arn:aws:s3:::quitanda-notas --identidade sem-mfa-nao.json
```

```text saída
PERMITIDO  s3:DeleteBucket em arn:aws:s3:::quitanda-notas
NEGADO     s3:DeleteBucket em arn:aws:s3:::quitanda-notas
           Deny explícito em sem-mfa-nao.json (identidade)
```

Uma palavra de diferença. O sufixo `IfExists` muda o "não sei" para "considere verdadeiro", e em um `Deny` isso significa **barrar**.

## As chaves que mais aparecem

| Chave | Serve para |
| --- | --- |
| `aws:RequestedRegion` | Travar regiões |
| `aws:SourceIp` | Só a rede do escritório. Não funciona através de um endpoint da VPC |
| `aws:SourceVpce` | Só por um [endpoint](/conceitos/interface-endpoints-na-aws) seu |
| `aws:PrincipalOrgID` | Só gente das contas da empresa |
| `aws:PrincipalTag/…` e `aws:ResourceTag/…` | [Permissão por etiqueta](/conceitos/controle-por-etiquetas-abac-na-aws) |
| `aws:SecureTransport` | Recusar conexão sem HTTPS |
| `aws:SourceArn`, `aws:SourceAccount` | Um serviço agindo em nome de quem |
| `aws:ViaAWSService` | Se o pedido veio de um serviço usando a sua credencial |

Cada serviço ainda tem as suas, como `s3:prefix` e `ec2:InstanceType`.

## Os operadores

`StringEquals`, `StringLike` (aceita `*`), `ArnLike`, `NumericLessThan`, `DateGreaterThan`, `Bool`, `IpAddress` e `Null`. Cada um tem a versão `Not` e a versão `IfExists`.

Chaves com **vários** valores, como `aws:TagKeys`, pedem `ForAllValues:` ou `ForAnyValue:` na frente. Cuidado: `ForAllValues` é **verdadeiro para uma lista vazia**. Em um `Allow`, acompanhe-o de `"Null": {"aws:TagKeys": "false"}`.

> [!nao] Região dos serviços globais
>
> IAM, CloudFront e Route 53 respondem em `us-east-1`. Travar tudo em `sa-east-1` sem abrir exceção para eles [quebra a conta](/conceitos/escrever-a-primeira-scp).

> [!atencao] Teste o "não sei"
>
> Para cada condição, faça três testes: valor certo, valor errado e **sem valor**. O terceiro é o que ninguém faz, e é onde mora o furo.
