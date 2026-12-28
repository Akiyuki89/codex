> [!definicao]
>
> Em infraestrutura não há regra de negócio em código, mas o princípio da **arquitetura limpa** continua valendo: cada parte tem **uma** responsabilidade e conhece o mínimo das outras. O que liga duas partes é um **contrato**, escrito e conferido.

> [!analogia] A bitola do trem
>
> Duas empresas constroem a mesma ferrovia, uma de cada ponta. Elas não combinam a cor dos vagões nem o uniforme. Combinam **a distância entre os trilhos**. Se essa medida bater, o trem passa. Se cada uma escolher a sua, os trilhos se encontram no meio do campo e não servem para nada.

```animacao
bitola-do-trem-terraform
```

## Quem pode conhecer o quê

| Parte | Responde | Não pode saber |
| --- | --- | --- |
| `modulos/` | Como se constrói uma rede | Ambiente, conta, onde mora o estado |
| `camadas/` | Que módulo usar, com quais dados | Detalhe de construção |
| `ambientes/` | Quanto, quantos, de que tamanho | Qualquer recurso |

O módulo é a regra. A camada é quem monta: escolhe o provedor, lê o contrato de baixo e publica o seu. Se você já leu sobre [portas e adaptadores](/conceitos/introducao-a-arquitetura-hexagonal), a variável é a porta, e a camada é o adaptador.

## Uma camada inteira

O começo é o mesmo nas três pastas:

```hcl camadas/rede/base.tf
# Este arquivo é igual nas três camadas.
terraform {
  required_version = ">= 1.17"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
  # O resto (bucket e chave) chega no init: muda com o ambiente.
  backend "s3" {
    region       = "sa-east-1"
    encrypt      = true
    use_lockfile = true
  }
}

provider "aws" {
  region = "sa-east-1"
  default_tags {
    tags = {
      ambiente = var.ambiente
      camada   = basename(abspath(path.root))
      dono     = "plataforma"
    }
  }
}

variable "ambiente" {
  type = string
  validation {
    condition     = contains(["homologacao", "producao"], var.ambiente)
    error_message = "Os ambientes são homologacao e producao."
  }
}
```

E o que faz de cada uma o que ela é:

```hcl camadas/dados/main.tf
variable "dados" {
  type = object({ maquina = string, critico = bool })
}

data "aws_ssm_parameter" "rede" {
  name = "/ipe/${var.ambiente}/rede"
}

module "dados" {
  source = "../../modulos/dados"
  nome   = "ipe-${var.ambiente}"

  rede    = jsondecode(data.aws_ssm_parameter.rede.insecure_value)
  maquina = var.dados.maquina
  critico = var.dados.critico
}

# A placa na porta: é só isto que as camadas de cima enxergam.
resource "aws_ssm_parameter" "contrato" {
  name           = "/ipe/${var.ambiente}/dados"
  type           = "String"
  insecure_value = jsonencode(module.dados.contrato)
}
```

Leia de cima para baixo: o que preciso da rede, o que construo e **o que conto aos outros**.

O contrato vai para o *Parameter Store*, um guarda-recados da AWS. A leitura do contrato da rede, por exemplo, devolve:

```json
{"versao":1,"vpc":"vpc-…","redes_dados":["subnet-…","subnet-…"], "…":"…"}
```

O Terraform tem um atalho para ler o estado de outra camada, o `terraform_remote_state`. Não o usamos. Para ler **uma** saída, ele exige permissão de ler o estado **inteiro**, com tudo o que houver de secreto ali.

## As outras duas

```hcl camadas/rede/main.tf
variable "rede" {
  type = object({ faixa = string, zonas = map(number), nat_por_zona = bool })
}

module "rede" {
  source = "../../modulos/rede"
  nome   = "ipe-${var.ambiente}"

  faixa        = var.rede.faixa
  zonas        = var.rede.zonas
  nat_por_zona = var.rede.nat_por_zona
}

# A placa na porta: é só isto que as camadas de cima enxergam.
resource "aws_ssm_parameter" "contrato" {
  name           = "/ipe/${var.ambiente}/rede"
  type           = "String"
  insecure_value = jsonencode(module.rede.contrato)
}
```

```hcl camadas/aplicacao/main.tf
variable "aplicacao" {
  type = object({
    imagem  = string
    dominio = string
    copias  = number
  })
}

data "aws_ssm_parameter" "rede" {
  name = "/ipe/${var.ambiente}/rede"
}

data "aws_ssm_parameter" "dados" {
  name = "/ipe/${var.ambiente}/dados"
}

# O certificado é renovado por fora. Aqui basta achar o que vale para o domínio.
data "aws_acm_certificate" "site" {
  domain   = var.aplicacao.dominio
  statuses = ["ISSUED"]
}

module "aplicacao" {
  source = "../../modulos/aplicacao"
  nome   = "ipe-${var.ambiente}"

  rede        = jsondecode(data.aws_ssm_parameter.rede.insecure_value)
  dados       = jsondecode(data.aws_ssm_parameter.dados.insecure_value)
  imagem      = var.aplicacao.imagem
  certificado = data.aws_acm_certificate.site.arn
  copias      = var.aplicacao.copias
}

output "endereco" {
  value = module.aplicacao.endereco
}
```

