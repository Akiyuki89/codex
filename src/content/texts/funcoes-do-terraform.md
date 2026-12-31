> [!definicao]
>
> Uma **função** transforma valores: recebe, calcula e devolve. O Terraform traz mais de cem prontas. Você testa qualquer uma no [console](/conceitos/terraform-console).

> [!analogia] A gaveta de utensílios
>
> Ralador, espremedor, abridor. Cada um faz **uma** coisa com o que você põe nele. Você não fabrica o ralador: abre a gaveta e escolhe.

```animacao
gaveta-de-utensilios-terraform
```

## Textos

```bash
terraform console
```

```text experimentando
> lower("IPE")
"ipe"
> replace("ipe fotos", " ", "-")
"ipe-fotos"
> join("-", ["ipe", "teste", "fotos"])
"ipe-teste-fotos"
> split(",", "a,b")
tolist([
  "a",
  "b",
])
> format("web-%02d", 7)
"web-07"
> trimspace("  oi  ")
"oi"
```

`format("web-%02d", 7)` completa com zero à esquerda. Assim, `web-02` fica antes de `web-10` em ordem alfabética.

## Listas e mapas

```text experimentando
> length(["a","b"])
2
> contains(["a","b"], "c")
false
> distinct(["a","b","a"])
tolist([
  "a",
  "b",
])
> merge({ time = "site" }, { time = "api", dono = "ana" })
{
  "dono" = "ana"
  "time" = "api"
}
> lookup({ a = 1 }, "b", 0)
0
> coalesce(null, "", "reserva")
"reserva"
```

- `merge`: quando a chave repete, vence a **última**.
- `coalesce`: o primeiro que não é nulo nem vazio.

## Redes

`cidrsubnet` corta uma faixa de endereços em fatias iguais:

```text experimentando
> cidrsubnet("10.0.0.0/16", 8, 1)
"10.0.1.0/24"
> cidrsubnet("10.0.0.0/16", 8, 2)
"10.0.2.0/24"
> cidrhost("10.0.1.0/24", 10)
"10.0.1.10"
```

Leia assim: da rede `/16`, somando 8, faço fatias `/24`; quero a de número 1.

## Arquivos

`file` lê um arquivo inteiro. `templatefile` lê e **preenche**:

```text boas-vindas.tftpl
Olá, ${nome}!
%{ for p in portas ~}
porta ${p}
%{ endfor ~}
```

```hcl usando o modelo
templatefile("boas-vindas.tftpl", { nome = "Ana", portas = [80, 443] })
```

```text resultado
<<EOT
Olá, Ana!
porta 80
porta 443

EOT
```

É assim que se monta o script de inicialização de um servidor.

## JSON

Políticas da AWS são JSON. Escreva em HCL e converta:

```text experimentando
"{\"Acao\":\"ler\",\"Recursos\":[\"fotos\"]}"
```

## Protegendo de erro

| Função | O que faz |
| --- | --- |
| `try(a, b)` | Usa `a`; se der erro, usa `b` |
| `can(a)` | `true` se `a` não dá erro |
| `tostring`, `tonumber`, `toset` | Convertem de propósito |

> [!nao] `try` em volta de tudo
>
> Ele esconde erro de digitação. Use só onde a falta é esperada.

> [!atencao] Funções de provider
>
> Desde a versão 1.8, um provider pode trazer as próprias funções. A chamada diz de onde vem: `provider::aws::arn_parse(...)`.
