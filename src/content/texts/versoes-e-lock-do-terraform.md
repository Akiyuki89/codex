> [!definicao]
>
> A **restrição de versão** é a faixa que você aceita, como `~> 6.0`. O **arquivo de lock**, `.terraform.lock.hcl`, anota a versão **exata** escolhida e a impressão digital do arquivo baixado.

> [!analogia] A lista e a nota fiscal
>
> Na lista de compras: “leite, de qualquer marca boa”. Na **nota fiscal**: marca, lote e código de barras. Se o bolo deu certo, é pela nota que você compra igual da próxima vez.

```animacao
lista-e-nota-fiscal-terraform
```

## Os sinais

| Escrito | Aceita |
| --- | --- |
| `= 6.75.0` ou `6.75.0` | Só essa |
| `>= 6.0` | 6.0 e tudo acima, até a 7, a 8… |
| `~> 6.0` | 6.0 até antes da 7.0 |
| `~> 6.75.0` | 6.75.0 até antes da 6.76.0 |
| `!= 6.70.0` | Pula uma versão com defeito |

O `~>` libera só o **último número que você escreveu**. Repare como `~> 6.0` e `~> 6.75.0` são diferentes.

## O lock na prática

```hcl main.tf
terraform {
  required_providers {
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}
```

```bash
cat .terraform.lock.hcl
```

```text saída
# This file is maintained automatically by "terraform init".
# Manual edits may be lost in future updates.

provider "registry.terraform.io/hashicorp/random" {
  version     = "3.9.1"
  constraints = "~> 3.0"
  hashes = [
    "h1:g40qr7yDmIpaur4SsK5BcOda3HSo1RJ6zHVMqN4EJ+0=",
  ]
}
    ...
```

- `version`: a escolhida.
- `constraints`: o que você pediu.
- `hashes`: a impressão digital. Se alguém trocar o arquivo no caminho, o `init` se recusa a usar.

## Por que ele vai para o Git

Hoje sai a 3.10. Sem lock, você tem a 3.9, e quem clonar o projeto amanhã baixa a 3.10. O mesmo código, dois resultados. Com o lock no Git, o `init` de todos baixa a **mesma**.

## Subir de versão

```bash
terraform init -upgrade
```

Ele procura a mais nova **dentro da faixa** e reescreve o lock. Depois:

**Atualizar com calma**

```fluxo
terraform init -upgrade
git diff .terraform.lock.hcl mostra de qual para qual
Leia o registro de mudanças do provider
terraform plan deve dizer que nada muda
Commit do lock, sozinho em um pull request
```

## Vários sistemas

O lock feito no Mac pode não ter a impressão digital do Linux, e o robô de CI reclama. Peça todas de uma vez:

```bash
terraform providers lock -platform=linux_amd64 -platform=darwin_arm64 -platform=windows_amd64
```

> [!sim] Restrição larga em módulo, justa no projeto
>
> Um módulo diz `>= 6.0`, para combinar com muitos projetos. O projeto diz `~> 6.75`, e o lock crava o resto.

> [!nao] Apagar o lock para “resolver” um erro
>
> Você troca um erro claro por uma mudança de versão silenciosa.

> [!atencao] O lock só cuida de providers
>
> A versão de cada **módulo** você fixa no próprio bloco `module`. E a do Terraform, no `required_version`.
