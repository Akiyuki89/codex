> [!definicao]
>
> Uma operação é **idempotente** quando repetir não muda o resultado. Aplicar o mesmo código duas vezes deixa a infraestrutura exatamente como ficou na primeira.

> [!analogia] O botão do elevador
>
> Apertar uma vez chama o elevador. Apertar **dez vezes** chama o mesmo elevador, e não dez. Já a máquina de refrigerante é o contrário: cada aperto derruba uma lata.

```animacao
botao-do-elevador-terraform
```

## Na prática

```hcl main.tf
resource "random_pet" "servidor" {}

resource "local_file" "cartao" {
  filename = "cartao.txt"
  content  = "Servidor ${random_pet.servidor.id}\n"
}
```

Já aplicado uma vez. De novo:

```bash
terraform apply
```

```text saída
random_pet.servidor: Refreshing state... [id=top-sole]
local_file.cartao: Refreshing state... [id=e3b544c48bc59a98a36230acb4fa13d21c730abb]
No changes. Your infrastructure matches the configuration.
Terraform has compared your real infrastructure against your configuration
and found no differences, so no changes are needed.
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
```

Nem o nome sorteado mudou. O sorteio ficou guardado no estado, e o Terraform não sorteia outra vez sem motivo.

## Por que isso importa

**Falhou no meio?** Rode de novo. O que já foi criado fica, e ele continua do ponto em que parou:

**Cinco recursos, internet caiu no terceiro**

```fluxo
O primeiro e o segundo foram criados e anotados
O terceiro deu erro
Você roda o apply de novo
O plano mostra só os três que faltam
```

**O deploy é automático?** O robô pode aplicar a cada push. Se nada mudou, nada acontece.

## Como quebrar sem querer

A função `timestamp()` devolve a hora atual. Em cada execução, um valor novo, e portanto uma mudança:

```hcl hora/main.tf
resource "local_file" "carimbo" {
  filename = "carimbo.txt"
  content  = "Gerado em ${timestamp()}\n"
}
```

```text segundo plano, sem mexer em nada
  # local_file.carimbo must be replaced
        EOT -> (known after apply) # forces replacement
Plan: 1 to add, 0 to change, 1 to destroy.
```

O arquivo seria apagado e recriado para sempre. Em um banco de dados, isso seria um desastre.

Outros culpados comuns:

- Scripts chamados por [provisioners](/conceitos/provisioners-no-terraform), que o Terraform não sabe comparar.
- Alguém ou algum programa que muda o recurso por fora.
- Listas que a nuvem devolve em outra ordem. Use conjunto (`set`) no lugar de lista.

> [!sim] Teste a idempotência no CI
>
> Depois de aplicar, rode `terraform plan -detailed-exitcode`. Código 0 quer dizer “nada a fazer”; código 2, “ainda há mudança”.

> [!nao] Ignorar um plano que nunca fica limpo
>
> Quando sempre há “uma mudancinha”, ninguém mais lê o plano. No dia da mudança grave, ela passa junto.

> [!atencao] Precisa mesmo da data?
>
> Use o recurso `time_static`, do provider `time`. Ele lê o relógio uma vez e guarda.
