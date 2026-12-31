> [!definicao]
>
> Um valor **sensível** (`sensitive`) não aparece na tela. Um valor **efêmero** (`ephemeral`) não aparece na tela **nem é gravado** no plano ou no estado.

> [!analogia] O bilhete e o cochicho
>
> Sensível é o bilhete **dobrado**: quem passa não lê, mas o papel existe, e quem abrir a gaveta encontra. Efêmero é o **cochicho**: foi usado e sumiu. Não há papel para achar.

```animacao
bilhete-e-cochicho-terraform
```

## Sensível

```hcl main.tf
variable "senha" {
  type      = string
  sensitive = true
}

resource "local_sensitive_file" "conf" {
  filename = "banco.conf"
  content  = "senha=${var.senha}\n"
}
```

```text terraform plan
      + content              = (sensitive value)
      + filename             = "banco.conf"
```

A tela ficou limpa. Agora procure no estado:

```bash
terraform apply -var="senha=abacate-roxo"
grep -c "abacate-roxo" terraform.tfstate
```

```text saída
1
```

Está lá, em texto puro. `sensitive` protege de quem olha por cima do seu ombro, e não de quem abre o arquivo.

## Efêmero

```hcl efemero/main.tf
variable "senha" {
  type      = string
  sensitive = true
  ephemeral = true
}

resource "local_file" "conf" {
  filename = "banco.conf"
  content  = "senha=${var.senha}\n"
}
```

```text terraform plan
│ Error: Invalid use of ephemeral value
│ 
│   with local_file.conf,
│   on main.tf line 9, in resource "local_file" "conf":
│    9:   content  = "senha=${var.senha}\n"
│ 
│ Ephemeral values are not valid for "content", because it is not a
│ write-only attribute and must be persisted to state.
╵
```

Ele **recusou**. O argumento `content` fica guardado no estado, e um valor efêmero não pode entrar ali. A recusa é a proteção funcionando.

## Onde um valor efêmero pode entrar

- Na configuração de um `provider`, como a chave de acesso.
- Em outro valor efêmero, inclusive em `locals`.
- Em argumentos *write-only*, que terminam em `_wo`, como `password_wo` em bancos da AWS.

Os dois últimos têm um [tópico próprio](/conceitos/recursos-efemeros-e-write-only).

## Qual usar

| Situação | Use |
| --- | --- |
| Senha que o provider aceita em `_wo` | `ephemeral` |
| Chave do provider | `ephemeral` |
| Segredo que o recurso precisa guardar | `sensitive`, com o [estado protegido](/conceitos/proteger-o-state) |
| Dado chato de ver, mas não secreto | Nenhum |

## Ver de propósito

`nonsensitive()` tira a etiqueta. Use quando você tem certeza de que o valor não é segredo, por exemplo o **tamanho** da senha:

```hcl exemplo
output "tamanho" {
  value = nonsensitive(length(var.senha))
}
```

> [!nao] Confiar no `sensitive` como cofre
>
> O nome sugere proteção, mas ele só muda o que aparece na tela.

> [!atencao] Contagia
>
> Um texto montado com um pedaço sensível fica sensível inteiro. Se um output reclamar “output refers to sensitive values”, siga o fio até achar de onde veio.
