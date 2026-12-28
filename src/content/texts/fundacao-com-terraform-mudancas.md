> [!definicao]
>
> O Terraform liga cada bloco do código a um recurso real **pelo nome**. Mudou o nome, ele entende que um saiu e outro chegou. Os blocos `moved`, `import` e `removed` contam a história certa.

> [!analogia] A certidão de casamento
>
> Marina Souza casa e passa a assinar Marina Prado. Sem a **certidão**, o banco acharia que uma cliente sumiu e outra apareceu. Fecharia uma conta e abriria outra, com saldo zero. Com a certidão na mão, muda uma linha no cadastro. A pessoa e o saldo são os mesmos.

```animacao
certidao-de-casamento-terraform
```

## O erro que parece inofensivo

O bucket se chamava `fotos` no código. Hoje guarda também notas e contratos, e alguém corrige o nome para `arquivos`. Uma palavra, nenhuma mudança na nuvem:

```hcl testes/mudancas/2-sem-aviso.tf
resource "aws_s3_bucket" "arquivos" {
  bucket = "ipe-fotos-2024"
  lifecycle {
    prevent_destroy = true
  }
}
```

```text
Plan: 1 to add, 0 to change, 1 to destroy.
```

O Terraform quer **apagar** o bucket. E o `prevent_destroy`? Está ali, no bloco novo. A trava do bloco `fotos` foi embora junto com ele.

Agora com a certidão:

```hcl testes/mudancas/3-com-aviso.tf
moved {
  from = aws_s3_bucket.fotos
  to   = aws_s3_bucket.arquivos
}

resource "aws_s3_bucket" "arquivos" {
  bucket = "ipe-fotos-2024"
  lifecycle {
    prevent_destroy = true
  }
}
```

```text
  # aws_s3_bucket.fotos has moved to aws_s3_bucket.arquivos
Plan: 0 to add, 0 to change, 0 to destroy.
```

Deixe o `moved` no código. Outro ambiente, que ainda não passou pela mudança, vai precisar dele.

## Adotar o que foi feito à mão

Toda empresa tem algo criado pelo painel numa sexta à noite. O bloco `import` traz para o estado, sem recriar:

```hcl testes/mudancas/4-adotar.tf
resource "aws_s3_bucket" "arquivos" {
  bucket = "ipe-fotos-2024"
  lifecycle {
    prevent_destroy = true
  }
}

# Alguém criou este pelo painel, anos atrás.
import {
  to = aws_s3_bucket.notas
  id = "ipe-notas-fiscais"
}

resource "aws_s3_bucket" "notas" {
  bucket = "ipe-notas-fiscais"
}
```

```text
Plan: 1 to import, 0 to add, 0 to change, 0 to destroy.
```

Se o plano disser que vai **mudar** algo, o seu código está diferente da realidade. Acerte o código até o plano ficar em zero, e só então aplique.

## Soltar sem apagar

Para levar um recurso de um estado a outro, quem perde usa `removed`, e quem ganha usa `import`:

```hcl testes/mudancas/5-soltar.tf
resource "aws_s3_bucket" "arquivos" {
  bucket = "ipe-fotos-2024"
  lifecycle {
    prevent_destroy = true
  }
}

# As notas mudam de estado. Este aqui esquece o bucket, sem apagar.
removed {
  from = aws_s3_bucket.notas
  lifecycle {
    destroy = false
  }
}
```

```text
 # aws_s3_bucket.notas will no longer be managed by Terraform, but will not be destroyed
```

É assim que se divide um estado gigante em camadas, um pedaço por vez.

## A prova de que é o mesmo

Este é o teste do módulo de dados. As duas últimas execuções dividem o **mesmo estado**, por causa do `state_key`: a primeira aplica o código do ano passado, e a segunda, o de hoje.

```hcl modulos/dados/tests/como-era/main.tf
# O módulo de dados do ano passado, só com o que mudou de nome.
resource "aws_s3_bucket" "fotos" {
  bucket_prefix = "ipe-teste-arquivos-"
}

output "bucket" {
  value = aws_s3_bucket.fotos.id
}
```

