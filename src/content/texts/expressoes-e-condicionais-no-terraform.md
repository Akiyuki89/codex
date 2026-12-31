> [!definicao]
>
> Uma **expressão** é uma conta que resulta em um valor. A **condicional** escolhe entre dois valores: `condição ? se_sim : se_não`.

> [!analogia] A placa do guarda-chuva
>
> Na porta de casa há um aviso: “Está chovendo? Leve o guarda-chuva. Senão, leve os óculos”. Uma pergunta, duas respostas, e você sai com **uma** delas.

```animacao
guarda-chuva-ou-oculos-terraform
```

## Os operadores

| Grupo | Sinais |
| --- | --- |
| Conta | `+ - * / %` |
| Comparação | `== != > >= < <=` |
| Lógica | `&&` (e), `\|\|` (ou), `!` (não) |

O `terraform console` calcula na hora, sem criar nada:

```text terraform console
> 10 / 4
2.5
> 17 % 5
2
> "a" == "A"
false
```

O último é `false`: maiúscula e minúscula são diferentes.

## A condicional

```hcl uso comum
instance_type = var.ambiente == "producao" ? "t3.large" : "t3.micro"
```

```text em teste
"t3.micro"
```

```text em produção
"t3.large"
```

## Ligar e desligar um recurso

Não existe `if` em volta de um bloco. O truque é dizer **quantos** você quer:

```hcl copia.tf
resource "local_file" "copia_de_seguranca" {
  count    = var.ambiente == "producao" ? 1 : 0
  filename = "copia.txt"
  content  = "backup ligado\n"
}
```

```text terraform plan, em teste
No changes. Your infrastructure matches the configuration.
```

```text terraform plan -var="ambiente=producao"
  # local_file.copia_de_seguranca[0] will be created
Plan: 1 to add, 0 to change, 0 to destroy.
```

Com `count`, o recurso vira uma lista. Por isso ele aparece como `copia_de_seguranca[0]`.

## Quando pode não existir

`try` devolve o primeiro valor que não dá erro:

```hcl saida.tf
output "copia" {
  value = try(local_file.copia_de_seguranca[0].filename, "sem cópia")
}
```

```text o fim do apply, em teste
  + copia = "sem cópia"
copia = "sem cópia"
```

## Aplicar a regra a um campo opcional

`null` apaga o argumento, como se ele não estivesse escrito:

```hcl só em produção
backup_retention_period = var.ambiente == "producao" ? 30 : null
```

> [!nao] Condicional dentro de condicional
>
> `a ? b : c ? d : e` ninguém lê. Use uma tabela em [locals](/conceitos/locals-no-terraform) e busque pela chave.

> [!atencao] Os dois lados têm de combinar
>
> `cond ? "sim" : 0` até converte para texto, e você descobre tarde. Prefira valores do mesmo tipo, ou `null`.
