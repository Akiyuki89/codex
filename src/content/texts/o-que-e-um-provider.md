> [!definicao]
>
> Um **provider** é um plugin que ensina o Terraform a conversar com um serviço, como AWS, Cloudflare ou GitHub. Ele conhece os recursos daquele serviço e faz os pedidos por você.

> [!analogia] O intérprete
>
> Você fala português. O cliente fala japonês. O **intérprete** ouve o seu pedido e faz a conversa na língua dele. Vai falar com um alemão amanhã? Chame outro intérprete. Você continua falando português.

```animacao
interprete-da-reuniao-terraform
```

## Os dois blocos

```hcl main.tf
terraform {
  required_providers {
    random = {
      source  = "hashicorp/random"
      version = "~> 3.9"
    }
    local = {
      source  = "hashicorp/local"
      version = "~> 2.9"
    }
  }
}

provider "random" {}

resource "random_pet" "nome" {}
```

| Bloco | Pergunta que responde |
| --- | --- |
| `required_providers` | **Qual** intérprete contratar, de onde e em que versão |
| `provider` | **Como** ele vai trabalhar: região, conta, endereço |

`hashicorp/random` é o endereço no [Terraform Registry](https://registry.terraform.io): quem publica, barra, o nome.

## Baixar

```bash
terraform init
```

```text saída
- Finding hashicorp/random versions matching "~> 3.9"...
- Finding hashicorp/local versions matching "~> 2.9"...
Terraform has been successfully initialized!
```

```bash
terraform providers
```

```text saída
Providers required by configuration:
.
├── provider[registry.terraform.io/hashicorp/random] ~> 3.9
└── provider[registry.terraform.io/hashicorp/local] ~> 2.9
```

## O que vem dentro

- **Resources**, que [criam e cuidam](/conceitos/resources-no-terraform) de coisas.
- **Data sources**, que [só consultam](/conceitos/data-sources-no-terraform).
- **Recursos efêmeros**, que [usam e esquecem](/conceitos/recursos-efemeros-e-write-only).
- **Funções** próprias.

O começo do nome do recurso diz de quem ele é: `aws_s3_bucket` é do provider `aws`; `random_pet`, do `random`.

## Quem publica

| Selo no Registry | Quem mantém |
| --- | --- |
| **Official** | A HashiCorp |
| **Partner** | A empresa dona do serviço, verificada |
| **Community** | Pessoas e grupos |

> [!sim] Olhe a data da última versão e as questões abertas
>
> Um provider da comunidade parado há dois anos vira problema seu.

> [!nao] Chave dentro do bloco
>
> `access_key = "…"` no arquivo vai parar no Git. O provider lê a chave de variáveis de ambiente ou do seu login.

> [!atencao] O provider não é mágico
>
> Ele só faz o que a API do serviço permite. Se um campo não existe lá, não vai existir no Terraform.
