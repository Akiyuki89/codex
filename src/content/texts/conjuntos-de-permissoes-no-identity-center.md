> [!definicao]
>
> Um **conjunto de permissões** (*permission set*) é um **modelo de papel** do [Identity Center](/conceitos/um-login-para-todas-as-contas-no-identity-center). Você escreve uma vez o que "Leitura" ou "Operação" significam. Ele vira um papel do IAM em cada conta onde alguém o recebe.

> [!analogia] As maletas do pronto-socorro
>
> No pronto-socorro não se monta uma maleta por **enfermeiro**. Há a de curativo, a de parada, a de parto, cada uma com a lista na tampa. Quem está no plantão pega a que o caso pede. Faltou um item? Corrige-se a lista, e **todas** as iguais são refeitas.

```animacao
maletas-do-pronto-socorro-aws
```

## O que cabe em um conjunto

| Parte | Exemplo | Detalhe |
| --- | --- | --- |
| Políticas gerenciadas pela AWS | `ReadOnlyAccess` | Prontas, e largas |
| Políticas gerenciadas suas | `quitanda/negar-dados` | Precisam **existir em cada conta**, com o mesmo nome |
| Política embutida | JSON escrito ali | Viaja junto com o conjunto |
| [Limite](/conceitos/permissions-boundaries-na-aws) | `quitanda/teto` | Também precisa existir na conta |
| Duração da sessão | 1 hora por padrão | De 1 a 12 horas |

A terceira linha é a mais prática: não depende de nada nas contas. A segunda é a que mais falha. Conta nova sem a política faz a atribuição dar erro.

A quantidade de políticas gerenciadas segue o limite do IAM por papel: 20 por padrão, ajustável até 25.

## Escrito em Terraform

```hcl conjuntos.tf
data "aws_ssoadmin_instances" "casa" {}

locals {
  instancia = tolist(data.aws_ssoadmin_instances.casa.arns)[0]

  conjuntos = {
    Leitura  = { horas = 4, politicas = ["arn:aws:iam::aws:policy/ReadOnlyAccess"] }
    Operacao = { horas = 1, politicas = ["arn:aws:iam::aws:policy/ReadOnlyAccess"] }
  }
}

resource "aws_ssoadmin_permission_set" "este" {
  for_each         = local.conjuntos
  name             = each.key
  instance_arn     = local.instancia
  session_duration = "PT${each.value.horas}H"
}

resource "aws_ssoadmin_managed_policy_attachment" "este" {
  for_each = { for p in flatten([for n, c in local.conjuntos : [for a in c.politicas : { n = n, a = a }]]) : "${p.n}-${p.a}" => p }

  instance_arn       = local.instancia
  managed_policy_arn = each.value.a
  permission_set_arn = aws_ssoadmin_permission_set.este[each.value.n].arn
}

# o plantão lê tudo e mexe só no que ajuda a apagar incêndio
resource "aws_ssoadmin_permission_set_inline_policy" "operacao" {
  instance_arn       = local.instancia
  permission_set_arn = aws_ssoadmin_permission_set.este["Operacao"].arn
  inline_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      { Effect = "Allow", Action = ["ecs:UpdateService", "lambda:UpdateAlias", "rds:RebootDBInstance"], Resource = "*" },
      { Effect = "Deny", Action = ["secretsmanager:GetSecretValue", "kms:Decrypt"], Resource = "*" }
    ]
  })
}
```

```text terraform validate
Success! The configuration is valid.
```

## O acesso que ninguém percebe em `ReadOnlyAccess`

`ReadOnlyAccess` lê **dados**: objetos do S3, itens do DynamoDB, mensagens de log. Para quem só precisa ver a configuração, a `ViewOnlyAccess` lista recursos e não abre o conteúdo.

Em produção, com dado de cliente, essa diferença é a diferença. Um `Deny` embutido em `s3:GetObject` e `dynamodb:GetItem` resolve o meio-termo.

## Modelo de partida

| Conjunto | Para quem | Onde | Sessão |
| --- | --- | --- | --- |
| `Consulta` | Todos | Todas as contas | 8 h |
| `Desenvolvimento` | Equipes | Testes | 8 h |
| `Operacao` | Plantão | Produção | 1 h |
| `Administracao` | Dois ou três, plataforma | Todas | 1 h |
| `Financeiro` | Quem cuida da conta | Gestão | 4 h |

Cinco dão conta da maioria. Quarenta conjuntos, um por pessoa, recriam o problema que o Identity Center veio resolver.

## Mudou o modelo, e agora?

**O passo que se esquece**

```fluxo
Editar | O conjunto muda no centro
Situação | As contas ficam com a cópia velha
Reaplicar | provision-permission-set nas contas
Situação | Agora sim, todas iguais
```

O Terraform reaplica sozinho ao mudar políticas pelos recursos dele. Pelo console, aparece um aviso de contas desatualizadas.

## Poder só na hora

Ninguém precisa de administração em produção às dez da manhã de uma terça calma. O caminho maduro é **pedir**: a pessoa solicita, outra aprova, e a atribuição existe por uma hora. O Identity Center não traz isso embutido. Há uma solução de código aberto da AWS (*TEAM*) e produtos de parceiros, que criam e apagam a atribuição.

Uma versão caseira que ajuda muito: o grupo `plantao` contém só quem está de plantão **esta semana**, trocado pelo mesmo programa que monta a escala.

## Um conjunto, várias equipes

Com atributos vindos do diretório, o conjunto `Desenvolvimento` serve a todos: a etiqueta `time` chega na sessão, e a política compara com a do recurso. É o [ABAC](/conceitos/controle-por-etiquetas-abac-na-aws).

> [!nao] Nome do papel nos logs
>
> O conjunto aparece como `AWSReservedSSO_Operacao_1a2b…`. Por isso, dê nomes curtos, sem espaço e sem acento. Você vai procurar por eles às três da manhã.

> [!atencao] Apagar é imediato
>
> Remover a atribuição apaga o papel daquela conta. Se alguma política de bucket ou de chave citava o papel pelo ARN completo, ela quebra, e recriar o conjunto gera **outro** sufixo.
