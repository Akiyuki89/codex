> [!definicao]
>
> **Importar** é pôr no estado um recurso que já existe. A partir daí, o Terraform cuida dele como se o tivesse criado.

> [!analogia] Matricular o aluno que já frequenta
>
> O menino assiste às aulas há meses, sem matrícula. A escola não o expulsa para matricular de novo. Ela **preenche a ficha com os dados dele**. Se a ficha disser “olhos azuis” e ele tiver olhos castanhos, corrige-se a **ficha**, e não o aluno.

```animacao
matricula-do-aluno-terraform
```

## O cenário

Alguém criou este bucket pelo painel, há dois anos:

```text aws s3 ls
ipe-fotos-antigas
```

## 1. Diga o que importar

```hcl importar.tf
import {
  to = aws_s3_bucket.fotos
  id = "ipe-fotos-antigas"
}
```

`to` é o endereço no seu código. `id` é como a nuvem chama aquilo. O formato do `id` muda de recurso para recurso, e está no fim da página de cada um no Registry.

## 2. Peça um rascunho do código

```bash
terraform plan -generate-config-out=gerado.tf
```

```hcl gerado.tf
# __generated__ by Terraform
resource "aws_s3_bucket" "fotos" {
  arn                         = "arn:aws:s3:::ipe-fotos-antigas"
  bucket                      = "ipe-fotos-antigas"
  bucket_domain_name          = "ipe-fotos-antigas.s3.amazonaws.com"
  bucket_namespace            = "global"
  bucket_prefix               = ""
  bucket_region               = "sa-east-1"
  bucket_regional_domain_name = "ipe-fotos-antigas.s3.sa-east-1.amazonaws.com"
  force_destroy               = false
  hosted_zone_id              = "Z7KQH4QJS55SO"
  id                          = "ipe-fotos-antigas"
  object_lock_enabled         = false
  region                      = "sa-east-1"
  tags = {
    dono = "ana"
  }
  tags_all = {
    dono = "ana"
  }
  versioning {
    enabled    = false
    mfa_delete = false
  }
}
```

É um **rascunho**, e o recurso ainda é marcado como experimental. Ele copia até o que só a nuvem define, como o `arn`. No meu teste, o próprio comando reclamou depois de escrever o arquivo:

```text o fim da saída
│ Can't configure a value for "arn": its value will be decided automatically
│ "bucket": conflicts with bucket_prefix
│ Can't configure a value for "bucket_domain_name": its value will be decided
```

Não se assuste. Use o arquivo como cola e deixe só o que você decidiu:

```hcl fotos.tf
resource "aws_s3_bucket" "fotos" {
  bucket = "ipe-fotos-antigas"
  tags = {
    dono = "ana"
  }
}
```

## 3. Leia o plano com lupa

```bash
terraform plan
```

```text saída
  # aws_s3_bucket.fotos will be imported
Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
```

O alvo é este: `1 to import, 0 to add, 0 to change, 0 to destroy`. Apareceu um `~`? O código está diferente da realidade. Ajuste o **código**.

## 4. Aplique e limpe

```text terraform apply
aws_s3_bucket.fotos: Importing... [id=ipe-fotos-antigas]
aws_s3_bucket.fotos: Import complete [id=ipe-fotos-antigas]
Apply complete! Resources: 1 imported, 0 added, 0 changed, 0 destroyed.
```

Depois, o bloco `import` pode ser apagado. Ele já fez o trabalho dele.

## O jeito antigo

```bash
terraform import aws_s3_bucket.fotos ipe-fotos-antigas
```

Funciona, mas grava **na hora**, sem plano e sem revisão. O bloco é melhor.

## Muitos de uma vez

```hcl exemplo
import {
  for_each = toset(["fotos", "notas", "logs"])
  to       = aws_s3_bucket.antigos[each.key]
  id       = "ipe-${each.key}"
}
```

Desde a versão 1.14, `terraform query` também **procura** recursos na nuvem, a partir de blocos `list`, e ajuda a montar essa lista.

> [!sim] Importe um tipo por vez
>
> Os buckets hoje, a rede amanhã. Cada plano cabe na cabeça.

> [!nao] Aplicar com um `must be replaced` no plano
>
> Importar um banco e mandar recriá-lo no mesmo comando apaga o banco.

> [!atencao] Um recurso no painel pode ser cinco no Terraform
>
> O bucket, o versionamento, a criptografia e o bloqueio público são blocos separados no provider da AWS. Importe cada um.
