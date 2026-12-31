> [!definicao]
>
> **HCL** é a linguagem dos arquivos `.tf`. Ela tem só duas peças: o **argumento**, que dá um valor a um nome, e o **bloco**, que agrupa argumentos sobre um assunto.

> [!analogia] O formulário do posto de saúde
>
> A ficha tem **quadros** (“Paciente”, “Endereço”) e, dentro de cada quadro, **linhas para preencher** (“Nome: Ana”). Os quadros são os blocos. As linhas são os argumentos. Não importa qual quadro você preenche primeiro.

```animacao
ficha-do-posto-terraform
```

## As duas peças

```hcl main.tf
resource "local_file" "recado" {
  filename = "recado.txt"
  content  = "Volto às 14h\n"
}
```

| Parte | Nome | Papel |
| --- | --- | --- |
| `resource` | Tipo do bloco | Que assunto é este |
| `"local_file"` | Primeira etiqueta | O tipo do recurso |
| `"recado"` | Segunda etiqueta | O apelido, escolhido por você |
| `filename = "recado.txt"` | Argumento | Nome e valor |

A quantidade de etiquetas depende do bloco: `resource` pede duas, `variable` pede uma, `terraform` não pede nenhuma.

## Bloco dentro de bloco

```hcl um servidor web
resource "aws_security_group" "site" {
  name = "site"

  ingress {
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
```

Repare: `ingress` **não** tem sinal de igual. É um bloco, e pode aparecer várias vezes. Já `cidr_blocks` tem o `=`, e aparece uma vez só.

## Valores

```hcl exemplos de valores
nome     = "ipe"
porta    = 443
ligado   = true
zonas    = ["a", "b"]
etiqueta = { time = "site", dono = "ana" }
nada     = null
```

`null` quer dizer “como se eu não tivesse escrito esta linha”. O provider usa o valor padrão dele.

## Texto com valor dentro

`${ }` encaixa um valor no texto:

```hcl nome.tf
locals {
  ambiente = "producao"
  bucket   = "ipe-${local.ambiente}-fotos"
}
```

```text saída
"ipe-producao-fotos"
```

Se o texto é **só** o valor, dispense as aspas: escreva `local.ambiente`, e não `"${local.ambiente}"`.

## Texto de várias linhas

```hcl texto.tf
locals {
  boas_vindas = <<-FIM
    Olá!
    Ambiente: ${local.ambiente}
  FIM
}
```

`<<-FIM` começa, `FIM` termina. O traço tira os espaços que sobram à esquerda. Chama-se *heredoc*.

```text saída
<<EOT
Olá!
Ambiente: producao

EOT
```

## Comentários

```hcl comentários
# de uma linha, o jeito preferido
// também funciona
/* de
   várias linhas */
```

> [!nao] Aspas simples
>
> HCL só aceita aspas **duplas**. `'ipe'` dá erro de sintaxe.

> [!atencao] A ordem não importa mesmo
>
> Você pode usar um valor na linha 1 e criá-lo na linha 80, ou em outro arquivo da mesma pasta. O Terraform lê todos os `.tf` da pasta, junta e só depois decide o que fazer primeiro.
