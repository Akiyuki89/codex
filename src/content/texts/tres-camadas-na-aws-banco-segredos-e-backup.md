> [!definicao]
>
> A terceira camada guarda o que não pode sumir. Este texto trata de três perguntas: **como o programa entra** no banco, **onde ficam os segredos** e **como voltar** quando alguém apaga o que não devia.

> [!analogia] As páginas borradas
>
> A Jandira derrubou café no caderno de contas. Ela tem uma cópia tirada ontem à noite. Trocar o caderno inteiro pela cópia **perderia o que foi escrito hoje**. Ela abre os dois lado a lado e passa a limpo só as páginas borradas.

```animacao
paginas-borradas-aws
```

## O banco

```hcl banco.tf
resource "aws_db_instance" "painel" {
  identifier     = "painel"
  engine         = "postgres"
  engine_version = "17"
  instance_class = "db.t4g.small"
  db_name        = "entregas"

  # a senha da dona nasce no cofre e troca sozinha; o programa entra sem senha
  username                            = "dona"
  manage_master_user_password         = true
  iam_database_authentication_enabled = true

  storage_type          = "gp3"
  allocated_storage     = 20
  max_allocated_storage = 100
  storage_encrypted     = true

  multi_az               = true
  db_subnet_group_name   = aws_db_subnet_group.painel.name
  vpc_security_group_ids = [aws_security_group.camada["banco"].id]
  parameter_group_name   = aws_db_parameter_group.painel.name

  backup_retention_period   = 14
  backup_window             = "06:00-06:30"
  maintenance_window        = "sun:07:00-sun:08:00"
  copy_tags_to_snapshot     = true
  deletion_protection       = true
  skip_final_snapshot       = false
  final_snapshot_identifier = "painel-final"
}
```

Quatro linhas que fazem diferença:

- `multi_az`: uma segunda máquina, em outra zona, recebe cada gravação. Se a primeira quebrar, a AWS troca, em geral em um ou dois minutos.
- `deletion_protection`: um `terraform destroy` distraído para aqui.
- `backup_retention_period = 14`: dá para voltar a qualquer ponto dos últimos 14 dias.
- `manage_master_user_password`: a senha nasce no [Secrets Manager](/conceitos/aws-secrets-manager) e troca sozinha. Ela nunca passa pelo Terraform nem por você.

## Dois usuários, duas chaves

| Quem | Entra com | Pode |
|---|---|---|
| `dona` | senha do cofre | criar e mudar tabelas; usada só na migração |
| `painel` | bilhete do IAM | ler e atualizar entregas, e escrever no histórico |

```sql migracoes/002-usuario-do-painel.sql
-- o programa entra com este usuário, pelo IAM, e só faz o que precisa
CREATE ROLE painel LOGIN;
GRANT rds_iam TO painel;
GRANT SELECT, UPDATE ON entregas TO painel;
GRANT SELECT, INSERT ON historico TO painel;
```

O `painel` não pode apagar nada. Testado no PostgreSQL:

```text DELETE FROM historico, com o usuário painel
ERROR:  permission denied for table historico
```

Um histórico que o próprio programa consegue apagar não serve de prova.

## O bilhete de 15 minutos

Em vez de senha, o programa pede ao IAM um bilhete. Ele é calculado no próprio programa, sem chamada de rede:

```bash
aws rds generate-db-auth-token --hostname painel.c1a2b3.sa-east-1.rds.amazonaws.com \
  --port 5432 --username painel
```

```text o bilhete em linhas, sem a data e a assinatura
painel.c1a2b3.sa-east-1.rds.amazonaws.com:5432/?Action=connect
DBUser=painel
X-Amz-Algorithm=AWS4-HMAC-SHA256
X-Amz-Expires=900
X-Amz-SignedHeaders=host
```

`X-Amz-Expires=900` são os 15 minutos. Ele vale para **entrar**. Quem já entrou continua conectado. A permissão é uma linha:

```hcl papeis.tf
resource "aws_iam_role_policy" "entrar_no_banco" {
  name = "entrar-no-banco"
  role = aws_iam_role.painel.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "rds-db:connect"
      Resource = "arn:aws:rds-db:sa-east-1:${data.aws_caller_identity.eu.account_id}:dbuser:${aws_db_instance.painel.resource_id}/painel"
    }]
  })
}
```

E no programa:

