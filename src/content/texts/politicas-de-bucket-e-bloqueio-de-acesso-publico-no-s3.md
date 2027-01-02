> [!definicao]
>
> A **política de bucket** (*bucket policy*) é um documento JSON preso ao bucket, com quem pode fazer o quê nele. O **bloqueio de acesso público** (*Block Public Access*) é uma trava acima dela: mesmo que alguém escreva uma política liberando para todos, a trava não deixa valer.

> [!analogia] A grade da loja
>
> A quitanda tem um **caderno de regras** na parede: a Jandira mexe no caixa, o entregador só pega os pacotes. E tem a **grade de ferro** na porta. Se alguém escrever no caderno "qualquer um pode entrar", nada acontece enquanto a grade estiver abaixada. O caderno organiza quem é de dentro. A grade protege do engano no caderno.

```animacao
grade-da-loja-aws
```

## Como o S3 decide

```ramos
Alguém pede um arquivo
A trava pública está ligada, e o acesso seria público? -> Negado
Alguma política diz Deny para este caso? -> Negado
É da mesma conta, e a política da pessoa OU a do bucket permite? -> Liberado
É de outra conta, e as DUAS permitem? -> Liberado
Ninguém disse nada? -> Negado
```

A política do [IAM](/conceitos/iam-na-aws) anda com a **pessoa**. A do bucket fica na **porta**. Use a do bucket para três coisas: regra que vale para todos, acesso de outra conta e acesso de um serviço, como o CloudFront.

## Ver a diferença

Um bucket com `fotos/` e `notas/`. Um visitante sem conta pede uma foto:

```text Bucket como nasce
GET /fotos/banana.jpg -> 403
GET /notas/881.xml -> 403
```

Agora a política que libera **só a pasta de fotos** para o mundo:

```json publica.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "FotosParaTodos",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::quitanda-loja/fotos/*"
    }
  ]
}
```

```text Com a política, e sem a trava
GET /fotos/banana.jpg -> 200
GET /notas/881.xml -> 403
```

Essas respostas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack), que não liga a trava. **Na AWS, a trava vem ligada** em todo bucket criado desde abril de 2023, e a política acima é recusada com `AccessDenied` e este motivo:

```text Mensagem, na documentação da AWS
... because public policies are prevented by the BlockPublicPolicy setting in S3 Block Public Access.
```

É a grade fazendo o trabalho dela.

Repare no `/fotos/*` da política. Trocar por `/*` abre também as notas fiscais. Foi assim, com uma linha, que muita empresa apareceu no jornal.

## A trava, peça por peça

| Opção | O que faz |
| --- | --- |
| `BlockPublicAcls` | recusa liberar por ACL |
| `IgnorePublicAcls` | ignora as ACLs públicas que já existem |
| `BlockPublicPolicy` | recusa política pública nova |
| `RestrictPublicBuckets` | anula, para quem é de fora, a política pública que já existe |

Deixe as quatro ligadas, na **conta inteira**. Vale para todos os buckets, de hoje e de amanhã:

```bash
aws s3control put-public-access-block --account-id 123456789012 \
  --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
```

Com várias contas, a [organização](/conceitos/aws-organizations) impõe isso de cima.

**E como os clientes veem as fotos?** Pelo [CloudFront](/conceitos/site-estatico-com-s3-e-cloudfront), com o bucket fechado. Para um arquivo de uma pessoa só, por [link temporário](/conceitos/links-temporarios-presigned-urls-no-s3). Bucket público quase nunca é necessário.

## Três políticas que valem a pena

**Recusar conexão sem HTTPS:**

```json
{
  "Sid": "SoHttps", "Effect": "Deny", "Principal": "*", "Action": "s3:*",
  "Resource": ["arn:aws:s3:::quitanda-loja", "arn:aws:s3:::quitanda-loja/*"],
  "Condition": { "Bool": { "aws:SecureTransport": "false" } }
}
```

**Ler de outra conta**, a 210987654321, só na pasta de relatórios:

```json
{
  "Sid": "ContadorLe", "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::210987654321:role/contador" },
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::quitanda-loja/relatorios/*"
}
```

**Fechar as notas** para todos, menos um papel:

```json notas.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "NotasSoParaOFiscal", "Effect": "Deny", "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::quitanda-loja/notas/*",
      "Condition": {
        "StringNotLike": { "aws:PrincipalArn": "arn:aws:iam::123456789012:role/quitanda-fiscal" }
      }
    }
  ]
}
```

Para provar a última, a Ana recebeu `s3:*` em tudo no IAM dela. Com essa política no bucket, ela lista e tenta ler:

```bash ler.sh
aws s3api list-objects-v2 --bucket quitanda-loja --query 'Contents[].Key' --output text

for arquivo in fotos/banana.jpg notas/881.xml; do
  aws s3api get-object --bucket quitanda-loja --key $arquivo baixado >/dev/null 2>&1 \
    && echo "$arquivo: leu" || echo "$arquivo: negado"
done
```

```text saída
fotos/banana.jpg	notas/881.xml
fotos/banana.jpg: leu
notas/881.xml: negado
```

O `Deny` venceu o `s3:*`. Na AWS, o erro completo é um `AccessDenied` que ainda diz o motivo: `with an explicit deny in a resource-based policy`.

## Dois recursos diferentes

O erro mais comum ao escrever é confundir o bucket com o que há dentro:

| Ação | `Resource` |
| --- | --- |
| `s3:ListBucket` | `arn:aws:s3:::quitanda-loja` |
| `s3:GetObject`, `s3:PutObject` | `arn:aws:s3:::quitanda-loja/*` |

`ListBucket` com `/*` no fim não funciona. E, sem `ListBucket`, pedir um arquivo **que não existe** devolve 403 em vez de 404, o que faz muita gente procurar erro de permissão onde há erro de nome.

## E as ACLs?

São o sistema antigo, de permissão por arquivo. Nos buckets novos já vêm **desligadas** (*Bucket owner enforced*), e é assim que devem ficar. Se um tutorial manda usar `--acl public-read`, ele é velho.

> [!atencao] Cuidado para não se trancar para fora
>
> Um `Deny` com `Principal: "*"` e `s3:*` pega **você também**. Se a condição estiver errada, ninguém mais edita a política, nem o administrador. Nesse caso, a conta raiz ainda consegue apagá-la. Teste antes em um bucket vazio, e nunca negue `s3:PutBucketPolicy` sem exceção.
