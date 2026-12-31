> [!definicao]
>
> O **Terraform Registry** reúne módulos públicos, prontos para chamar. Os mais usados montam, em poucas linhas, uma rede ou um cluster inteiro.

> [!analogia] A massa pronta do mercado
>
> Ela economiza a tarde. Mas você lê o **rótulo**: quem fez, o que tem dentro, quando vence. E compra sempre a mesma marca, para a lasanha não mudar de gosto.

```animacao
massa-pronta-terraform
```

## Usar

```hcl main.tf
module "rotulo" {
  source  = "cloudposse/label/null"
  version = "0.25.0"

  namespace = "ipe"
  stage     = "producao"
  name      = "site"
}

output "nome" {
  value = module.rotulo.id
}
```

```bash
terraform init
```

```text saída
Downloading registry.terraform.io/cloudposse/label/null 0.25.0 for rotulo...
Terraform has been successfully initialized!
```

```text terraform apply
  + nome = "ipe-producao-site"
nome = "ipe-producao-site"
```

Este módulo não cria nada na nuvem: só monta nomes e etiquetas no mesmo padrão. O endereço se lê `quem/o-quê/provider`.

## Um exemplo grande

Uma rede completa na AWS, com três zonas:

```hcl exemplo
module "rede" {
  source  = "terraform-aws-modules/vpc/aws"
  version = "~> 6.0"

  name = "ipe"
  cidr = "10.0.0.0/16"

  azs             = ["sa-east-1a", "sa-east-1b", "sa-east-1c"]
  public_subnets  = ["10.0.0.0/24", "10.0.1.0/24", "10.0.2.0/24"]
  private_subnets = ["10.0.10.0/24", "10.0.11.0/24", "10.0.12.0/24"]

  enable_nat_gateway = true
  single_nat_gateway = true
}
```

São umas vinte peças em quinze linhas. Confira o preço: cada NAT Gateway cobra por hora, e sem `single_nat_gateway` seriam **três**.

## Como escolher

| Olhe | Bom sinal |
| --- | --- |
| Quem publica | Selo de parceiro, ou um time conhecido |
| Última versão | Meses, e não anos |
| Issues no GitHub | Alguém responde |
| Entradas | Você entende a maioria |
| O código | Dá para ler em uma hora |

## O lado ruim

- **Dezenas de opções** para agradar a todos.
- **Uma versão nova** pode querer recriar peças.
- **Se quebra**, você depura código dos outros.

```ramos
Pronto ou meu?
Rede, cluster, permissões: difíceis de acertar -> Módulo pronto
Dois ou três recursos do seu jeito -> Escreva o seu
Gostou do pronto, mas usa um décimo -> Escreva o seu, lendo o dele
```

> [!sim] Embrulhe o módulo pronto em um seu
>
> O time chama `modulos/rede`, e só ele chama o do Registry. Para trocar, muda em um lugar.

> [!nao] Usar sem `version`
>
> O próximo `init` em uma máquina nova pega a mais recente. O seu plano muda sem você ter mudado nada.

> [!atencao] Módulo não entra no lock file
>
> O `.terraform.lock.hcl` guarda só os **providers**. Para módulos, o que segura a versão é a linha `version`. Em produção, prefira o número exato.
