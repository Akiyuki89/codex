> [!definicao]
>
> São verificações escritas junto do recurso. **`precondition`** confere antes, **`postcondition`** confere o resultado e **`check`** confere o conjunto, sem interromper.

> [!analogia] A cozinha do restaurante
>
> **Antes**: o forno está quente? Se não, nem começa. **Depois**: o frango está assado por dentro? Se não, não sai da cozinha. **De vez em quando**: o gerente prova um prato e **comenta**, sem parar o serviço.

```animacao
frango-assado-por-dentro-terraform
```

## Antes e depois

```hcl main.tf
variable "ambiente" {
  default = "producao"
}

variable "copias" {
  default = 1
}

resource "random_integer" "porta" {
  min = 8000
  max = 9000

  lifecycle {
    postcondition {
      condition     = self.result != 8080
      error_message = "Saiu 8080, que já é usada. Aplique de novo."
    }
  }
}

resource "terraform_data" "servico" {
  input = "${var.copias} cópias na porta ${random_integer.porta.result}"

  lifecycle {
    precondition {
      condition     = var.ambiente != "producao" || var.copias >= 2
      error_message = "Produção precisa de pelo menos 2 cópias. Você pediu ${var.copias}."
    }
  }
}
```

```text terraform plan
│ Error: Resource precondition failed
│ Produção precisa de pelo menos 2 cópias. Você pediu 1.
```

Repare: a regra compara **duas** variáveis. E o `self`, na `postcondition`, é o próprio recurso depois de pronto.

```text terraform apply -var copias=3
Apply complete! Resources: 2 added, 0 changed, 0 destroyed.
```

## check: avisar sem parar

```hcl check.tf
check "o_site_responde" {
  data "http" "site" {
    url = "http://127.0.0.1:9"
  }

  assert {
    condition     = data.http.site.status_code == 200
    error_message = "O site respondeu ${data.http.site.status_code}."
  }
}
```

```text terraform apply
│ Warning: Error making request
│ Get "http://127.0.0.1:9": dial tcp 127.0.0.1:9: connect: connection refused
Apply complete! Resources: 0 added, 0 changed, 0 destroyed.
```

Não há site nenhum nessa porta. O `apply` **terminou** e deixou um aviso.

## Qual usar

| | Quando roda | Se falhar | Bom para |
| --- | --- | --- | --- |
| `validation` | Ao ler a variável | Para | Um valor fora do padrão |
| `precondition` | Antes do recurso | Para | Regras que juntam coisas |
| `postcondition` | Depois do recurso | Para o que depende | Conferir o que a nuvem devolveu |
| `check` | No fim de tudo | **Só avisa** | O site está no ar? |

## Um uso que vale ouro

```hcl exemplo
data "aws_ami" "base" {
  most_recent = true
  owners      = ["amazon"]
  filter {
    name   = "name"
    values = ["al2023-ami-*-arm64"]
  }

  lifecycle {
    postcondition {
      condition     = self.architecture == "arm64"
      error_message = "A imagem precisa ser ARM, por causa da máquina t4g."
    }
  }
}
```

Uma busca pode devolver o que você não esperava. A `postcondition` percebe na hora, e não quando o servidor não liga.

> [!sim] A mensagem deve dizer o que fazer
>
> “Condição falhou” não ajuda. “Produção precisa de 2 cópias, você pediu 1” resolve.

> [!nao] `check` como se fosse uma barreira
>
> Ele não impede nada. Se precisa parar, use `precondition`.

> [!atencao] `check` também roda no plano
>
> A cada `plan`, a pergunta é feita de novo. No HCP Terraform, isso pode acontecer sozinho, de tempos em tempos, e vira um pequeno monitoramento.
