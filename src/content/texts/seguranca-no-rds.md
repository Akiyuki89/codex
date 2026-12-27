> [!definicao]
>
> No RDS, a segurança se divide em **quem alcança** o banco pela rede, **como os dados ficam guardados** e **quem consegue entrar**.

> [!analogia] O cofre do banco
>
> O cofre fica nos **fundos**, sem porta para a rua. Só passa pelo corredor quem tem o **crachá** certo. A fechadura é boa. E, mesmo que alguém leve o cofre embora, o conteúdo está **em código**.

```animacao
cofre-nos-fundos
```

## A rede

```hcl rede.tf
resource "aws_security_group" "banco" {
  name   = "loja-banco"
  vpc_id = var.vpc_id
}

resource "aws_vpc_security_group_ingress_rule" "da_aplicacao" {
  security_group_id            = aws_security_group.banco.id
  referenced_security_group_id = var.grupo_da_aplicacao
  from_port                    = 5432
  to_port                      = 5432
  ip_protocol                  = "tcp"
}
```

A regra não cita IP: cita o **grupo** da aplicação. Servidor novo da aplicação entra sozinho. E, no banco, `publicly_accessible = false`, em sub-redes privadas.

> [!nao] 0.0.0.0/0 na porta 5432
>
> “Só para eu testar de casa.” Robôs acham em minutos. Para acessar de fora, use o túnel do **Session Manager** ou uma VPN.

## O dado parado e em trânsito

- **Parado** — `storage_encrypted = true`, com uma chave do **KMS**. Tem de ser na **criação**. Banco antigo sem cifra: copie um snapshot com criptografia e restaure dele.
- **Em trânsito** — `rds.force_ssl = 1`, que já é o padrão desde o PostgreSQL 15 no RDS. No cliente, `sslmode=verify-full` com o certificado da AWS.

## Quem entra

- **Senha gerenciada** — o RDS cria, guarda e **troca** a senha principal no Secrets Manager.
- **Entrar com IAM** — sem senha fixa: a aplicação pede um **token** que vale 15 minutos:

```sql
CREATE USER app_loja LOGIN;
GRANT rds_iam TO app_loja;
```

- **Papéis separados** — a aplicação não usa o usuário principal. Valem as mesmas [permissões](/conceitos/permissoes-no-postgresql) de sempre.

## Conferência

- [ ] Sem endereço público, em sub-rede privada
- [ ] Só o grupo da aplicação alcança a porta 5432
- [ ] Disco, snapshots e backups cifrados
- [ ] TLS obrigatório
- [ ] A aplicação não é `rds_superuser`
- [ ] Proteção contra exclusão ligada
- [ ] Os logs do PostgreSQL vão para o CloudWatch

> [!atencao] Snapshot compartilhado
>
> Um snapshot marcado como **público** pode ser restaurado por qualquer pessoa com conta na AWS. Já vazou muito banco assim. Com chave própria do KMS, ele nem pode ser tornado público.
