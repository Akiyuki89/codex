> [!definicao]
>
> Operar o RDS é cuidar do que continua seu: **parâmetros**, **cópias**, **réplicas**, **métricas** e **versões**.

> [!analogia] O síndico atende por formulário
>
> Você não entra na casa de máquinas: preenche um **formulário**, e o condomínio faz. Mudar a cor do corredor é na hora. Trocar a fechadura geral, só com aviso e hora marcada.

```animacao
formulario-do-sindico
```

## Criar com Terraform

```hcl rds.tf
resource "aws_db_parameter_group" "loja" {
  name   = "loja-pg18"
  family = "postgres18"

  parameter {
    name         = "shared_preload_libraries"
    value        = "pg_stat_statements"
    apply_method = "pending-reboot"
  }

  parameter {
    name  = "idle_in_transaction_session_timeout"
    value = "300000"
  }
}

resource "aws_db_instance" "loja" {
  identifier                   = "loja"
  engine                       = "postgres"
  engine_version               = "18"
  instance_class               = "db.t4g.medium"
  allocated_storage            = 50
  max_allocated_storage        = 200
  storage_type                 = "gp3"
  storage_encrypted            = true
  db_name                      = "loja"
  username                     = "admin_loja"
  manage_master_user_password  = true
  multi_az                     = true
  backup_retention_period      = 14
  parameter_group_name         = aws_db_parameter_group.loja.name
  deletion_protection          = true
  skip_final_snapshot          = false
  final_snapshot_identifier    = "loja-final"
}
```

A senha é criada e guardada pela AWS no Secrets Manager. Nunca aparece no código.

## Cópias

| | Backup automático | Snapshot |
| --- | --- | --- |
| Quem faz | O RDS, todo dia | Você |
| Dura | Até 35 dias | Até você apagar |
| Volta a um **instante** | **Sim** | Não, só à foto |

Os dois criam um banco **novo**. O antigo continua lá, e a aplicação precisa apontar para o novo endereço. Ensaie isso antes de precisar.

## O que olhar

- **CloudWatch** — `CPUUtilization`, `FreeStorageSpace`, `DatabaseConnections`, `ReplicaLag`, `ReadLatency`.
- **Database Insights**, que reúne o antigo Performance Insights — mostra **em que** o banco gastou tempo e qual consulta foi.
- **Créditos** — máquinas `t` têm fôlego limitado. Acabou, ficam lentas. Vigie `CPUCreditBalance`.

## Trocar de versão grande

**Azul e verde**

```fluxo
Criar o ambiente verde, já na versão nova
O RDS mantém os dois iguais por replicação lógica
Testar a aplicação no verde
Fazer a troca, com parada curta
Guardar o azul por alguns dias
```

É mais seguro que atualizar no lugar, que para o banco e não tem botão de voltar.

> [!nao] Réplica de leitura como plano de desastre
>
> Ela é assíncrona e fica na mesma região, a menos que você peça outra. Para a queda de uma zona, Multi-AZ. Para o erro humano, backup.

> [!atencao] Storage só cresce
>
> O RDS aumenta o disco sozinho, mas não o **diminui** diretamente. Uma carga errada de 2 TB fica na conta até você migrar para um banco menor, por exemplo pelo azul e verde.
