> [!definicao]
>
> O **`terraform console`** abre um terminal em que você digita uma expressão e vê o resultado. Ele enxerga as variáveis, os locals e o que já foi criado.

> [!analogia] Provar o molho
>
> Você não serve o jantar para descobrir se falta sal. Pega uma **colher**, prova, ajusta e prova de novo. O console é a colher.

```animacao
provar-o-molho-terraform
```

## Usar

```hcl main.tf
variable "servidores" {
  default = {
    web  = { memoria = 512, publico = true }
    api  = { memoria = 1024, publico = false }
    fila = { memoria = 256, publico = false }
  }
}

resource "random_pet" "nome" {}
```

```bash
terraform console
```

O sinal `>` espera a sua expressão. `exit` ou `Ctrl+D` sai.

## Montar aos poucos

Quero a soma da memória dos servidores internos. Primeiro, quem são eles:

```text passo 1
> [for s in var.servidores : s.memoria if !s.publico]
[
  1024,
  256,
]
```

Certo. Agora some:

```text passo 2
> sum([for s in var.servidores : s.memoria if !s.publico])
1280
```

Deu certo? Copie para o arquivo `.tf`.

## Ler o que já existe

```text o recurso criado
> random_pet.nome.length
2
```

## De que tipo é isto?

A função `type` só existe no console, e resolve muito erro estranho:

```text experimentando
> type(["a", "b"])
tuple([
    string,
    string,
])
> type(toset(["a", "b"]))
set(string)
```

São parecidos na tela e diferentes para o `for_each`, que só aceita o segundo.

## Sem abrir o terminal interativo

```bash
echo 'cidrsubnet("10.0.0.0/16", 8, 3)' | terraform console
```

```text saída
"10.0.3.0/24"
```

> [!nao] Deixar o console aberto e esquecer
>
> Ele segura a [trava do estado](/conceitos/trava-do-state). O colega que tentar aplicar vai ficar esperando.

> [!atencao] Sem projeto também funciona
>
> Em uma pasta vazia, o console calcula funções puras. É o jeito mais rápido de conferir como o `regex` ou o `formatdate` se comportam.
