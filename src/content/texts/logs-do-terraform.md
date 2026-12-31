> [!definicao]
>
> **`TF_LOG`** é uma variável de ambiente que faz o Terraform contar o que está fazendo, passo a passo, incluindo as chamadas à nuvem.

> [!analogia] O motor de vidro
>
> De fora, o carro só faz barulho. Se o capô fosse de vidro, você veria **qual peça** parou. É muita coisa se mexendo: olhe para o lugar certo, senão cansa.

```animacao
motor-de-vidro-terraform
```

## Ligar

```hcl main.tf
resource "random_pet" "servidor" {}
```

```bash
TF_LOG=DEBUG TF_LOG_PATH=terraform.log terraform apply
```

Sem o `TF_LOG_PATH`, o log se mistura com a saída normal. Quantas linhas para um recurso só?

```text wc -l
DEBUG: 111 linhas
TRACE: 614 linhas
```

| Nível | Mostra |
| --- | --- |
| `ERROR`, `WARN` | Só problemas |
| `INFO` | Os passos principais |
| `DEBUG` | As chamadas. **Comece aqui** |
| `TRACE` | Tudo |

## Achar o que interessa

```bash
grep -E "\[(ERROR|WARN)\]" terraform.log
```

As chamadas à AWS aparecem como `HTTP Request Sent` e `HTTP Response Received`. Procure a **última** antes do erro.

Para ver só o provider, sem o barulho do resto:

```bash
TF_LOG_PROVIDER=DEBUG TF_LOG_PATH=provider.log terraform plan
```

## Parece travado?

```ramos
Está parado há dez minutos
"Still creating..." continua aparecendo -> É lento mesmo: um banco leva 10, um cluster leva 15
"Acquiring state lock" -> Outra pessoa está usando
Nada na tela -> Ligue o log e veja a última linha
Várias linhas de "retrying" -> A nuvem está recusando, e ele insiste
```

O último caso é comum: falta uma permissão, o provider tenta de novo por meia hora e só então reclama.

## Medir a demora

Cada linha tem a hora. Duas linhas com um vão grande entre elas mostram onde o tempo foi embora.

## Antes de pedir ajuda

1. Rode de novo com `DEBUG` e um arquivo.
2. Recorte as 50 linhas em volta do erro.
3. **Procure segredos**: `Authorization`, `password`, `token`.
4. Informe a saída de `terraform version`.

```text terraform version
Terraform v1.17.3
on linux_amd64
+ provider registry.terraform.io/hashicorp/random v3.9.1
```

> [!nao] Deixar `TF_LOG=TRACE` no CI “por via das dúvidas”
>
> O log do CI é lido por muita gente, e o do Terraform pode trazer valores que a tela esconde.

> [!atencao] `crash.log`
>
> Se o próprio Terraform quebrar, o que é raro, a mensagem diz `panic`. Aí o defeito não é seu: procure a mensagem no GitHub do provider, porque quase sempre já há uma versão corrigida.
