> [!definicao]
>
> O **Terraform** é uma ferramenta de linha de comando. Você descreve servidores, redes e bancos em arquivos `.tf`, e ela cria, altera e apaga as peças de verdade até o mundo ficar igual ao arquivo.

> [!analogia] O mestre de obras
>
> Você entrega a **planta** da casa. O mestre compara com o que já está de pé, faz uma lista (“falta uma parede, sobra uma porta”) e mostra a você. Só depois do seu “pode fazer” ele chama o pedreiro, o eletricista e o encanador.

```animacao
mestre-de-obras-terraform
```

## As quatro peças

| Peça | Na obra | O que é |
| --- | --- | --- |
| **Configuração** | A planta | Os arquivos `.tf` que você escreve |
| **Core** | O mestre | O programa `terraform`, que compara e decide a ordem |
| **Provider** | O eletricista | O plugin que sabe falar com um serviço, como a AWS |
| **Estado** | O caderno da obra | A lista do que já foi criado |

O programa não conhece a AWS, nem o Google, nem o GitHub. Quem conhece é o **provider**, um plugin baixado à parte. É por isso que a mesma ferramenta cria servidor, registro de DNS e repositório.

## O ciclo de sempre

**Do arquivo ao mundo real**

```fluxo
terraform init: baixa os providers
terraform plan: compara e mostra a lista de mudanças
Você lê
terraform apply: executa a lista
```

## Vendo acontecer

Este exemplo não precisa de nuvem. O provider `random` sorteia um nome, e o `local` grava um arquivo no seu computador:

```hcl main.tf
resource "random_pet" "mascote" {
  length = 2
}

resource "local_file" "placa" {
  filename = "placa.txt"
  content  = "Mascote da obra: ${random_pet.mascote.id}\n"
}
```

```bash
terraform init
terraform plan
```

```text o fim do plano
  # local_file.placa will be created
  # random_pet.mascote will be created
Plan: 2 to add, 0 to change, 0 to destroy.
```

```bash
terraform apply
```

```text saída
random_pet.mascote: Creating...
random_pet.mascote: Creation complete after 0s [id=suited-walrus]
local_file.placa: Creating...
local_file.placa: Creation complete after 0s [id=6179aa0d25fa7598818b5b629a842034422ddb82]
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

Repare na ordem. O arquivo usa o nome sorteado, então o Terraform sorteou **primeiro**. Você não pediu essa ordem: ele descobriu lendo as ligações entre os blocos.

## Onde ele guarda a memória

Depois do `apply`, apareceram arquivos novos na pasta:

```text ls -A
.terraform
.terraform.lock.hcl
main.tf
placa.txt
terraform.tfstate
```

| Arquivo | Para quê |
| --- | --- |
| `.terraform/` | Os providers baixados. Não vai para o Git |
| `.terraform.lock.hcl` | As versões exatas dos providers. **Vai** para o Git |
| `terraform.tfstate` | O [estado](/conceitos/estado-do-terraform). Não vai para o Git |

## O que ele não faz

- **Não instala programas dentro do servidor.** Para isso, existe o [Ansible](/conceitos/ansible-ou-terraform) ou uma imagem pronta.
- **Não vigia.** Ele roda, termina e sai. Se alguém mudar algo no painel, você só descobre no próximo `plan`.
- **Não desfaz sozinho.** Para voltar atrás, você volta o código e aplica de novo.

> [!nao] Procurar um botão de “desfazer”
>
> Voltar o código recria o servidor, mas não devolve os dados que estavam dentro dele.

> [!atencao] O nome da linguagem
>
> Os arquivos `.tf` usam HCL, a *HashiCorp Configuration Language*. Ela foi feita para gente ler, e por isso parece mais uma ficha do que um programa.
