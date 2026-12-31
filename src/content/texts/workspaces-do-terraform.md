> [!definicao]
>
> Um **workspace** é um estado a mais para o mesmo código e o mesmo backend. Trocar de workspace troca o caderno que o Terraform está lendo.

> [!analogia] Os perfis do videogame
>
> O jogo é o mesmo, no mesmo aparelho. Cada pessoa da casa tem o **seu perfil**, com as suas fases salvas. O perigo é sentar, jogar e descobrir que apagou a fase **no perfil do irmão**.

```animacao
perfil-do-videogame-terraform
```

## Criar e trocar

```hcl main.tf
resource "random_pet" "servidor" {
  prefix = terraform.workspace
}

output "nome" {
  value = random_pet.servidor.id
}
```

```bash
terraform apply
terraform workspace new teste
terraform apply
terraform workspace list
```

```text saída
nome = "default-wired-elf"
Created and switched to workspace "teste"!
nome = "teste-honest-emu"
  default
* teste
```

São dois servidores, um em cada estado. O asterisco marca o atual.

| Comando | Faz |
| --- | --- |
| `workspace new x` | Cria e entra |
| `workspace select x` | Troca |
| `workspace select -or-create x` | Troca, criando se faltar. Bom para o CI |
| `workspace show` | Diz onde você está |
| `workspace delete x` | Apaga, se estiver vazio |

## Onde ficam os arquivos

```text find terraform.tfstate.d
terraform.tfstate.d/teste/terraform.tfstate
```

No S3, vira um prefixo no mesmo bucket: `env:/teste/…`. **Mesmo bucket, mesma permissão.**

## Por que não para produção

- **Nada na tela** lembra em qual workspace você está. Um `destroy` no errado é questão de tempo.
- **Um backend só.** Quem pode mexer em `dev` pode mexer em `producao`.
- **Um código só.** Não dá para testar uma versão nova em um antes do outro, a não ser trocando de branch.

A própria documentação recomenda outro caminho quando os ambientes pedem credenciais e acessos separados.

## Onde eles brilham

```ramos
Workspaces servem para
Uma cópia para testar a minha mudança -> Sim
Um ambiente por pull request -> Sim
Produção e homologação -> Prefira pastas
```

> [!sim] Mostre o workspace no prompt
>
> Se usa workspaces, configure o terminal para exibir o atual. O Starship e o Oh My Zsh têm isso pronto.

> [!nao] Nome do recurso igual em todos
>
> Dois workspaces na mesma conta disputam o nome `ipe-site`. Inclua `terraform.workspace` no nome.

> [!atencao] `TF_WORKSPACE`
>
> A variável de ambiente escolhe o workspace sem o `select`. Em um robô é ótimo. Na sua máquina, esquecida, é uma armadilha.