```hcl modulos/dados/tests/dados.tftest.hcl
mock_provider "aws" {}

variables {
  nome    = "ipe-teste"
  maquina = "db.t4g.micro"
  critico = false
  rede    = { versao = 1, vpc = "vpc-1", redes_dados = ["subnet-1", "subnet-2"] }
}

run "banco_fechado_e_cifrado" {
  command = plan
  assert {
    condition     = !aws_db_instance.banco.publicly_accessible && aws_db_instance.banco.storage_encrypted
    error_message = "O banco precisa ser cifrado e sem endereço público."
  }
  assert {
    condition     = aws_db_instance.banco.manage_master_user_password && aws_db_instance.banco.password == null
    error_message = "A senha não pode passar pelo Terraform."
  }
}

run "critico_tem_reserva_e_copias" {
  command = plan
  variables {
    critico = true
  }
  assert {
    condition     = aws_db_instance.banco.multi_az && aws_db_instance.banco.backup_retention_period == 30
    error_message = "Produção pede reserva em outra zona e 30 dias de cópias."
  }
}

run "recusa_contrato_do_futuro" {
  command = plan
  variables {
    rede = { versao = 2, vpc = "vpc-1", redes_dados = ["subnet-1", "subnet-2"] }
  }
  expect_failures = [var.rede]
}

# As duas execuções dividem o mesmo estado: primeiro o código antigo, depois o atual.
run "como_era" {
  state_key = "mudanca"
  module {
    source = "./tests/como-era"
  }
}

run "mudou_de_nome_e_continua_o_mesmo" {
  state_key = "mudanca"
  assert {
    condition     = aws_s3_bucket.arquivos.id == run.como_era.bucket
    error_message = "O bucket foi recriado. Falta um bloco moved."
  }
}
```

O dublê sorteia um identificador para cada recurso novo. Se o bucket saiu com o identificador que entrou, ele é o **mesmo**. Apague o `moved` do módulo, e este é o teste que quebra:

```text
  run "mudou_de_nome_e_continua_o_mesmo"... fail

Error: Test assertion failed

  on tests/dados.tftest.hcl line 52, in run "mudou_de_nome_e_continua_o_mesmo":
  52:     condition     = aws_s3_bucket.arquivos.id == run.como_era.bucket
    ├────────────────
    │ Diff:
    │ --- actual
    │ +++ expected
    │ - "hdk0pno7"
    │ + "dgkkpfde"

O bucket foi recriado. Falta um bloco moved.
```

## E quando muda o nome de verdade

O último passo troca o nome **real** do bucket. Isso nenhuma certidão resolve, porque a AWS não renomeia buckets:

```hcl testes/mudancas/6-trocar-o-nome-real.tf
resource "aws_s3_bucket" "arquivos" {
  bucket = "ipe-arquivos-2027"
  lifecycle {
    prevent_destroy = true
  }
}
```

```text
Error: Instance cannot be destroyed
```

Aqui o `prevent_destroy` cumpre o papel dele. O caminho certo é criar outro bucket, copiar os arquivos e trocar o endereço na aplicação.

## Rodar as seis mudanças

O primeiro passo é o código antigo, com o bloco chamado `fotos`:

```hcl testes/mudancas/1-antes.tf
resource "aws_s3_bucket" "fotos" {
  bucket = "ipe-fotos-2024"
  lifecycle {
    prevent_destroy = true
  }
}
```

```bash testes/mudancas.sh
#!/usr/bin/env bash
# Seis mudanças, uma depois da outra, sobre o mesmo estado. Precisa do laboratório ligado.
set -euo pipefail
cd "$(dirname "$0")"
raiz=$(cd .. && pwd)
politica=$raiz/politicas/fundacao.rego
obra=$(mktemp -d)
cp "$raiz/laboratorio/lab_override.tf" "$obra/"
sed -i '/^terraform/,/^}/d' "$obra/lab_override.tf" # aqui o estado é um arquivo local
printf 'provider "aws" {\n  region = "sa-east-1"\n}\n' >"$obra/provider.tf"
"$raiz/laboratorio/venv/bin/python" -c '
import boto3
boto3.client("s3").create_bucket(Bucket="ipe-notas-fiscais",
    CreateBucketConfiguration={"LocationConstraint": "sa-east-1"})'
terraform -chdir="$obra" init >/dev/null

for passo in mudancas/*.tf; do
  echo "== $(basename "$passo" .tf)"
  cp "$passo" "$obra/passo.tf"
  if ! terraform -chdir="$obra" plan -no-color -out=plano >"$obra/saida" 2>&1; then
    grep -m1 '^Error' "$obra/saida"
    continue
  fi
  grep -E '^(Plan:|No changes)|has moved to|will no longer be managed' "$obra/saida" || true
  terraform -chdir="$obra" show -json plano >"$obra/plano.json"
  motivos=$(opa eval -f raw -d "$politica" -i "$obra/plano.json" \
    'concat("\n", [m | some m in data.fundacao.recusa; contains(m, "apaga dados")])')
  if [ -n "$motivos" ]; then
    echo "política: $motivos"
  else
    terraform -chdir="$obra" apply -no-color plano | grep '^Apply'
  fi
done
rm -r "$obra"
```

