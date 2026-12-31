> [!definicao]
>
> A **expressão `for`** passa por cada item de uma coleção e monta outra. O **splat**, `[*]`, é um atalho para pegar o mesmo campo de todos.

> [!analogia] A esteira da fábrica
>
> As garrafas passam, uma máquina cola o **rótulo** em cada uma, e outra tira da fila as trincadas. No fim sai uma caixa nova. A caixa original continua lá, intacta.

```animacao
esteira-de-garrafas-terraform
```

## Lista para lista

```hcl main.tf
variable "times" {
  default = ["site", "api", "dados"]
}

variable "servidores" {
  default = {
    web = { memoria = 512, publico = true }
    fila = { memoria = 1024, publico = false }
  }
}
```

```text [for t in var.times : upper(t)]
[
  "SITE",
  "API",
  "DADOS",
]
```

Leia: “para cada `t` em `times`, o valor `t` em maiúsculas”.

## Com filtro

```text [for t in var.times : t if t != "dados"]
[
  "site",
  "api",
]
```

## Lista para mapa

Com chaves e `=>`, cada item ganha um nome:

```text { for t in var.times : t => "ipe-${t}" }
{
  "api" = "ipe-api"
  "dados" = "ipe-dados"
  "site" = "ipe-site"
}
```

É o jeito de preparar uma lista para o [`for_each`](/conceitos/count-e-for-each).

## Percorrer um mapa

Agora vêm dois: a chave e o valor.

```text os servidores públicos
[
  "web",
]
```

```text a memória de cada um
{
  "fila" = 1024
  "web" = 512
}
```

## Splat: o atalho

Estas duas linhas dizem o mesmo:

```hcl iguais
[for s in aws_instance.web : s.private_ip]
aws_instance.web[*].private_ip
```

O splat serve para **listas**, como as que o `count` cria. Para um recurso com `for_each`, que é um mapa, use `values(aws_instance.web)[*].private_ip`.

## Agrupar

Três pontos no fim juntam os que têm a mesma chave:

```text quem é público e quem não é
{
  "internos" = [
    "fila",
  ]
  "publicos" = [
    "web",
  ]
}
```

> [!sim] Quebre em etapas com locals
>
> Filtrar em um local e transformar em outro deixa cada linha com uma ideia.

> [!nao] Confundir com laço que executa
>
> Aqui nada “roda várias vezes”. É uma coleção virando outra, de uma vez só.

> [!atencao] A ordem do mapa é alfabética
>
> Ao percorrer um mapa, o Terraform segue a ordem das **chaves**, e não a que você escreveu. Se a ordem importa, use uma lista.
