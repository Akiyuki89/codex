> [!definicao]
>
> **`terraform apply`** executa o plano: chama a nuvem, espera cada peça ficar pronta e anota no estado.

> [!analogia] O pedreiro com a lista
>
> Ele segue a lista e **risca** cada item terminado. Se chover no meio, metade está pronta e riscada. Amanhã, ele continua do primeiro item sem risco. O perigo é mandar o pedreiro embora **antes de riscar** o que ele acabou de fazer.

```animacao
lista-do-pedreiro-terraform
```

## Dois jeitos

```bash
terraform apply
```

Planeja na hora, mostra e espera o `yes`.

```bash
terraform plan -out=mudanca.tfplan
terraform apply mudanca.tfplan
```

Executa **exatamente** o que você leu. Não pergunta: a decisão já foi tomada. É o jeito dos robôs.

`-auto-approve` pula a pergunta **sem** você ter lido nada. Reserve para laboratório.

## Quando falha no meio

Três arquivos, e o segundo tem um caminho proibido:

```hcl main.tf
resource "local_file" "um" {
  filename = "um.txt"
  content  = "1"
}

resource "local_file" "dois" {
  filename   = "/proc/proibido.txt"
  content    = "2"
  depends_on = [local_file.um]
}

resource "local_file" "tres" {
  filename   = "tres.txt"
  content    = "3"
  depends_on = [local_file.dois]
}
```

```text terraform apply
local_file.um: Creating...
local_file.um: Creation complete after 0s
local_file.dois: Creating...
│ Error: Create local file error
│ +Original Error: open /proc/proibido.txt: no such file or directory
```

O primeiro ficou. O terceiro nem começou. Não existe “desfazer tudo”:

```text terraform state list
local_file.um
```

Conserte o caminho e aplique de novo:

```text terraform plan
  # local_file.dois will be created
  # local_file.tres will be created
Plan: 2 to add, 0 to change, 0 to destroy.
```

Só os que faltam.

## Interromper

| Você aperta | O que acontece |
| --- | --- |
| `Ctrl+C` uma vez | Ele termina o que está fazendo, anota e sai |
| `Ctrl+C` duas vezes | Sai **na hora**. Pode existir um servidor que o estado não conhece |

Com a pressa, o recurso fica órfão: você paga, e o Terraform não sabe dele. A saída é [importar](/conceitos/importar-recursos-no-terraform) ou apagar à mão.

## Outras opções

| Opção | Para quê |
| --- | --- |
| `-parallelism=30` | Mais peças ao mesmo tempo. O padrão é 10 |
| `-lock-timeout=5m` | Esperar a [trava](/conceitos/trava-do-state) em vez de desistir |
| `-refresh-only` | Atualizar o estado sem mexer na infraestrutura |

> [!sim] Aplique mudanças pequenas
>
> Dez recursos por vez se entendem. Duzentos, ninguém revisa.

> [!nao] Fechar a tampa do notebook durante o apply
>
> A conexão cai, e a anotação pode não ser gravada. Em produção, quem aplica é o robô.

> [!atencao] Aplicou e não apareceu no painel?
>
> Confira a região no canto da tela. Metade das vezes, o recurso está lá, em outra região.
