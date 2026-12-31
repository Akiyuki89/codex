> [!definicao]
>
> Para o Terraform, uma pasta é **um projeto só**: ele lê todos os arquivos `.tf` dela e junta tudo. Os nomes e a divisão existem para ajudar quem lê.

> [!analogia] O guarda-roupa
>
> A roupa é a mesma, jogada no chão ou guardada em gavetas. A diferença aparece às seis da manhã, procurando a meia. **Gaveta com etiqueta** é para gente, e não para a roupa.

```animacao
gavetas-da-roupa-terraform
```

## O começo

```arvore
site/
  versions.tf  # versões do Terraform e dos providers
  providers.tf  # configuração dos providers
  variables.tf  # tudo que entra
  main.tf  # os recursos
  outputs.tf  # tudo que sai
  README.md
  .gitignore
  .terraform.lock.hcl
```

Esses nomes são um costume do mundo todo. Quem chega ao projeto sabe onde procurar.

## Quando o main.tf cresce

Passou de umas 200 linhas? Divida por **assunto**:

```arvore
site/
  rede.tf
  banco.tf
  aplicacao.tf
  dns.tf
  variables.tf
  outputs.tf
  versions.tf
```

Divida pelo **que a peça faz**, e não pelo tipo. Um `buckets.tf` com todos os buckets mistura as fotos do site com os backups do banco.

## Subpasta não entra na conta

```hcl main.tf
output "aqui" {
  value = "lido"
}
```

```hcl rede/main.tf
output "la_dentro" {
  value = "ignorado"
}
```

```text terraform apply
Outputs:

aqui = "lido"
```

Só apareceu um. Para usar o que está em `rede/`, você chama a pasta como um [módulo](/conceitos/o-que-e-um-modulo-terraform).

## O que não vai para o Git

```text .gitignore
.terraform/
*.tfstate
*.tfstate.*
*.tfplan
crash.log
segredos.auto.tfvars
```

| Arquivo | Git? | Por quê |
| --- | --- | --- |
| `.terraform.lock.hcl` | **Sim** | Todos usam a mesma versão dos providers |
| `.terraform/` | Não | São os programas baixados, com centenas de MB |
| `terraform.tfstate` | Não | Tem segredo e muda a cada `apply` |
| `*.tfplan` | Não | O plano também pode ter segredo |

## Nomes dentro do código

- Use `_` no apelido: `aws_s3_bucket.fotos_do_site`.
- Não repita o tipo: `aws_s3_bucket.fotos`, e não `aws_s3_bucket.bucket_fotos`.
- Se só existe um daquele tipo, `principal` serve bem.

> [!nao] Um arquivo por recurso
>
> Cinquenta arquivos de dez linhas cansam tanto quanto um de quinhentas.

> [!atencao] Renomear arquivo é de graça
>
> Mover um bloco de `main.tf` para `rede.tf` não muda nada no plano. O que o Terraform acompanha é o endereço, `tipo.apelido`. Mudar o **apelido**, sim, faz ele achar que é outro recurso: veja [moved](/conceitos/blocos-moved-e-removed).
