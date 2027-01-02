> [!definicao]
>
> Migrar **com o banco no ar** é deixar o antigo atendendo enquanto o novo se enche e acompanha. A parada real cai de horas para os minutos da troca.

> [!analogia] A caixa-d'água nova
>
> O prédio precisa trocar a caixa-d'água, e ninguém quer ficar sem banho. Instala-se a nova ao lado, com um cano ligando as duas. Ela enche devagar, com a velha em uso. Quando os níveis se **igualam**, fecha-se um registro e abre-se o outro. Dois minutos sem água, às três da manhã.

```animacao
caixa-dagua-nova-aws
```

## Passo 1: preparar a origem

No MySQL, o diário precisa registrar **linhas**, e durar mais que a carga inicial:

```sql
SHOW VARIABLES WHERE Variable_name IN ('log_bin', 'binlog_format', 'binlog_row_image', 'binlog_expire_logs_seconds');
-- precisa de: ON, ROW, FULL e ao menos 259200 (três dias)

CREATE USER 'dms'@'10.20.%' IDENTIFIED BY '…';
GRANT SELECT, REPLICATION CLIENT, REPLICATION SLAVE ON *.* TO 'dms'@'10.20.%';

-- toda tabela precisa de chave primária. Estas não têm:
SELECT t.table_name FROM information_schema.tables t
LEFT JOIN information_schema.table_constraints c
  ON c.table_schema = t.table_schema AND c.table_name = t.table_name AND c.constraint_type = 'PRIMARY KEY'
WHERE t.table_schema = 'loja' AND t.table_type = 'BASE TABLE' AND c.constraint_name IS NULL;
```

Se a origem já é um RDS, a retenção muda com `CALL mysql.rds_set_configuration('binlog retention hours', 72);`.

## Passo 2: preparar o destino

Crie o [banco no RDS](/conceitos/criar-um-banco-gerenciado-no-rds) e a estrutura **sem** chaves estrangeiras e gatilhos:

```bash
mysqldump --no-data --skip-triggers -h antigo -u admin -p loja > estrutura.sql
mysql -h novo.rds.amazonaws.com -u admin -p loja < estrutura.sql
```

## Passo 3: a tarefa

O arquivo de regras diz quais tabelas vão. O de ajustes liga a validação:

```json tabelas.json
{
  "rules": [
    { "rule-type": "selection", "rule-id": "1", "rule-name": "tudo",
      "object-locator": { "schema-name": "loja", "table-name": "%" }, "rule-action": "include" },
    { "rule-type": "selection", "rule-id": "2", "rule-name": "sem-log",
      "object-locator": { "schema-name": "loja", "table-name": "log_%" }, "rule-action": "exclude" }
  ]
}
```

```json ajustes.json
{
  "TargetMetadata": { "SupportLobs": true, "LimitedSizeLobMode": true, "LobMaxSize": 512 },
  "FullLoadSettings": { "TargetTablePrepMode": "DO_NOTHING" },
  "ValidationSettings": { "EnableValidation": true },
  "Logging": { "EnableLogging": true }
}
```

`DO_NOTHING` respeita as tabelas que você criou. O padrão é **apagar** e recriar sem os índices. Em Terraform, conferido com `terraform validate`:

```hcl dms.tf
resource "aws_dms_replication_subnet_group" "priv" {
  replication_subnet_group_id          = "quitanda"
  replication_subnet_group_description = "Sub-redes privadas"
  subnet_ids                           = var.sub_redes
}

resource "aws_dms_replication_instance" "copista" {
  replication_instance_id     = "quitanda"
  replication_instance_class  = "dms.t3.medium"
  allocated_storage           = 50
  publicly_accessible         = false
  replication_subnet_group_id = aws_dms_replication_subnet_group.priv.id
  vpc_security_group_ids      = [var.sg]
}

resource "aws_dms_endpoint" "ponta" {
  for_each                        = { source = var.segredo_origem, target = var.segredo_destino }
  endpoint_id                     = "loja-${each.key}"
  endpoint_type                   = each.key
  engine_name                     = "mysql"
  database_name                   = "loja"
  ssl_mode                        = "require"
  secrets_manager_arn             = each.value # usuário e senha ficam no Secrets Manager
  secrets_manager_access_role_arn = var.papel
}

resource "aws_dms_replication_task" "loja" {
  replication_task_id       = "loja"
  migration_type            = "full-load-and-cdc"
  replication_instance_arn  = aws_dms_replication_instance.copista.replication_instance_arn
  source_endpoint_arn       = aws_dms_endpoint.ponta["source"].endpoint_arn
  target_endpoint_arn       = aws_dms_endpoint.ponta["target"].endpoint_arn
  table_mappings            = file("tabelas.json")
  replication_task_settings = file("ajustes.json")
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

Teste as duas pontas (`aws dms test-connection`) antes de iniciar. Quase toda falha aqui é security group ou a VPN.

## Passo 4: acompanhar

| O que olhar | Bom sinal |
| --- | --- |
| Estado das tabelas | `Table completed` em todas. `Table error` pede o registro |
| `CDCLatencySource` | Segundos entre a origem gravar e o DMS ler. Perto de zero |
| `CDCLatencyTarget` | Segundos até gravar no destino. Cresceu? O destino não dá conta |
| Validação | `Validated`. `Mismatched records` lista as linhas na tabela `awsdms_validation_failures_v1` |

```ramos
O atraso cresce. Por quê?
Só o do destino -> Falta índice na chave, ou gatilho ligado. Desligue gatilhos até a virada
Os dois juntos -> Máquina de replicação pequena
Uma vez por noite -> Uma rotina que altera milhões de linhas de uma vez. Espere passar
Parou de repente, com erro de posição no binlog -> A origem apagou o diário. Recomece, com retenção maior
```

Deixe rodar por **alguns dias**, com fechamento de caixa incluído.

## Passo 5: a virada

**Seis minutos, às cinco da manhã**

```fluxo
Parar a escrita | página de manutenção, e read_only no banco antigo
Esperar CDCLatencyTarget chegar a zero | e a última validação
Parar a tarefa do DMS
Criar chaves estrangeiras, gatilhos e acertar contadores | script ensaiado
Trocar o endereço do banco no programa | um nome de DNS seu facilita
Pedido de teste, e abrir
```

No PostgreSQL, o acerto dos contadores é este. Para MySQL, o `AUTO_INCREMENT` acompanha o maior valor gravado:

```sql
SELECT setval(pg_get_serial_sequence('pedidos', 'id'), (SELECT MAX(id) FROM pedidos));
```

## Uma volta de verdade

Antes de abrir, dá para criar uma segunda tarefa, só `cdc`, do **novo para o antigo**. Por uma semana, o antigo acompanha. Se algo grave aparecer, a volta não perde pedidos.

> [!nao] Fuso e caracteres
>
> Confira o fuso das duas pontas e o conjunto de caracteres (`utf8mb4` dos dois lados). Acento virando `Ã§` depois da virada é caro de consertar. Inclua nos testes um cliente chamado "Conceição".

> [!atencao] Validação não é opcional
>
> Carga "100%" quer dizer que o DMS tentou tudo. Linhas com erro vão para uma tabela de exceções (`awsdms_apply_exceptions`), e a tarefa segue. Olhe essa tabela **antes** de marcar a data.
