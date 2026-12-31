> [!definicao]
>
> Um **provisioner** roda um comando logo depois de criar um recurso. `local-exec` roda no **seu** computador; `remote-exec`, **dentro** da máquina nova.

> [!analogia] O recado gritado
>
> Você contrata um pintor com contrato assinado: cor, prazo, preço. E, na saída, **grita pela janela**: “ah, troca a lâmpada também!”. Pode ser que ele ouça. Mas isso não está no contrato, e ninguém vai conferir.

```animacao
recado-pela-janela-terraform
```

## Como é

```hcl main.tf
resource "terraform_data" "aviso" {
  input = "v1"

  provisioner "local-exec" {
    command = "echo 'servidor criado' >> diario.txt"
  }
}
```

`terraform_data` é um recurso vazio, feito para guardar um valor ou pendurar um comando.

```text terraform apply
terraform_data.aviso: Provisioning with 'local-exec'...
terraform_data.aviso (local-exec): Executing: ["/bin/sh" "-c" "echo 'servidor criado' >> diario.txt"]
terraform_data.aviso: Creation complete after 0s [id=26698fb2-d191-708b-d970-b12f3688675c]
Apply complete! Resources: 1 added, 0 changed, 0 destroyed.
```

Aplique de novo: nada roda. O provisioner só trabalha na **criação**.

## O problema

Troque o comando:

```text terraform plan, com outro comando
No changes. Your infrastructure matches the configuration.
```

`No changes`. Você mudou o código, e o Terraform **não percebeu**. Ele não sabe o que há dentro do comando, e por isso:

- O plano não mostra o que o script vai fazer.
- Rodar de novo não corrige o que o script deixou pela metade.
- O `destroy` não desfaz.

E se o comando falhar?

```hcl falha/main.tf
resource "terraform_data" "x" {
  provisioner "local-exec" {
    command = "exit 1"
  }
}
```

```text terraform plan, depois da falha
  # terraform_data.x is tainted, so must be replaced
Plan: 1 to add, 0 to change, 1 to destroy.
```

`tainted` quer dizer “estragado”. O recurso será apagado e recriado, mesmo que o servidor em si estivesse bom.

## O que usar no lugar

| Quero | Use |
| --- | --- |
| Instalar programas quando a máquina liga | `user_data`, o script de inicialização |
| Máquina que já nasce pronta | Uma imagem feita com Packer |
| Configurar várias máquinas | [Ansible](/conceitos/ansible-ou-terraform), depois do Terraform |
| Rodar meu programa | Um contêiner |
| Avisar alguém | Um passo do CI |

## Quando não há saída

Às vezes o serviço não tem recurso no provider, só um comando. Então:

- Use `terraform_data` com `triggers_replace`, para dizer **quando** rodar de novo.
- Escreva um comando que possa repetir sem estragar.
- Deixe um comentário com o motivo.

```hcl exemplo
resource "terraform_data" "migracao" {
  triggers_replace = [var.versao]

  provisioner "local-exec" {
    command = "./migrar.sh ${var.versao}"
  }
}
```

> [!nao] `remote-exec` por SSH em produção
>
> Ele exige porta aberta, chave no robô e máquina ligada. São três pontos de falha no meio do deploy.

> [!atencao] Actions, a novidade
>
> O Terraform 1.14 trouxe o bloco `action`, com operações que o próprio provider oferece, como limpar o cache de uma CDN. Se o seu provider já tem a ação de que você precisa, prefira ela ao script.
