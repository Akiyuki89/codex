> [!definicao]
>
> A **trava** (*lock*) é um aviso de “em uso” no estado. Enquanto alguém aplica, ninguém mais consegue gravar.

> [!analogia] O banheiro do avião
>
> A luz diz **ocupado**. Você espera. Se a luz ficou acesa e ninguém sai há duas horas, a comissária **bate na porta** antes de abrir com a chave dela.

```animacao
banheiro-do-aviao-terraform
```

## Vendo a trava

Um `apply` demorado:

```hcl main.tf
resource "terraform_data" "demorado" {
  provisioner "local-exec" {
    command = "sleep 6"
  }
}
```

Enquanto ele roda, um colega tenta:

```text terraform plan, no outro terminal
│ Error: Error acquiring the state lock
│ 
│ Error message: resource temporarily unavailable
│ Lock Info:
│   ID:        0b7d1c5e-3f64-4a88-9d1e-2c6f5a7b8c90
│   Path:      terraform.tfstate
│   Operation: OperationTypeApply
│   Who:       ana@notebook
│   Version:   1.17.3
│   Created:   2026-12-31 12:00:00 UTC
│   Info:      
│ 
│ 
│ Terraform acquires a state lock to protect the state from being written
│ by multiple users at the same time. Please resolve the issue above and try
│ again. For most commands, you can disable locking with the "-lock=false"
│ flag, but this is not recommended.
╵
```

A mensagem diz **quem** está usando, **o que** está fazendo e **desde quando**. (Troquei o nome, a hora e o identificador por exemplos.)

## Esperar em vez de falhar

```bash
terraform apply -lock-timeout=5m
```

Tenta de novo por até cinco minutos. É a configuração certa para robôs.

```text terraform plan -lock-timeout=20s, com um apply rodando
No changes. Your infrastructure matches the configuration.
```

## A trava ficou presa

O computador desligou no meio, e ninguém soltou. Antes de forçar:

- [ ] A pessoa da mensagem confirma que não está rodando nada?
- [ ] O job do CI terminou mesmo?
- [ ] A hora da trava é antiga?

Só então, com o identificador que está na mensagem:

```bash
terraform force-unlock 0b7d1c5e-3f64-4a88-9d1e-2c6f5a7b8c90
```

Em seguida, rode um `plan`. O `apply` interrompido pode ter criado algo sem anotar.

## Quais backends travam

| Backend | Trava? |
| --- | --- |
| Local | Sim, no mesmo computador |
| S3 | Sim, com `use_lockfile` |
| GCS, Azure, HCP Terraform, Postgres, Kubernetes | Sim |
| HTTP | Só se o servidor oferecer |

> [!nao] `-lock=false` para fugir do erro
>
> É abrir a porta do banheiro ocupado. Duas gravações ao mesmo tempo podem perder recursos do estado.

> [!atencao] Plano também trava
>
> Mesmo sem mudar nada, o `plan` pega a trava, porque atualiza a leitura do estado. Em um CI com muitos pull requests, `terraform plan -lock=false` é aceitável, já que ele não grava nada. No `apply`, nunca.
