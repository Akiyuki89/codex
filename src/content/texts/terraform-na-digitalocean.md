> [!definicao]
>
> O **Terraform** lê arquivos que descrevem a sua infraestrutura e cria o que falta. O **provider** da DigitalOcean é o tradutor entre esses arquivos e a [API](/conceitos/api-da-digitalocean).

> [!analogia] A planta da casa
>
> Explicar a obra de boca funciona até o pedreiro mudar. Com a **planta** no papel, qualquer equipe constrói igual. Quer uma janela a mais? Muda-se a **planta**, e a equipe compara com a parede e faz **só** a diferença. O arquivo é a planta.

```animacao
planta-da-casa-digitalocean
```

## Por que não só clicar

Clicar serve para aprender. Mas daqui a seis meses ninguém lembra o que foi marcado. No arquivo, a resposta está escrita, tem histórico no Git e pode ser revisada por outra pessoa. O assunto geral está em [infraestrutura como código](/conceitos/infraestrutura-como-codigo).

## O primeiro projeto

```hcl versions.tf
terraform {
  required_version = ">= 1.9"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.115"
    }
  }
}

# o token vem da variável de ambiente DIGITALOCEAN_TOKEN
provider "digitalocean" {}
```

```hcl main.tf
data "digitalocean_ssh_key" "minha" {
  name = "notebook"
}

resource "digitalocean_droplet" "web" {
  name     = "web-1"
  image    = "ubuntu-26-04-x64"
  region   = "nyc3"
  size     = "s-1vcpu-1gb"
  ssh_keys = [data.digitalocean_ssh_key.minha.id]
  tags     = ["web"]
}

output "ip" {
  value = digitalocean_droplet.web.ipv4_address
}
```

`resource` **cria**. `data` só **consulta** algo que já existe: aqui, a chave SSH que você cadastrou com o nome `notebook`.

## O ciclo

```bash
read -rs DIGITALOCEAN_TOKEN && export DIGITALOCEAN_TOKEN

terraform init      # baixa o provider
terraform fmt       # arruma os espaços
terraform validate  # procura erro de escrita
terraform plan      # mostra o que faria
terraform apply     # faz, depois do seu "yes"
terraform destroy   # desmonta tudo o que ele criou
```

No plano, leia os símbolos: `+` cria, `~` altera no lugar, `-` apaga e `-/+` **apaga e cria outro**.

## Campos que recriam

Mudar `region`, `image` ou `user_data` de um Droplet gera `-/+`: a máquina velha some, com o disco dela. Já o `size` pode ser alterado no lugar, com um [desligamento](/conceitos/redimensionar-droplets).

Uma trava ajuda nos recursos que guardam dados:

```hcl trava.tf
resource "digitalocean_volume" "dados" {
  name                    = "dados-quiosque"
  region                  = "nyc3"
  size                    = 20
  initial_filesystem_type = "ext4"

  lifecycle {
    prevent_destroy = true
  }
}
```

## O estado

O Terraform anota o que criou num arquivo chamado `terraform.tfstate`. Ele é a memória da ferramenta e pode conter **senhas em texto aberto**. Nunca vai para o Git. Sozinho, deixe no seu computador; em equipe, guarde no [Spaces com trava](/conceitos/terraform-em-time-na-digitalocean).

> [!sim] OpenTofu também serve
>
> O **OpenTofu** é o irmão de código aberto do Terraform. O provider é o mesmo, e os exemplos daqui usam só recursos que os dois têm.

> [!nao] Misturar clique e arquivo
>
> Se o Terraform cria e alguém altera no painel, o próximo `apply` **desfaz** a alteração. Escolha um dono para cada recurso.

> [!atencao] Leia o plano como quem assina contrato
>
> O perigo mora em uma linha: `1 to destroy`. Se você esperava só mudar uma etiqueta e o plano quer apagar algo, pare. Quase sempre é um campo que recria.
