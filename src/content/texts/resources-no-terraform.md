> [!definicao]
>
> Um **resource** é um bloco que diz “isto deve existir, assim”. O Terraform cria a peça, anota o identificador e, dali em diante, mantém a peça igual ao bloco.

> [!analogia] O animal de estimação
>
> Adotar é diferente de visitar o zoológico. O bicho é **seu**: você alimenta, leva ao veterinário e cuida até o fim. Um resource é uma adoção. O [data source](/conceitos/data-sources-no-terraform) é a visita ao zoológico.

```animacao
adocao-do-bicho-terraform
```

## As partes

```hcl main.tf
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

resource "aws_sns_topic" "pedidos" {
  name         = "ipe-pedidos"
  display_name = "Pedidos"
}

output "endereco_do_canal" {
  value = aws_sns_topic.pedidos.arn
}
```

- `aws_sns_topic`: o **tipo**, um canal que espalha avisos.
- `pedidos`: o **apelido**.
- `aws_sns_topic.pedidos`: o **endereço**, único no projeto.

O que você escreve são os **argumentos**. O que a nuvem responde, como `arn`, são os **atributos**. Os dois se leem do mesmo jeito: endereço, ponto, campo.

```text terraform apply
aws_sns_topic.pedidos: Creating...
aws_sns_topic.pedidos: Creation complete after 0s [id=arn:aws:sns:sa-east-1:123456789012:ipe-pedidos]

Apply complete! Resources: 1 added, 0 changed, 0 destroyed.

Outputs:

endereco_do_canal = "arn:aws:sns:sa-east-1:123456789012:ipe-pedidos"
```

## Mudar no lugar ou criar de novo

Mudar o nome de exibição é uma mudança pequena:

```text de Pedidos para Pedidos do site
  ~ update in-place
  # aws_sns_topic.pedidos will be updated in-place
  ~ resource "aws_sns_topic" "pedidos" {
      ~ display_name                             = "Pedidos" -> "Pedidos do site"
Plan: 0 to add, 1 to change, 0 to destroy.
```

Agora, trocar o **nome** do canal:

```text de ipe-pedidos para ipe-compras
  # aws_sns_topic.pedidos must be replaced
      ~ name                                     = "ipe-pedidos" -> "ipe-compras" # forces replacement
Plan: 1 to add, 0 to change, 1 to destroy.
```

`forces replacement`: a AWS não renomeia canais. O Terraform vai **apagar** um e **criar** outro. Quem estava inscrito no primeiro deixa de receber.

| Sinal | Significado | Cuidado |
| --- | --- | --- |
| `+` | Criar | Pouco |
| `~` | Alterar no lugar | Médio |
| `-` | Apagar | Muito |
| `-/+` | Apagar e criar outro | **Muito** |

## Opções que todo resource aceita

São os *meta-argumentos*, iguais em qualquer provider:

| Opção | Para quê |
| --- | --- |
| `count`, `for_each` | [Criar vários](/conceitos/count-e-for-each) |
| `depends_on` | [Esperar outro](/conceitos/dependencias-no-terraform) |
| `provider` | [Escolher a configuração](/conceitos/alias-de-provider) |
| `lifecycle` | [Regras de vida e morte](/conceitos/lifecycle-no-terraform) |

> [!sim] Consulte a página do recurso no Registry
>
> Cada campo diz se a mudança força a troca. Dois minutos ali evitam uma noite ruim.

> [!nao] Mudar o apelido para “ficar mais bonito”
>
> Para o Terraform, `pedidos` sumiu e `canal` nasceu: apaga um e cria outro. Use o bloco [moved](/conceitos/blocos-moved-e-removed).

> [!atencao] Um resource pode não ser uma “coisa”
>
> Uma permissão, uma regra de firewall ou a ligação entre dois recursos também são blocos `resource`.
