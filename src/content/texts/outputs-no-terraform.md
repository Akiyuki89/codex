> [!definicao]
>
> Um **output** é um valor que o projeto **entrega**: o endereço do site, o identificador da rede, o nome do banco.

> [!analogia] O comprovante
>
> Você paga uma conta, e a máquina imprime o **comprovante** com o número da transação. Você não precisa saber como o banco funciona por dentro. Precisa daquele número, para usar depois.

```animacao
comprovante-da-maquina-terraform
```

## Escrever

```hcl main.tf
resource "random_pet" "servidor" {
  length = 1
}

output "endereco" {
  description = "Endereço do site"
  value       = "https://${random_pet.servidor.id}.exemplo.com"
}

output "portas" {
  value = [80, 443]
}
```

```text o fim do apply
Outputs:

endereco = "https://longhorn.exemplo.com"
portas = [
  80,
  443,
]
```

## Ler depois

```bash
terraform output endereco
```

```text saída
"https://longhorn.exemplo.com"
```

Em um script, as aspas atrapalham. Use `-raw`:

```bash
curl "$(terraform output -raw endereco)"
```

Listas e mapas saem em JSON:

```bash
terraform output -json portas
```

```text saída
[80,443]
```

## Para quem serve

| Quem lê | Como |
| --- | --- |
| Você, no terminal | O fim do `apply` |
| Um script de deploy | `terraform output -raw` |
| O código que usa este módulo | `module.site.endereco` |
| Outro projeto | [Lendo o estado](/conceitos/compartilhar-dados-entre-states) |

## Output com segredo

Se o valor é sensível, o Terraform **obriga** você a dizer:

```hcl senha/main.tf
resource "random_password" "banco" {
  length = 20
}

output "senha" {
  value = random_password.banco.result
}
```

```text saída
│ Error: Output refers to sensitive values
│ 
│   on main.tf line 5:
│    5: output "senha" {
│ 
│ To reduce the risk of accidentally exporting sensitive data that was
│ intended to be only internal, Terraform requires that any root module
│ output containing sensitive data be explicitly marked as sensitive, to
│ confirm your intent.
│ 
│ If you do intend to export this data, annotate the output value as
│ sensitive by adding the following argument:
│     sensitive = true
```

Com `sensitive = true`, ele mostra `<sensitive>` na tela. O valor continua gravado no estado: veja [Segredos dentro do state](/conceitos/segredos-no-state).

> [!nao] Expor tudo “por garantia”
>
> Cada output vira uma promessa: alguém vai depender dele. Entregue o que tem uso.

> [!atencao] Mudou só o output?
>
> O plano avisa “Changes to Outputs” e diz que pode aplicar sem alterar nada na infraestrutura. É seguro: ele só atualiza as respostas guardadas.
