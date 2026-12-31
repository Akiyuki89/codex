> [!definicao]
>
> O **HCP Terraform**, antes chamado Terraform Cloud, é um serviço on-line da HashiCorp. Ele guarda o estado, controla quem mexe e pode rodar o Terraform nos servidores dele.

> [!analogia] O condomínio
>
> Você pode morar em uma casa e cuidar do portão, da luz da rua e do porteiro. Ou em um **condomínio**, que já traz isso pronto e cobra uma taxa.

```animacao
casa-ou-condominio-terraform
```

## Conectar

```bash
terraform login
```

O navegador abre, você cria um token e cola no terminal. Depois:

```hcl main.tf
terraform {
  cloud {
    organization = "ipe"

    workspaces {
      name = "site-producao"
    }
  }
}
```

```bash
terraform init
```

O bloco `cloud` ocupa o lugar do `backend`. Os dois não convivem.

## O que você ganha

| | Bucket próprio | HCP Terraform |
| --- | --- | --- |
| Estado com trava e versões | Você monta | Pronto |
| Tela com o histórico de mudanças | Não | Sim |
| Rodar plano a cada pull request | Você monta no CI | Pronto |
| Variáveis e segredos | No CI | Na tela, criptografadas |
| Registro privado de módulos | Não | Sim |
| Quem pode aplicar | Permissões da nuvem | Times e papéis |
| Custo | Centavos | Grátis até certo tamanho, depois por recurso |

O preço é por **recurso gerenciado**. Um projeto pequeno pode ter centenas deles, porque cada regra de rede conta. Faça a conta na página de preços antes de migrar.

## Duas palavras iguais

**Workspace no HCP Terraform** é um projeto completo: tem variáveis, estado, permissões e histórico próprios.

**Workspace na linha de comando** é [só outro arquivo de estado](/conceitos/workspaces-do-terraform) para o mesmo código.

Muita confusão em reunião nasce aqui.

## Quando faz sentido

```ramos
Vale a pena?
Uma pessoa, um projeto -> Bucket resolve
Time que já tem CI montado -> Bucket mais CI
Vários times e muitos projetos -> HCP Terraform ou concorrente
Regra da empresa proíbe serviço de fora -> Terraform Enterprise, instalado em casa
```

Há serviços parecidos de outras empresas, como Spacelift, env0 e Scalr, que também atendem quem usa OpenTofu.

> [!nao] Token pessoal dentro do repositório
>
> O `terraform login` guarda o token na sua pasta pessoal. No CI, ele vai em `TF_TOKEN_app_terraform_io`, como segredo.

> [!atencao] Nada nesta página foi executado
>
> Descrevi o serviço pela documentação, sem conta real. Telas e limites do plano grátis mudam: confira antes de decidir.
