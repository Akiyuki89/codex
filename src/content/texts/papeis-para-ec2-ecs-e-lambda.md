> [!definicao]
>
> Um programa dentro da AWS não deve ter **chave nenhuma**. O lugar onde ele roda recebe um **papel**, e a plataforma entrega ao programa credenciais temporárias, renovadas sozinhas. O código só cria o cliente, sem dizer com que identidade.

> [!analogia] O uniforme do turno
>
> O padeiro não leva de casa a chave da padaria. Ao entrar na cozinha, há um **uniforme** no cabide com o que aquele posto pode abrir, e a lavanderia troca por outro limpo várias vezes ao dia. Se o padeiro muda de posto, muda o uniforme. Ninguém precisa devolver chave.

```animacao
uniforme-do-posto-aws
```

## O código é o mesmo em todo lugar

```py quem_sou.py
import boto3

def handler(event, context):
    eu = boto3.client("sts").get_caller_identity()
    return {"identidade": eu["Arn"]}
```

Nenhuma chave, nenhum arquivo. Vamos publicar como Lambda com o papel `quitanda-recibos` e perguntar quem ela é. A função roda de verdade, em um [emulador local](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```json confianca.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "lambda.amazonaws.com" },
    "Action": "sts:AssumeRole"
  }]
}
```

```bash
aws iam create-role --role-name quitanda-recibos --assume-role-policy-document file://confianca.json \
  --query Role.Arn --output text
aws lambda create-function --function-name quem-sou --runtime python3.13 --handler quem_sou.handler \
  --role arn:aws:iam::123456789012:role/quitanda-recibos --zip-file fileb://funcao.zip \
  --query FunctionArn --output text
aws lambda wait function-active-v2 --function-name quem-sou
aws lambda invoke --function-name quem-sou resposta.json --query StatusCode
cat resposta.json
```

```text saída
arn:aws:iam::123456789012:role/quitanda-recibos
arn:aws:lambda:sa-east-1:123456789012:function:quem-sou
200
{"identidade": "arn:aws:sts::123456789012:assumed-role/quitanda-recibos/quem-sou"}
```

A função responde que é o papel `quitanda-recibos`, com o nome da função como nome de sessão. É isso que vai aparecer no CloudTrail.

## Onde o papel se prende

| Serviço | Como se liga | Quem confia (`Service`) |
| --- | --- | --- |
| **Lambda** | Um **papel de execução** por função | `lambda.amazonaws.com` |
| **ECS** | `taskRoleArn` e `executionRoleArn`, na task | `ecs-tasks.amazonaws.com` |
| **EC2** | Um **instance profile**, que embrulha o papel | `ec2.amazonaws.com` |
| **EKS** | [Pod Identity](/conceitos/permissoes-para-pods-no-eks) | `pods.eks.amazonaws.com` |

## ECS: dois papéis, um erro clássico

**A vida de uma task**

```fluxo
Papel de execução | O ECS baixa a imagem do ECR, lê o segredo, abre o log
A task começa | Daqui em diante, entra o outro
Papel da task | O SEU código lê o DynamoDB, grava no S3
```

- A task **nem sobe**, com `unable to pull secrets or registry auth`? É o papel de **execução**.
- Ela sobe, e o código recebe `AccessDenied`? É o papel da **task**.

Pôr todas as permissões nos dois "para garantir" funciona, e dá ao seu código o poder de ler segredos que só a preparação precisava.

## EC2: o embrulho

No EC2, o papel precisa de uma caixa chamada *instance profile*. O console cria os dois juntos, com o mesmo nome. Pela CLI ou pelo Terraform, são peças separadas:

```hcl papel.tf
resource "aws_iam_role" "servidor" {
  name = "quitanda-servidor"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "sts:AssumeRole", Principal = { Service = "ec2.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy_attachment" "acesso_sem_ssh" {
  role       = aws_iam_role.servidor.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

resource "aws_iam_instance_profile" "servidor" {
  name = "quitanda-servidor"
  role = aws_iam_role.servidor.name
}
```

```text saída do terraform validate
Success! The configuration is valid.
```

O programa busca a credencial em um endereço que só existe de dentro da máquina, `169.254.169.254`. Exija a [versão 2 desse serviço](/conceitos/metadados-da-instancia-imdsv2-no-ec2): ela impede que um defeito do site seja usado para pedir a credencial por fora.

## Como o SDK acha

Ele procura em uma [ordem fixa](/conceitos/credenciais-a-ordem-de-busca-na-aws): variáveis de ambiente, arquivos, e por fim o papel do lugar. Consequência: uma variável `AWS_ACCESS_KEY_ID` esquecida no `Dockerfile` **vence** o papel. O programa roda com a identidade errada, e a política certa parece não funcionar.

Rode `aws sts get-caller-identity` de dentro do contêiner. Se aparecer `user/…` no lugar de `assumed-role/…`, há uma chave escondida.

## E fora da AWS?

Um servidor no escritório também pode ter credencial temporária, com o **IAM Roles Anywhere**: a máquina apresenta um [certificado](/conceitos/certificados-privados-e-mtls-na-aws) e recebe uma sessão. O serviço não cobra; a autoridade certificadora pode cobrar.

> [!nao] Um papel por programa
>
> Dez funções com o mesmo papel têm, cada uma, a soma das permissões das dez. Custa zero criar dez papéis, e o dia do vazamento fica dez vezes menor.

> [!atencao] `Unable to locate credentials`
>
> No seu computador, falta entrar com `aws login` ou `aws sso login`. Na AWS, falta ligar o papel. Nos dois casos, a resposta **não** é criar uma chave fixa.
