> [!definicao]
>
> Um **segredo** é qualquer valor que dá acesso: senha, token, chave. O desafio é o Terraform **usar** sem que o valor fique no Git, no [estado](/conceitos/segredos-no-state) ou no log.

> [!analogia] A senha do alarme
>
> Você pode anotá-la na porta, contar ao vizinho, ou instalar uma fechadura que **não precisa de senha** porque reconhece a sua mão. A terceira não tem o que vazar.

```animacao
fechadura-sem-senha-terraform
```

## A escada, do melhor para o pior

```ramos
O recurso precisa de uma senha?
Pode entrar por identidade (papel IAM) -> Sem segredo nenhum
A nuvem sabe criar e guardar -> Deixe com ela
O Terraform precisa entregar -> ephemeral com argumento write-only
O provider não tem write-only -> random_password e estado protegido
Escrever no arquivo -> Nunca
```

## A nuvem cria e guarda

```hcl exemplo
resource "aws_db_instance" "loja" {
  identifier                  = "loja"
  engine                      = "postgres"
  instance_class              = "db.t4g.micro"
  allocated_storage           = 20
  username                    = "loja"
  manage_master_user_password = true
}

output "onde_esta_a_senha" {
  value = aws_db_instance.loja.master_user_secret[0].secret_arn
}
```

A AWS cria a senha no Secrets Manager e a troca sozinha. O Terraform só conhece o **endereço** do segredo.

## Gerar e entregar sem anotar

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

ephemeral "random_password" "api" {
  length  = 32
  special = false
}

resource "aws_secretsmanager_secret" "api" {
  name = "loja/chave-da-api"
}

resource "aws_secretsmanager_secret_version" "api" {
  secret_id                = aws_secretsmanager_secret.api.id
  secret_string_wo         = ephemeral.random_password.api.result
  secret_string_wo_version = 1
}
```

O valor está no cofre, e o arquivo de estado não o conhece:

```text conferindo
letras no cofre: 32
vezes que aparece no estado: 0
```

Para trocar a chave, aumente `secret_string_wo_version` para 2.

## Receber de fora

Um token de um serviço externo, que só você tem:

```bash
read -rs TF_VAR_token && export TF_VAR_token
terraform apply
```

Com `read -s`, ele não aparece na tela nem no histórico do terminal. A variável deve ser `sensitive = true`, e `ephemeral = true` se quem a usa aceitar.

No CI, o mesmo nome vem dos segredos:

```yaml exemplo
env:
  TF_VAR_token: ${{ secrets.TOKEN_DO_SERVICO }}
```

## Segredo criptografado no Git

Ferramentas como o **SOPS** guardam o arquivo criptografado no repositório, e só quem tem a chave do KMS abre. É um bom caminho para muitas configurações pequenas. Atenção: ao ler com um `data`, o valor aberto vai para o estado.

## Se já foi para o Git

1. **Troque o segredo agora.** É o único passo que protege.
2. Depois limpe o histórico, se fizer sentido.
3. Ligue um detector, como o Gitleaks, no pre-commit.

> [!nao] `default = "senha123"` só para testar
>
> O teste vira produção, e o padrão fica. Variável de segredo **não tem** `default`.

> [!atencao] `nonsensitive()`
>
> Essa função tira a proteção da tela. Use só quando tiver certeza de que o valor não é secreto, como o final de um ARN que herdou a marca.
