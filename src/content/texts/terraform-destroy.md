> [!definicao]
>
> **`terraform destroy`** apaga todos os recursos que o projeto criou, na ordem contrária à da criação. É o mesmo que `terraform apply -destroy`.

> [!analogia] Desmontar o acampamento
>
> No fim da viagem, você tira a lona, depois as varetas, depois as estacas. A ordem inversa da montagem. E só leva **o que é seu**: a barraca do vizinho fica onde está.

```animacao
desmontar-o-acampamento-terraform
```

## Tudo

```hcl main.tf
resource "random_pet" "nome" {}

resource "local_file" "site" {
  filename = "site.txt"
  content  = random_pet.nome.id
}
```

```bash
terraform destroy
```

```text saída
Plan: 0 to add, 0 to change, 2 to destroy.
Do you really want to destroy all resources?
  There is no undo. Only 'yes' will be accepted to confirm.
local_file.site: Destroying...
local_file.site: Destruction complete after 0s
random_pet.nome: Destroying...
random_pet.nome: Destruction complete after 0s
Destroy complete! Resources: 2 destroyed.
```

Criei também um `meu.txt` à mão. Ele continua lá:

```text ls *.txt
meu.txt
```

## Uma peça só

O jeito certo é tirar o bloco do código:

**Apagar o site e manter o resto**

```fluxo
Apague o bloco local_file.site do arquivo
terraform plan mostra 1 to destroy
Confira que é só ele
terraform apply
```

Existe `terraform destroy -target=local_file.site`, mas o bloco continua no código. No próximo `apply`, ele **volta**.

## Ver antes, sem risco

```bash
terraform plan -destroy
```

Mostra a lista e não pergunta nada.

## Quando ele não consegue

| Erro | Motivo comum |
| --- | --- |
| `BucketNotEmpty` | O bucket ainda tem arquivos. Esvazie ou use `force_destroy` |
| `DependencyViolation` | Algo criado por fora ainda usa a rede |
| `Instance cannot be destroyed` | Há um [prevent_destroy](/conceitos/lifecycle-no-terraform) no caminho |

## Para que serve de verdade

- **Laboratório.** Estudou, apagou, não pagou.
- **Ambiente temporário** de um [pull request](/conceitos/ambientes-temporarios-por-pull-request).
- **Fim de um projeto.**

> [!sim] Confira em que pasta e em que conta você está
>
> `pwd` e, na AWS, `aws sts get-caller-identity`. Cinco segundos que já salvaram empresas.

> [!nao] Usar destroy e apply para “dar uma limpada” em produção
>
> O banco volta vazio, os endereços mudam e o site sai do ar no meio.

> [!atencao] Sobrou cobrança?
>
> Discos, cópias de segurança e logs criados **pela nuvem**, e não pelo Terraform, podem ficar. Depois de um laboratório, olhe a página de faturamento no dia seguinte.
