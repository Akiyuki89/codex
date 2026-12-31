> [!definicao]
>
> Nem tudo merece um módulo. Se ele só **repassa** variáveis para um recurso, criou-se mais um lugar para procurar, sem ganho.

> [!analogia] O controle remoto do interruptor
>
> Alguém instala um controle remoto para acender **uma** lâmpada que fica ao lado da porta. Agora há pilha para trocar, controle para achar e a lâmpada é a mesma.

```animacao
controle-do-interruptor-terraform
```

## O módulo que não ajuda

```hcl modulos/s3/main.tf
variable "bucket" {}
variable "tags" {}
variable "force_destroy" {}

resource "aws_s3_bucket" "este" {
  bucket        = var.bucket
  tags          = var.tags
  force_destroy = var.force_destroy
}
```

Quem usa escreve as mesmas três linhas que escreveria sem ele. Precisa de um campo novo? Muda o módulo, publica versão, atualiza o projeto. Antes era só escrever a linha.

## O módulo que ajuda

```hcl modulos/bucket-privado/main.tf (resumo)
resource "aws_s3_bucket" "este" {
  bucket = "ipe-${var.nome}"
}

resource "aws_s3_bucket_public_access_block" "este" {
  # os quatro bloqueios ligados
}

resource "aws_s3_bucket_versioning" "este" {
  # sempre ligado
}

resource "aws_s3_bucket_lifecycle_configuration" "este" {
  # apaga versões com mais de 90 dias
}
```

Este traz **decisões**: privado, com versões, sem acumular lixo. Quem chama informa um nome e ganha tudo certo.

## O teste

```ramos
Devo criar um módulo?
É a primeira vez que escrevo isto -> Não. Escreva direto
Copiei pela terceira vez -> Sim
Tem regras que ninguém pode esquecer -> Sim
Só embrulha um recurso -> Não
As cópias são parecidas, mas mudam por motivos diferentes -> Não. Deixe separadas
```

## Alternativas mais leves

| Problema | Antes de um módulo, tente |
| --- | --- |
| O mesmo recurso cinco vezes | [`for_each`](/conceitos/count-e-for-each) |
| O mesmo valor em vários lugares | [`locals`](/conceitos/locals-no-terraform) |
| Etiquetas em tudo | `default_tags` no provider |
| Um arquivo com 600 linhas | Vários arquivos na mesma pasta |

O último confunde muita gente: dividir em **arquivos** já organiza. Não precisa de módulo para isso.

## Voltar atrás

Módulo que não se pagou pode ser desfeito. Traga os recursos para a raiz com blocos [`moved`](/conceitos/blocos-moved-e-removed) (`from = module.x.aws_s3_bucket.este`), e nada é recriado.

> [!nao] Criar a biblioteca de módulos antes do primeiro projeto
>
> Você está adivinhando o que vai se repetir. Quase sempre erra, e depois o projeto se torce para caber na adivinhação.

> [!atencao] A conta da repetição
>
> Duas cópias de vinte linhas são incômodas. Uma abstração errada usada por dez projetos é um problema de meses.