## A política lê o plano

As travas do Terraform moram no código, e o código é justamente o que está mudando. A política fica **do lado de fora**. Ela é escrita em **Rego**, a linguagem do [Open Policy Agent](https://www.openpolicyagent.org/), e recebe o plano pronto, em JSON:

```text politicas/fundacao.rego
# Lê o plano em JSON e devolve uma frase para cada motivo de recusa.
package fundacao

guardam_dados := {"aws_db_instance", "aws_s3_bucket"}

mudancas contains r if {
	some r in input.resource_changes
	r.mode == "managed"
}

# "delete" aparece tanto em apagar quanto em trocar um recurso por outro.
recusa contains frase if {
	some r in mudancas
	guardam_dados[r.type]
	"delete" in r.change.actions
	frase := sprintf("%s: o plano apaga dados", [r.address])
}

recusa contains frase if {
	some r in mudancas
	r.type == "aws_db_instance"
	aberto(r.change.after)
	frase := sprintf("%s: o banco precisa ser cifrado e sem endereço público", [r.address])
}

aberto(banco) if banco.publicly_accessible
aberto(banco) if not banco.storage_encrypted

recusa contains frase if {
	some r in mudancas
	r.type == "aws_vpc_security_group_ingress_rule"
	r.change.after.cidr_ipv4 == "0.0.0.0/0"
	not so_https(r.change.after)
	frase := sprintf("%s: aberta para a internet inteira", [r.address])
}

so_https(regra) if {
	regra.from_port == 443
	regra.to_port == 443
}

# Regra escrita dentro do grupo escaparia da recusa de cima. Só conta o que este plano acrescenta:
# a AWS também lista no grupo as regras declaradas do lado de fora.
recusa contains frase if {
	some r in mudancas
	r.type == "aws_security_group"
	antes := {regra | some regra in r.change.before.ingress}
	depois := {regra | some regra in r.change.after.ingress}
	count(depois - antes) > 0
	frase := sprintf("%s: escreva a entrada em aws_vpc_security_group_ingress_rule", [r.address])
}

recusa contains frase if {
	some r in mudancas
	r.change.after.tags_all
	some etiqueta in {"ambiente", "camada", "dono"}
	not r.change.after.tags_all[etiqueta]
	frase := sprintf("%s: falta a etiqueta %s", [r.address, etiqueta])
}
```

Cada bloco `recusa` é uma frase com condições. Se todas valem, a frase entra na lista. Lista vazia, plano aceito. O passo do bucket renomeado termina assim:

```text
política: aws_s3_bucket.fotos: o plano apaga dados
```

Olhe a comparação `depois - antes` na regra do grupo de segurança. A primeira versão só contava as regras dentro do grupo e recusou um plano correto. A AWS **lista** no grupo também as regras criadas do lado de fora, e o Terraform as traz para o estado. Descobrimos isso no emulador. Com o provedor simulado, passava.

> [!nao] Política que ninguém entende
>
> “Violação da regra SEC-0417” faz a pessoa pedir uma exceção. “O plano apaga dados” faz a pessoa olhar o plano. Escreva a frase para quem vai lê-la com pressa.

> [!atencao] O Terraform tem uma política própria
>
> Desde a 1.17 existe o Terraform Policy, com a mesma linguagem dos arquivos `.tf`. Escrevemos nele as quatro primeiras regras, e os testes locais passaram com o `tfpolicy`. Ao usar `terraform plan -policies`, porém, o programa pediu uma autorização da HCP Terraform, que não temos. Se a sua empresa já usa esse serviço, compare os dois.
