> [!definicao]
>
> Um **environment** do GitHub é uma porta entre o plano e o `apply`. O job para, avisa os revisores e só continua quando um deles aprova.

> [!analogia] As duas chaves do cofre
>
> O gerente e o tesoureiro têm **uma chave cada**. Nenhum abre sozinho. Não é que um desconfie do outro: é que dois pares de olhos veem mais.

```animacao
duas-chaves-do-cofre-terraform
```

## Configurar

No repositório: **Settings**, **Environments**, **New environment**, nome `producao`.

| Opção | Sugestão |
| --- | --- |
| *Required reviewers* | Duas ou três pessoas; basta uma aprovar |
| *Prevent self-review* | Ligado: quem disparou não aprova |
| *Deployment branches* | Só `main` |
| *Wait timer* | 0, ou alguns minutos para dar tempo de cancelar |

Também dá para criar com Terraform, usando o provider do GitHub:

```hcl main.tf
terraform {
  required_providers {
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
  }
}

data "github_team" "plataforma" {
  slug = "plataforma"
}

resource "github_repository_environment" "producao" {
  repository          = "infra"
  environment         = "producao"
  prevent_self_review = true

  reviewers {
    teams = [data.github_team.plataforma.id]
  }

  deployment_branch_policy {
    protected_branches     = true
    custom_branch_policies = false
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

## No workflow, uma linha

```yaml exemplo
aplicar:
  needs: planejar
  runs-on: ubuntu-latest
  environment: producao
```

## A tranca de verdade

A aprovação é uma pausa **no GitHub**. Quem garante é a **nuvem**: o papel de produção só aceita crachás que digam `environment:producao` no campo [`sub`](/conceitos/oidc-para-o-terraform).

Assim, um workflow novo que não passe pelo ambiente não consegue o login, mesmo que alguém o escreva com esse objetivo.

## O que olhar antes de aprovar

- [ ] É o plano **final**, e não o do pull request?
- [ ] Quantos serão apagados ou recriados?
- [ ] Há alguém por perto na próxima hora, se der errado?
- [ ] É sexta às 18h?

## Quando atrapalha

Se tudo pede aprovação, as pessoas aprovam **sem ler**. Vale graduar:

```ramos
O que mudou?
Só etiquetas ou alarmes -> Aplica direto
Cria ou altera -> Uma aprovação
Apaga ou recria -> Aprovação de quem cuida daquele recurso
```

Uma [política](/conceitos/politica-como-codigo) sobre o plano decide em qual caso se está, e o workflow escolhe o ambiente: `producao-direto` ou `producao`.

> [!sim] Use o ambiente para ver o histórico
>
> A página *Deployments* mostra o que foi ao ar, quando e quem aprovou.

> [!nao] Um único aprovador
>
> Ele entra de férias, e a empresa para. Ou empresta a senha, o que é pior.

> [!atencao] Depende do plano do GitHub
>
> Em repositórios privados, revisores obrigatórios pedem um plano pago. Em públicos, é grátis. O exemplo acima foi só validado, sem criar nada no GitHub.