```py banco.py
def senha():
    if "BANCO_SENHA" in os.environ:
        return os.environ["BANCO_SENHA"]
    return boto3.client("rds").generate_db_auth_token(HOST, PORTA, USUARIO)

def cadeado():
    if os.environ.get("BANCO_SEM_TLS"):
        return None
    return ssl.create_default_context(cafile="/app/global-bundle.pem")
```

A conexão exige TLS, e o programa confere o certificado do banco com o arquivo que a imagem baixou. Como tudo funciona por dentro: [entrar no banco sem senha](/conceitos/entrar-no-banco-sem-senha-autenticacao-por-iam).

## O dia do erro

São 10h42. Alguém queria corrigir uma entrega e esqueceu o `WHERE`:

```sql
UPDATE entregas SET situacao = 'entregue';
```

```text depois disso, e de uma entrega nova criada às 10h50
 situacao | count 
----------+-------
 entregue |     6
 separada |     1
(2 rows)
```

O Multi-AZ copiou o erro para a reserva em milissegundos. Ele protege da máquina, e não de você. A saída é o backup:

```bash cria outro banco, parado às 10h41 de São Paulo
aws rds restore-db-instance-to-point-in-time \
  --source-db-instance-identifier painel \
  --target-db-instance-identifier painel-antes \
  --restore-time 2027-01-08T13:41:00Z \
  --db-subnet-group-name painel --vpc-security-group-ids $GRUPO_DO_BANCO \
  --db-parameter-group-name painel-pg17 --no-multi-az
```

Três surpresas esperam quem nunca fez isso:

1. A hora é em **UTC**: 10h41 em São Paulo são 13h41.
2. Nasce um banco **novo**, com outro endereço. O estragado continua no ar.
3. Demora de minutos a horas, conforme o tamanho.

Trocar o endereço do programa perderia a entrega das 10h50. Então, como a Jandira, só as páginas borradas:

```sql consertar.sql, com a cópia já carregada na tabela "antes"
BEGIN;
UPDATE entregas e SET situacao = a.situacao
FROM antes a
WHERE e.id = a.id
  AND e.situacao <> a.situacao
  AND e.mudou_em = a.mudou_em   -- ninguém mexeu de verdade nesta linha depois do erro
RETURNING e.id, e.situacao;
SELECT situacao, count(*) FROM entregas GROUP BY 1 ORDER BY 1;
COMMIT;
```

O resultado:

```text saída
 id | situacao 
----+----------
  1 | saiu
  3 | saiu
  2 | separada
  4 | separada
  5 | separada
  6 | separada
(6 rows)
 situacao | count 
----------+-------
 saiu     |     2
 separada |     5
(2 rows)
```

A entrega nova continua lá, e as seis antigas voltaram. A condição do `mudou_em` protege quem trabalhou **depois** do erro: se um entregador mexeu na linha às 10h45, a mudança dele fica.

Aqui a restauração foi imitada com uma cópia do banco feita antes do erro. O conserto rodou de verdade.

## A cópia que o administrador não apaga

Os backups automáticos ficam na conta e podem ser apagados por quem administra a conta. Uma vez por semana, o [AWS Backup](/conceitos/aws-backup) guarda outra cópia em um cofre com tranca:

```hcl banco.tf
resource "aws_backup_vault_lock_configuration" "painel" {
  backup_vault_name  = aws_backup_vault.painel.name
  min_retention_days = 30
  max_retention_days = 400
}

resource "aws_backup_plan" "painel" {
  name = "painel-semanal"
  rule {
    rule_name         = "domingo"
    target_vault_name = aws_backup_vault.painel.name
    schedule          = "cron(0 9 ? * SUN *)"
    start_window      = 60
    completion_window = 240
    lifecycle { delete_after = 90 }
  }
}
```

Contra um ataque à conta inteira, essa cópia deve ir para [outra conta](/conceitos/backup-a-prova-de-sequestro-de-dados-na-aws).

A seguir, [domínio, HTTPS e monitoramento](/conceitos/tres-camadas-na-aws-dominio-https-e-monitoramento).

> [!atencao] Backup que ninguém restaurou
>
> Um backup é uma promessa. Uma vez por trimestre, restaure em um banco de teste, conte as linhas, anote **quantos minutos levou** e apague a cópia. Esse número é a resposta honesta quando a Jandira perguntar "em quanto tempo a gente volta?".
