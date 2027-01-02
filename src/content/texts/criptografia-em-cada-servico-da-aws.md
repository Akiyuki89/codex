> [!definicao]
>
> **Em repouso** é o dado parado: no disco, no backup, na cópia. **Em trânsito** é o dado viajando entre máquinas. São duas proteções diferentes, e cada serviço da AWS tem um padrão para cada uma. Esta é a tabela para consultar **antes** de criar.

> [!analogia] A carne do açougue
>
> A carne fica na **câmara fria** do açougue e viaja na **caixa térmica** até a sua casa. Câmara perfeita não salva a carne levada no sol. Caixa boa não adianta se a câmara quebrou. E quem deixou a carne fora não resolve ligando a câmara no dia seguinte: precisa **começar de novo**.

```animacao
carne-do-acougue-aws
```

## Em repouso

| Serviço | Já vem cifrado? | O que decidir |
| --- | --- | --- |
| **S3** | Sim, desde 2023 | Chave sua (SSE-KMS) ou da AWS (SSE-S3) |
| **DynamoDB** | Sempre | Qual das três chaves |
| **SQS** | Sim, filas novas | Chave sua, se outra conta ou auditoria pedir |
| **CloudWatch Logs** | Sempre | Chave sua por grupo |
| **Lambda** | Sempre: código e variáveis | Chave sua para as variáveis |
| **Aurora** | Sim, clusters criados desde 18/02/2026 | Chave na criação |
| **RDS** | **Decida na criação** | Chave na criação; não muda |
| **EBS** | **Só se você ligar** o padrão da conta | Um ajuste por região |
| **EFS** | **Decida na criação** | Não muda |
| **SNS** | Não | Chave na configuração do tópico |
| **ElastiCache** | Depende do tipo | Conferir na criação |

O ajuste que mais rende é o do EBS. Vale para todo disco e snapshot criados **dali em diante**, em uma região:

```bash
aws ec2 get-ebs-encryption-by-default --query EbsEncryptionByDefault
aws ec2 enable-ebs-encryption-by-default --query EbsEncryptionByDefault
```

```text saída
false
true
```

Não custa nada com a chave padrão, e o desempenho do disco não muda. Ligue em **todas** as regiões em uso.

## SSE-S3, SSE-KMS e SSE-C

```ramos
Que chave usar no S3?
Nenhuma exigência especial -> SSE-S3. Grátis, invisível
Auditoria da chave, outra conta, separar funções -> SSE-KMS com chave sua e bucket key ligada
Norma que pede duas camadas -> DSSE-KMS
Você quer guardar a chave em casa -> Cifre antes de enviar, e evite o SSE-C
```

Para exigir a **sua** chave em um bucket, o padrão do bucket resolve, e uma política nega quem tentar outra:

```json trecho da política do bucket
{
  "Effect": "Deny",
  "Principal": "*",
  "Action": "s3:PutObject",
  "Resource": "arn:aws:s3:::quitanda-notas/*",
  "Condition": {
    "StringNotEqualsIfExists": {
      "s3:x-amz-server-side-encryption-aws-kms-key-id": "arn:aws:kms:sa-east-1:123456789012:key/codigo"
    }
  }
}
```

## O que nasceu aberto

Um banco RDS sem criptografia **não** pode ser cifrado no lugar. O caminho é uma cópia:

**Cifrar um RDS que já existe**

```fluxo
Snapshot | Do banco aberto
Cópia | Do snapshot, agora com --kms-key-id
Restaurar | Um banco novo, com outro endereço
Trocar | Parar as escritas, apontar o sistema, conferir
Apagar | O velho E os snapshots velhos
```

Com pouco tempo de parada, use replicação lógica ou o [DMS](/conceitos/migrar-com-o-banco-no-ar-com-dms) para manter os dois iguais até a troca. O EBS segue a mesma ideia: snapshot, cópia cifrada, volume novo. No S3, os objetos anteriores a 2023 continuam como estavam até serem copiados por cima.

## Em trânsito

| Trecho | Situação |
| --- | --- |
| Você e as APIs da AWS | HTTPS sempre, TLS 1.2 no mínimo |
| Navegador e CloudFront, ALB | Você liga, com [certificado gratuito](/conceitos/aws-certificate-manager) |
| CloudFront e a origem | Escolha **HTTPS only** |
| ALB e o seu servidor | HTTP por padrão. Dentro da VPC, e ainda assim aberto |
| Programa e RDS | Aceita TLS. **Exigir** é com você |
| Programa e ElastiCache | Ligue na criação |
| Entre máquinas da VPC | Instâncias modernas cifram sozinhas; há o modo que **exige** |

O último item é o *VPC Encryption Controls*: vigia ou obriga a criptografia em toda a VPC.

## Exigir, e não só aceitar

Aceitar TLS não impede a conexão aberta. Para o S3:

```json trecho da política do bucket
{
  "Effect": "Deny",
  "Principal": "*",
  "Action": "s3:*",
  "Resource": ["arn:aws:s3:::quitanda-notas", "arn:aws:s3:::quitanda-notas/*"],
  "Condition": { "Bool": { "aws:SecureTransport": "false" } }
}
```

No PostgreSQL do RDS, o parâmetro `rds.force_ssl` em `1`, que é o padrão desde a versão 15. E, no **programa**, `sslmode=verify-full` com o certificado da AWS. Com `require`, ele cifra e não confere **com quem** está falando.

## Achar o que ficou de fora

```bash trecho: rode na sua conta
aws ec2 describe-volumes --filters Name=encrypted,Values=false --query 'Volumes[].VolumeId'
aws rds describe-db-instances --query 'DBInstances[?!StorageEncrypted].DBInstanceIdentifier'
aws efs describe-file-systems --query 'FileSystems[?!Encrypted].FileSystemId'
```

Uma [regra do Config](/conceitos/regras-gerenciadas-e-proprias-na-aws) faz essa busca todo dia. E uma [SCP](/conceitos/escrever-a-primeira-scp) que nega `rds:CreateDBInstance` com `rds:StorageEncrypted` falso evita o próximo.

## O que isso não protege

A criptografia em repouso defende do **disco** levado, e não de quem tem a permissão. Um papel com acesso ao bucket e à chave recebe o arquivo aberto. Por isso ela não substitui o [menor privilégio](/conceitos/menor-privilegio-na-pratica-na-aws); soma com ele.

> [!nao] Snapshot também é dado
>
> Snapshot, réplica e exportação herdam a situação da origem. Banco cifrado com snapshot antigo aberto ainda é um vazamento possível, e os snapshots velhos ninguém olha.

> [!atencao] Chave padrão e outra conta
>
> Disco ou snapshot cifrado com a chave `aws/ebs` **não** pode ser compartilhado com outra conta. Empresas descobrem isso no dia de montar a recuperação de desastre. Se o dado vai atravessar contas, comece com chave sua.