A aplicação lê os contratos das duas de baixo e não publica nenhum, porque ninguém depende dela. As setas apontam sempre para o mesmo lado. Uma volta (a rede lendo algo da aplicação) faria as duas esperarem uma pela outra.

## Os ambientes são só números

```text ambientes/producao/rede.tfvars
rede = {
  faixa        = "10.20.0.0/16"
  zonas        = { "sa-east-1a" = 0, "sa-east-1b" = 1, "sa-east-1c" = 2 }
  nat_por_zona = true
}
```

```text ambientes/producao/dados.tfvars
dados = {
  maquina = "db.t4g.medium"
  critico = true
}
```

```text ambientes/producao/aplicacao.tfvars
aplicacao = {
  imagem  = "111122223333.dkr.ecr.sa-east-1.amazonaws.com/loja@sha256:0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b"
  dominio = "loja.ipe.example"
  copias  = 3
}
```

A homologação tem os mesmos três arquivos, com outra faixa de endereços, duas zonas, uma saída só e máquinas menores:

```text ambientes/homologacao/rede.tfvars
rede = {
  faixa        = "10.10.0.0/16"
  zonas        = { "sa-east-1a" = 0, "sa-east-1b" = 1 }
  nat_por_zona = false
}
```

```text ambientes/homologacao/dados.tfvars
dados = {
  maquina = "db.t4g.micro"
  critico = false
}
```

```text ambientes/homologacao/aplicacao.tfvars
aplicacao = {
  imagem  = "111122223333.dkr.ecr.sa-east-1.amazonaws.com/loja@sha256:0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b0f3b"
  dominio = "loja.homologacao.ipe.example"
  copias  = 2
}
```

O código é o mesmo nos dois. Se a homologação funcionou, o que resta de diferente cabe nestes arquivos.

## Uma porta só

Ninguém roda `terraform` direto. Este programa escolhe o estado certo, confere a [política](/conceitos/fundacao-com-terraform-mudancas) e só aplica o plano salvo:

```bash camada.sh
#!/usr/bin/env bash
# Uso: ./camada.sh producao rede plan      e depois      ./camada.sh producao rede apply
set -euo pipefail
ambiente=$1 camada=$2 acao=$3
shift 3
raiz=$(cd "$(dirname "$0")" && pwd)
cd "$raiz/camadas/$camada"

export TF_DATA_DIR=.terraform/$ambiente # cada ambiente guarda a própria ligação com o estado
export TF_VAR_ambiente=$ambiente TF_IN_AUTOMATION=1
plano=$TF_DATA_DIR/plano

terraform init -input=false \
  -backend-config="bucket=${ESTADO_BUCKET:?diga em qual bucket mora o estado}" \
  -backend-config="key=$ambiente/$camada.tfstate" >/dev/null

# O plano só ganha o nome que o apply procura depois de passar pela política.
conferir() {
  terraform show -json "$plano.novo" >"$plano.json"
  motivos=$(opa eval -f raw -d "$raiz/politicas/fundacao.rego" -i "$plano.json" \
    'concat("\n", data.fundacao.recusa)')
  if [ -n "$motivos" ]; then
    printf '%s\n' "$motivos" "Plano recusado pela política."
    return 1
  fi
  mv "$plano.novo" "$plano"
  echo "Política: nada a recusar."
}

case $acao in
  plan)
    rm -f "$plano"
    terraform plan -input=false -out="$plano.novo" \
      -var-file="$raiz/ambientes/$ambiente/$camada.tfvars" "$@"
    conferir
    ;;
  # Sem plano salvo não há apply: o que entra no ar é exatamente o que alguém leu.
  apply) terraform apply -input=false "$@" "$plano" && rm "$plano" ;;
  *) terraform "$acao" "$@" ;;
esac
```

```bash
export ESTADO_BUCKET=ipe-estado
./camada.sh producao rede plan      # leia
./camada.sh producao rede apply     # aplica o que você leu
```

Dois detalhes evitam desastres. `TF_DATA_DIR` separa a ligação de cada ambiente: sem ele, trocar de homologação para produção na mesma pasta pode apontar para o estado errado. E o plano só recebe o nome que o `apply` procura **depois** de passar pela política. Se a conferência quebrar no meio, não sobra nada para aplicar.

> [!nao] Uma camada por recurso
>
> Animado com a ideia, alguém cria vinte estados: um para o bucket, outro para a fila. Agora subir um serviço exige vinte execuções na ordem certa. Divida por ritmo e por dono, e não por tipo de recurso.

> [!atencao] E o Terragrunt e o Stacks?
>
> O Terragrunt faz o papel do `camada.sh` com muito mais recursos. O Terraform Stacks, da HCP Terraform, encadeia camadas e propaga os valores sozinho. Aqui, cinquenta linhas de Bash deixam à mostra o que essas ferramentas fazem por você.
