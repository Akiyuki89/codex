> [!definicao]
>
> **Versionar** um módulo é marcar pontos do código com um número. Cada projeto escolhe qual número usa e muda quando quiser.

> [!analogia] A edição do livro didático
>
> A escola usa a **3ª edição**. A editora lançou a 4ª, com páginas trocadas. Ninguém troca o livro no meio do ano: as turmas terminam com a 3ª e mudam nas férias.

```animacao
edicao-do-livro-terraform
```

## Chamar do Git

```hcl exemplo
module "bucket" {
  source = "git::https://github.com/ipe/terraform-bucket.git?ref=v1.2.0"
  nome   = "ipe-fotos"
}
```

O que vem depois de `?ref=` pode ser uma etiqueta, um branch ou um commit. Use **etiqueta** ou **commit**. Branch muda sozinho.

## Na prática, com um repositório local

```hcl modulo/main.tf
variable "nome" {
  type = string
}

output "ola" {
  value = "olá, ${var.nome}"
}
```

```bash
cd modulo
git init -b main && git add . && git commit -m "Primeira versão"
git tag v1.0.0
```

Depois, renomeei a variável de `nome` para `pessoa` e marquei `v2.0.0`. Este projeto ainda usa a primeira:

```hcl main.tf
module "saudacao" {
  source = "git::file:///CAMINHO/modulo?ref=v1.0.0"
  nome   = "Bia"
}

output "ola" {
  value = module.saudacao.ola
}
```

```text terraform init e apply
  + ola = "olá, Bia"
ola = "olá, Bia"
```

A `v2.0.0` existe, e este projeto nem percebeu. Quando for a hora:

```text terraform init -upgrade, com ref=v2.0.0
│ Error: Unsupported argument
│ An argument named "nome" is not expected here.
```

A mudança que quebra aparece na hora, no projeto que decidiu atualizar.

## Qual número subir

| Mudança | De 1.4.2 para |
| --- | --- |
| Corrigi um erro, nada muda para quem usa | 1.4.**3** |
| Nova variável **com** padrão, novo output | 1.**5**.0 |
| Tirei ou renomeei variável ou output | **2**.0.0 |
| O plano de quem usa vai recriar algo | **2**.0.0 |

A última linha é a que mais se esquece. Se o seu “ajuste interno” recria o banco dos outros, a versão é nova.

## Outras origens

| Origem | `source` | Tem `version`? |
| --- | --- | --- |
| Pasta | `./modulos/rede` | Não |
| Git | `git::https://…?ref=v1` | Não, use `ref` |
| Git por SSH | `git::ssh://git@…` | Não, use `ref` |
| Registry público | `terraform-aws-modules/vpc/aws` | Sim |
| Registry privado | `app.terraform.io/ipe/rede/aws` | Sim |

Vários módulos no mesmo repositório? Duas barras indicam a pasta: `…/modulos.git//rede?ref=v1.2.0`.

> [!sim] Mantenha um CHANGELOG
>
> Quem vai atualizar quer saber em uma linha o que precisa mudar.

> [!nao] `?ref=main` em produção
>
> Alguém mescla uma mudança na sexta, e o seu próximo `apply` a leva junto.

> [!atencao] Repositório privado no CI
>
> O robô precisa de acesso de leitura. No GitHub Actions, uma chave de implantação ou um GitHub App resolvem sem usar o token de uma pessoa.
