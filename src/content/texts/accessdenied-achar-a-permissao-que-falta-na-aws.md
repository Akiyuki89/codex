> [!definicao]
>
> **AccessDenied** é a AWS dizendo "entendi o pedido e não deixo". A conta existe, a rede funciona e a assinatura confere. O que faltou foi **permissão**, ou alguma regra proibiu de propósito.

> [!analogia] O porteiro do show
>
> O porteiro barra você. Pode ser que **seu nome não esteja na lista**. Pode ser que esteja, e exista um aviso: "**este não entra**". Também pode ser que você tenha mostrado o **ingresso do seu irmão**. Brigar na porta não resolve nenhum dos três. Perguntar qual é o caso resolve todos.

```animacao
porteiro-do-show-aws
```

## O sintoma

O programa da quitanda lê as notas fiscais em um bucket. Na máquina de quem desenvolve, funciona. No ar, não. A política dele parece correta:

```json politica.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:GetObject", "s3:ListBucket"],
      "Resource": "arn:aws:s3:::quitanda-notas/*"
    }
  ]
}
```

```bash leitura.sh
aws s3 cp s3://quitanda-notas/1482.txt -
aws s3 ls s3://quitanda-notas
aws sns list-topics
```

```text rodando com o usuário do programa, em um emulador
nota 1482: 3 cestas
aws: [ERROR]: An error occurred (AccessDenied) when calling the ListObjectsV2 operation: Access Denied
aws: [ERROR]: An error occurred (AccessDenied) when calling the ListTopics operation: User: arn:aws:iam::123456789012:user/leitor-de-notas is not authorized to perform: sns:ListTopics
```

A leitura passou. A listagem e o SNS, não. São dois defeitos diferentes, e a mensagem do S3 é a que menos ajuda.

## Passo 1: quem sou eu?

```bash eu.sh
aws sts get-caller-identity --query Arn --output text
```

```text saída
arn:aws:iam::123456789012:user/leitor-de-notas
```

Esse comando não exige permissão nenhuma. Faça dele o primeiro. Surpresas comuns:

- o terminal está em **outro perfil**, ou em outra conta;
- o contêiner usa o papel de **execução**, e a permissão foi posta no papel da **task**;
- há uma chave velha em uma variável de ambiente, que [vence o resto](/conceitos/credenciais-a-ordem-de-busca-na-aws).

## Passo 2: ler a mensagem inteira

Na AWS de verdade, a maior parte das mensagens segue este formato, da documentação:

```text
User USUÁRIO is not authorized to perform AÇÃO on RECURSO because CONTEXTO
```

O **CONTEXTO** é a parte que diz onde consertar:

| O fim da mensagem | O que houve | Onde mexer |
|---|---|---|
| `because no identity-based policy allows…` | ninguém permitiu | política do usuário ou papel |
| `because no resource-based policy allows…` | o recurso não conhece você | política do bucket, da fila, da chave |
| `because no service control policy allows…` | a empresa não liberou | [SCP](/conceitos/o-que-e-uma-scp), com quem cuida da organização |
| `because no permissions boundary allows…` | o teto da pessoa é mais baixo | o limite de permissões |
| `because no VPC endpoint policy allows…` | a porta da rede barrou | política do endpoint |
| `with an explicit deny in a … policy` | alguém **proibiu** | a política citada; acrescentar `Allow` não adianta |

A última linha é a divisão mais importante. Se ninguém permitiu, você **acrescenta**. Se alguém proibiu, nenhuma permissão do mundo passa por cima: o `Deny` precisa mudar.

## Passo 3: conferir ação e recurso

No nosso caso, `s3:ListBucket` está na política. Então por que foi negado? Por causa do **recurso**:

| Ação | Age sobre | ARN |
|---|---|---|
| `s3:GetObject`, `s3:PutObject` | um arquivo | `arn:aws:s3:::quitanda-notas/*` |
| `s3:ListBucket` | o balde | `arn:aws:s3:::quitanda-notas`, **sem** a barra |

O comando `s3 ls` chama `ListObjectsV2`, que pede a permissão `s3:ListBucket`. O nome da **chamada** e o da **permissão** nem sempre são iguais. A tabela oficial se chama *Service Authorization Reference*.

```json corrigida.json
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::quitanda-notas/*" },
    { "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::quitanda-notas" }
  ]
}
```

```text a mesma leitura, com a política corrigida
nota 1482: 3 cestas
2027-01-02 05:35:10         20 1482.txt
aws: [ERROR]: An error occurred (AccessDenied) when calling the ListTopics operation: User: arn:aws:iam::123456789012:user/leitor-de-notas is not authorized to perform: sns:ListTopics
```

O SNS continua negado, e está certo: esse programa não precisa dele. Nem todo `AccessDenied` é defeito.

## Quando a mensagem não conta tudo

**S3, arquivo que não existe.** Sem `s3:ListBucket`, pedir um arquivo inexistente devolve 403, e não 404. A AWS não confirma nem a ausência. Antes de mexer na política, confira o nome.

**Arquivo cifrado.** Você tem `s3:GetObject`, e falta `kms:Decrypt` na chave. O erro cita o KMS no meio do texto.

**EC2, com código embaralhado.** Um `UnauthorizedOperation` traz um bloco ilegível. Abra com:

```bash exemplo para a sua conta
aws sts decode-authorization-message --encoded-message "$CODIGO" --query DecodedMessage --output text
```

**Nenhuma pista.** O [CloudTrail](/conceitos/quem-fez-o-que-na-conta-no-cloudtrail) guarda a chamada recusada, com quem pediu, a ação e o recurso. A leitura de objetos do S3 só aparece ali se você ligou os eventos de dados.

## A ordem para não se perder

```ramos
O que a mensagem diz?
Um usuário que eu não esperava -> credencial errada; conserte o perfil ou o papel
Ninguém permitiu, e a ação está na política -> o ARN não bate; confira barra, região e conta
Ninguém permitiu, e a ação não está lá -> acrescente só ela, só naquele recurso
Proibição explícita -> ache o Deny citado e entenda por que existe
Funciona às vezes -> condição: horário, IP, MFA, etiqueta ou rede
```

Mudou a política e continua negado? Espere alguns segundos. O IAM leva um tempo para espalhar a mudança. E se o programa usa `AssumeRole`, confira a **política de confiança** do papel, que é outra.

> [!atencao] O asterisco das seis da tarde
>
> Com o sistema parado, alguém põe `"Action": "*"`, e tudo volta. Ninguém tira depois. Se precisar mesmo de um atalho, abra só o **serviço** com defeito, anote a hora e marque a correção para o dia seguinte. Um papel com acesso total em um programa exposto à internet transforma qualquer falha em perda da conta.
