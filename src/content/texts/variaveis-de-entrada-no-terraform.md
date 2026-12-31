> [!definicao]
>
> Uma **variável de entrada** é um valor que o projeto recebe de fora. O mesmo código cria um ambiente pequeno ou grande, conforme o que você informa.

> [!analogia] O molde de bolo
>
> A receita é uma só. O **tamanho da forma** muda: pequena para a família, grande para a festa. Você não reescreve a receita; só diz qual forma vai usar.

```animacao
forma-de-bolo-terraform
```

## Declarar e usar

```hcl main.tf
variable "ambiente" {
  type        = string
  description = "Nome do ambiente, como teste ou producao"
}

variable "copias" {
  type        = number
  description = "Quantas cópias do servidor"
  default     = 1
}

resource "local_file" "ficha" {
  filename = "ficha.txt"
  content  = "${var.ambiente}: ${var.copias} cópia(s)\n"
}
```

- `ambiente` não tem `default`: é **obrigatória**.
- `copias` tem: se ninguém informar, vale 1.

## Informar o valor

```bash
terraform apply -var="ambiente=teste" -var="copias=2"
```

```text ficha.txt
teste: 2 cópia(s)
```

Se você esquecer a obrigatória, ele pergunta no terminal. Em um robô, onde ninguém responde, use `-input=false`, e ele para com um erro:

```text terraform plan -input=false
╷
│ Error: No value for required variable
│ 
│   on main.tf line 1:
│    1: variable "ambiente" {
│ 
│ The root module input variable "ambiente" is not set, and has no default
│ value. Use a -var or -var-file command line argument to provide a value for
```

## Todos os campos do bloco

| Campo | Para quê |
| --- | --- |
| `type` | O tipo aceito. [Sempre escreva](/conceitos/tipos-no-terraform) |
| `description` | O que é e como preencher |
| `default` | O valor quando ninguém informa |
| `validation` | Uma [regra](/conceitos/validacao-de-variaveis-no-terraform) que o valor precisa cumprir |
| `sensitive` | [Esconde](/conceitos/valores-sensiveis-e-efemeros) o valor na tela |
| `ephemeral` | Não grava no plano nem no estado |
| `nullable` | `false` recusa `null` |

## O que merece ser variável

```ramos
Este valor vai mudar?
Muda por ambiente -> Variável sem padrão
Quase nunca muda -> Variável com padrão
Nunca muda -> Escreva direto no código
É calculado de outros valores -> Local
```

> [!sim] Descreva pensando em quem não conhece o projeto
>
> “Quantidade de cópias do servidor web. Em produção, no mínimo 2” ajuda mais que “Número de cópias”.

> [!nao] Transformar tudo em variável
>
> Quarenta campos para preencher é pior que nenhum. Cada variável é uma pergunta que alguém terá de responder.

> [!atencao] Variável não varia
>
> Apesar do nome, o valor não muda durante a execução. Ela recebe um valor no começo e fica com ele até o fim.
