> [!definicao]
>
> Toda chave do KMS tem uma **política da chave** (*key policy*), e ela tem a palavra final: o IAM só vale se a política da chave **deixar o IAM opinar**. A **rotação** troca, por dentro, o segredo da chave, sem mudar o nome nem o código dela.

> [!analogia] O carimbo do cartório
>
> O cartório troca o **carimbo** todo ano e guarda os velhos em uma gaveta numerada. Documento novo leva o carimbo novo. Documento de 2019 se confere com o de 2019, que está na gaveta. Ninguém sai pela cidade recarimbando papéis. E há quem **guarda** os carimbos e quem **carimba**, e não são a mesma pessoa.

```animacao
carimbo-do-cartorio-aws
```

## A frase que confunde

Toda chave nasce com isto:

```json
{
  "Sid": "Enable IAM User Permissions",
  "Effect": "Allow",
  "Principal": { "AWS": "arn:aws:iam::123456789012:root" },
  "Action": "kms:*",
  "Resource": "*"
}
```

Parece dar tudo ao [usuário root](/conceitos/usuario-root-e-mfa-na-aws). Não dá só a ele. `:root` aqui significa **a conta**, e a frase diz: "nesta chave, as políticas do IAM valem". Sem ela, só quem estiver escrito na política da chave consegue algo. E, se ninguém estiver, **a chave fica órfã**, e só o suporte da AWS resolve.

## Uma política com papéis separados

```json politica-da-chave.json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ContaPodeDelegarPeloIAM",
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::123456789012:root" },
      "Action": ["kms:Describe*", "kms:Get*", "kms:List*", "kms:PutKeyPolicy"],
      "Resource": "*"
    },
    {
      "Sid": "QuemAdministra",
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::123456789012:role/seguranca" },
      "Action": ["kms:EnableKey*", "kms:DisableKey*", "kms:PutKeyPolicy", "kms:TagResource", "kms:ScheduleKeyDeletion", "kms:CancelKeyDeletion"],
      "Resource": "*"
    },
    {
      "Sid": "QuemUsa",
      "Effect": "Allow",
      "Principal": { "AWS": "arn:aws:iam::123456789012:role/quitanda-recibos" },
      "Action": ["kms:Decrypt", "kms:GenerateDataKey"],
      "Resource": "*",
      "Condition": { "StringEquals": { "kms:ViaService": "s3.sa-east-1.amazonaws.com" } }
    }
  ]
}
```

O `kms:ViaService` é a melhor linha do arquivo. O programa usa a chave **só através do S3**. Com a credencial dele em outro lugar, chamar o KMS direto não funciona.

```text saída da calculadora
recibos lê pelo S3                     PERMITIDO
recibos chama o KMS direto             NEGADO
recibos agenda a exclusão              NEGADO
segurança agenda a exclusão            PERMITIDO
segurança lê uma nota                  NEGADO
```

Quem administra não lê. Quem lê não destrói. As respostas são da [calculadora de decisões](/conceitos/como-a-aws-decide-permitir-ou-negar).

Há uma ressalva honesta: quem tem `PutKeyPolicy` pode se dar a leitura. A diferença é que isso deixa um evento no CloudTrail, e dá para pôr um alarme nele.

## De outra conta

Para a conta B usar a chave da conta A, são **dois** sins: a política da chave, em A, cita B; e o IAM, em B, permite a ação com o ARN completo da chave. O apelido não atravessa contas. Faltando um dos dois, o erro fala em `kms:Decrypt`, mesmo que você tenha pedido um arquivo do S3.

## Grants

Um **grant** é uma permissão que se cria na hora, por programa, para um uso só. Os serviços se servem deles: ao ligar uma instância com disco cifrado, o EC2 cria um grant. Uma política que bloqueia `kms:CreateGrant` faz a instância desligar logo depois de ligar, com `Client.InternalError` no motivo. É um dos erros mais difíceis de adivinhar.

Permita, com a condição `kms:GrantIsForAWSResource`.

## O que a rotação faz

```bash
CHAVE=$(aws kms create-key --query KeyMetadata.KeyId --output text)
echo "nota de 2026" > n.txt
aws kms encrypt --key-id $CHAVE --plaintext fileb://n.txt --query CiphertextBlob --output text | base64 -d > n.cifrada

aws kms enable-key-rotation --key-id $CHAVE --rotation-period-in-days 180
aws kms rotate-key-on-demand --key-id $CHAVE > /dev/null
aws kms list-key-rotations --key-id $CHAVE --query 'length(Rotations)'
aws kms decrypt --ciphertext-blob fileb://n.cifrada --query Plaintext --output text | base64 -d
```

```text saída
1
nota de 2026
```

Houve uma rotação, e a nota antiga continuou abrindo, **sem informar versão nenhuma**. O KMS sabe qual material usar.

| | Automática | Por pedido |
| --- | --- | --- |
| Prazo | 90 a 2.560 dias, 365 por padrão | Quando quiser |
| Limite | Nenhum | 25 por chave, no total |
| Material importado | Não | Sim |
| Custo | US$ 1 por mês nas **duas** primeiras rotações | Igual |

Uma chave com várias rotações para em US$ 3 por mês.

## O que a rotação não faz

- **Não recifra** dados antigos. Eles continuam presos ao material antigo.
- **Não expulsa** quem tem permissão. Quem podia decifrar continua podendo.
- **Não troca** as chaves de dados que alguém já tenha copiado.

Se uma credencial vazou, o conserto é tirar a permissão. Se o **dado** foi lido, rotação nenhuma o recolhe.

Ela serve para limitar quanto dado depende de um único material, e para cumprir normas que a exigem.

## Destruir

**Com a mão no freio**

```fluxo
Último uso | Veja a data que o KMS registra
Desativar | Um mês. Quebrou? Reative
Agendar | 30 dias de espera, com alarme
Fim | Nem a AWS recupera
```

A condição `kms:TrailingDaysWithoutKeyUsage`, de 2026, permite escrever a regra "ninguém agenda a exclusão de chave usada nos últimos 90 dias".

> [!nao] Material importado e assimétricas
>
> Chave assimétrica e HMAC não têm rotação automática. Cria-se outra e muda-se o apelido. Planeje: quem valida a sua assinatura precisa receber a chave pública nova antes.

> [!atencao] O apelido não protege
>
> Um papel com `kms:UpdateAlias` pode apontar `alias/quitanda-notas` para **outra** chave. Os dados novos passam a ser cifrados com ela. Trate `UpdateAlias` como ação de administrador.
