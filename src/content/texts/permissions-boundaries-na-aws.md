> [!definicao]
>
> Um **permissions boundary** (limite de permissões) é uma política usada como **teto** de um usuário ou papel. Ela não libera nada. Ela diz: "ainda que alguém lhe dê mais, **daqui você não passa**". O que vale é a **interseção** das duas listas.

> [!analogia] O cartão do mercado
>
> A Jandira deu ao filho um cartão para as compras da semana. A lista diz: arroz, sabão, chocolate. O **cartão** só passa até US$ 50. Uma lista maior não aumenta o limite do cartão, e um cartão com limite alto não compra sozinho. Compra-se o que está **na lista** e **cabe no cartão**.

```animacao
lista-e-cartao-aws
```

## Duas listas, uma interseção

```json limite.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:*", "dynamodb:*", "logs:*", "lambda:*"],
    "Resource": "*"
  }]
}
```

```json permissoes.json
{
  "Version": "2012-10-17",
  "Statement": [{ "Effect": "Allow", "Action": ["s3:GetObject", "ec2:RunInstances"], "Resource": "*" }]
}
```

Com a calculadora de [como a AWS decide](/conceitos/como-a-aws-decide-permitir-ou-negar):

```bash
P="--identidade permissoes.json --limite limite.json"
python3 decide.py s3:GetObject arn:aws:s3:::quitanda-fotos/a.jpg $P
python3 decide.py ec2:RunInstances "*" $P
python3 decide.py dynamodb:PutItem "*" $P
```

```text saída
PERMITIDO  s3:GetObject em arn:aws:s3:::quitanda-fotos/a.jpg
NEGADO     ec2:RunInstances em *
           limite.json (limite) não permite
NEGADO     dynamodb:PutItem em *
           ninguém permitiu (negação implícita)
```

- `s3:GetObject` está nas duas: passa.
- `ec2:RunInstances` está na lista e não cabe no cartão.
- `dynamodb:PutItem` cabe no cartão, e **ninguém pôs na lista**.

## Para que serve de verdade

Toda equipe que publica Lambda precisa **criar papéis**. Só que quem cria papéis pode criar um papel com `*` e usá-lo. Dar `iam:CreateRole` puro é dar a conta inteira, com um passo a mais. É a chamada escalada de privilégio, e o limite fecha essa porta:

```json equipe-cria-papeis.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "SoCriaPapelComOTeto",
      "Effect": "Allow",
      "Action": ["iam:CreateRole", "iam:PutRolePolicy", "iam:AttachRolePolicy", "iam:PutRolePermissionsBoundary"],
      "Resource": "arn:aws:iam::123456789012:role/equipe-entregas/*",
      "Condition": {
        "StringEquals": { "iam:PermissionsBoundary": "arn:aws:iam::123456789012:policy/teto-das-equipes" }
      }
    },
    {
      "Sid": "NinguemMexeNoTeto",
      "Effect": "Deny",
      "Action": ["iam:DeleteRolePermissionsBoundary", "iam:CreatePolicyVersion",
                 "iam:SetDefaultPolicyVersion", "iam:DeletePolicyVersion", "iam:DeletePolicy"],
      "Resource": ["arn:aws:iam::123456789012:policy/teto-das-equipes",
                   "arn:aws:iam::123456789012:role/equipe-entregas/*"]
    }
  ]
}
```

Três cuidados em um texto só: o papel nasce **com** o teto, nasce em uma **pasta** da equipe (`/equipe-entregas/`), e ninguém tira o teto nem muda o texto dele.

Conferindo as quatro tentativas:

```bash
T=arn:aws:iam::123456789012:policy/teto-das-equipes
R=arn:aws:iam::123456789012:role
python3 decide.py iam:CreateRole $R/equipe-entregas/api --identidade equipe-cria-papeis.json --contexto iam:PermissionsBoundary=$T
python3 decide.py iam:CreateRole $R/equipe-entregas/api --identidade equipe-cria-papeis.json
python3 decide.py iam:CreateRole $R/admin --identidade equipe-cria-papeis.json --contexto iam:PermissionsBoundary=$T
python3 decide.py iam:CreatePolicyVersion $T --identidade equipe-cria-papeis.json
```

```text saída
PERMITIDO  iam:CreateRole em arn:aws:iam::123456789012:role/equipe-entregas/api
NEGADO     iam:CreateRole em arn:aws:iam::123456789012:role/equipe-entregas/api
           ninguém permitiu (negação implícita)
NEGADO     iam:CreateRole em arn:aws:iam::123456789012:role/admin
           ninguém permitiu (negação implícita)
NEGADO     iam:CreatePolicyVersion em arn:aws:iam::123456789012:policy/teto-das-equipes
           Deny explícito em equipe-cria-papeis.json (identidade)
```

## Ligar o teto em um papel

```bash
aws iam create-policy --policy-name teto-das-equipes --policy-document file://limite.json --query Policy.Arn --output text
aws iam create-role --role-name api --path /equipe-entregas/ --assume-role-policy-document file://confianca.json \
  --permissions-boundary arn:aws:iam::123456789012:policy/teto-das-equipes \
  --query 'Role.[Arn,PermissionsBoundary.PermissionsBoundaryArn]' --output text
```

```text saída
arn:aws:iam::123456789012:policy/teto-das-equipes
arn:aws:iam::123456789012:role/equipe-entregas/api	arn:aws:iam::123456789012:policy/teto-das-equipes
```

Essa saída vem do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). No Terraform, o campo é `permissions_boundary` do `aws_iam_role`.

## Limite, SCP ou política de sessão

| Teto | Vale para | Quem põe |
| --- | --- | --- |
| **Limite** | Um usuário ou papel | O administrador da conta |
| **[SCP](/conceitos/o-que-e-uma-scp)** | Contas inteiras | A conta de gestão da organização |
| **Política de sessão** | Uma sessão, enquanto dura | Quem assume o papel |

Os três só **tiram**. Nenhum dá.

## O erro comum

`AccessDenied` com a política certa na mão. Na AWS, a mensagem diz `because no permissions boundary allows the … action`. Muita gente lê "no … allows" e vai mexer na política de identidade, que já estava boa.

> [!nao] Uma exceção para saber
>
> Uma política de recurso que cita **o ARN de um usuário do IAM** na mesma conta não é cortada pelo limite. Com papel, o limite corta. É mais um motivo para usar papéis.

> [!atencao] Não é para todo mundo
>
> Se só duas pessoas criam papéis, e por um pipeline revisado, o limite é trabalho a mais. Ele compensa quando **várias equipes** dividem a conta e precisam de autonomia.
