> [!definicao]
>
> **`terraform show`** exibe o estado atual ou um plano salvo. **`terraform output`** exibe só os [outputs](/conceitos/outputs-no-terraform).

> [!analogia] O álbum e o cartão de visita
>
> O `show` é o **álbum inteiro** da família, com todas as fotos. O `output` é o **cartão de visita**: nome e telefone, o que se entrega a quem pergunta.

```animacao
album-e-cartao-terraform
```

## O estado, legível

```hcl main.tf
resource "random_pet" "servidor" {}

resource "random_password" "chave" {
  length = 12
}

output "nome" {
  value = random_pet.servidor.id
}
```

```bash
terraform show
```

```text saída
# random_password.chave:
resource "random_password" "chave" {
    bcrypt_hash = (sensitive value)
    id          = "none"
    length      = 12
    lower       = true
    number      = true
    numeric     = true
    result      = (sensitive value)
    special     = true
Outputs:
nome = "becoming-hyena"
```

O que é sensível aparece escondido.

## Um plano salvo

```bash
terraform plan -out=mudanca.tfplan
terraform show mudanca.tfplan
```

O arquivo do plano é binário. O `show` é a única forma de lê-lo.

## Para programas: -json

Quais recursos este plano mexe? Com o `jq`:

```bash
terraform show -json mudanca.tfplan |
  jq -r '.resource_changes[] | "\(.change.actions | join("+"))  \(.address)"'
```

```text saída
delete+create  random_password.chave
no-op  random_pet.servidor
```

É com esse JSON que as ferramentas de [política](/conceitos/politica-como-codigo) decidem se a mudança pode passar.

> [!atencao] Segredo à vista
>
> No JSON, os valores sensíveis aparecem **em texto puro**. Trate o arquivo como uma senha.

## Os outputs

| Comando | Resultado |
| --- | --- |
| `terraform output` | Todos, para gente ler |
| `terraform output nome` | Um, com aspas |
| `terraform output -raw nome` | Um, sem aspas, para scripts |
| `terraform output -json` | Todos, em JSON |

```bash
echo "Conectando em $(terraform output -raw nome)..."
```

```text saída
Conectando em becoming-hyena...
```

> [!nao] Ler o `terraform.tfstate` com um script
>
> O formato do arquivo muda entre versões. O do `show -json` é documentado e estável.

> [!atencao] `No outputs found`
>
> Você criou o bloco `output` depois do último `apply`. Ele só passa a existir quando você aplica de novo, mesmo sem outra mudança.
