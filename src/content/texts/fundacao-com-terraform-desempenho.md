> [!definicao]
>
> Antes de planejar, o Terraform pergunta à nuvem o estado de **cada** recurso que conhece. É a **atualização** (*refresh*). Ela existe para achar o que mudou sem passar pelo código, e custa pelo menos um pedido por recurso.

> [!analogia] A chamada no pátio
>
> A diretora precisa entregar um livro a um aluno. Ela junta a escola no pátio e chama **novecentos nomes**. Uma hora depois, entrega o livro. No outro dia, a professora do aluno faz a chamada **da turma dela** e entrega em um minuto. As outras turmas nem saíram da sala.

```animacao
chamada-no-patio-terraform
```

## O que vamos medir

Uma empresa inventada, com 150 serviços. Cada um tem seis recursos: registro, duas filas, um endereço, um papel e uma permissão. A mudança é a mais boba possível: guardar os registros de **um** serviço por 60 dias, no lugar de 30.

```hcl medir/empresa/main.tf
# Uma empresa de mentira: cada serviço tem seis recursos, como costuma ter na vida real.
terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.75"
    }
  }
}

provider "aws" {
  region = "sa-east-1"
}

variable "estado" { type = string }
variable "quantos" { type = number }
variable "dias_do_servico_1" {
  type    = number
  default = 30
}

locals {
  servicos = { for n in range(1, var.quantos + 1) : "${var.estado}-${n}" => n }
}

resource "aws_cloudwatch_log_group" "este" {
  for_each          = local.servicos
  name              = "/empresa/${each.key}"
  retention_in_days = each.value == 1 ? var.dias_do_servico_1 : 30
}

resource "aws_sqs_queue" "sobras" {
  for_each = local.servicos
  name     = "${each.key}-sobras"
}

resource "aws_sqs_queue" "fila" {
  for_each       = local.servicos
  name           = each.key
  redrive_policy = jsonencode({ deadLetterTargetArn = aws_sqs_queue.sobras[each.key].arn, maxReceiveCount = 5 })
}

resource "aws_ssm_parameter" "endereco" {
  for_each       = local.servicos
  name           = "/empresa/${each.key}/fila"
  type           = "String"
  insecure_value = aws_sqs_queue.fila[each.key].url
}

resource "aws_iam_role" "este" {
  for_each = local.servicos
  name     = each.key
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "sts:AssumeRole", Principal = { Service = "ecs-tasks.amazonaws.com" } }]
  })
}

resource "aws_iam_role_policy" "fila" {
  for_each = local.servicos
  name     = "usar-a-fila"
  role     = aws_iam_role.este[each.key].id
  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = ["sqs:ReceiveMessage", "sqs:DeleteMessage"], Resource = aws_sqs_queue.fila[each.key].arn }]
  })
}
```

O programa cria a empresa inteira num estado, e um time de dez serviços em outro. Depois planeja a mesma mudança de cinco jeitos.

```bash medir/planos.sh
#!/usr/bin/env bash
# A mesma mudança de uma linha, planejada de cinco jeitos. Conta segundos e pedidos à nuvem.
# Antes: ATRASO_MS=40 laboratorio/ligar.sh && . laboratorio/lab.env
set -euo pipefail
cd "$(dirname "$0")"
servicos=${SERVICOS:-150} rodadas=${RODADAS:-3}
conta() { curl -s --noproxy '*' "http://127.0.0.1:${PORTA:-25567}/conta" | tr -dc 0-9; }

preparar() { # nome do estado, quantos serviços
  mkdir -p "obra/$1" && cp empresa/main.tf "obra/$1/"
  printf 'estado = "%s"\nquantos = %s\n' "$1" "$2" >"obra/$1/terraform.tfvars"
  terraform -chdir="obra/$1" init >/dev/null
  terraform -chdir="obra/$1" apply -auto-approve -parallelism=30 | grep '^Apply'
}

planejar() { # frase, pasta, opções do plan
  local frase=$1 pasta=$2 tempos=() antes
  shift 2
  for _ in $(seq "$rodadas"); do
    conta >/dev/null
    antes=$(date +%s%N)
    terraform -chdir="$pasta" plan -var dias_do_servico_1=60 "$@" | grep '1 to change' >/dev/null
    tempos+=($((($(date +%s%N) - antes) / 1000000)))
    pedidos=$(conta)
  done
  meio=$(printf '%s\n' "${tempos[@]}" | sort -n | sed -n "$((rodadas / 2 + 1))p")
  printf '%-34s %6s ms %6s pedidos\n' "$frase" "$meio" "$pedidos"
}

[ -d obra/tudo ] || preparar tudo "$servicos"
[ -d obra/time ] || preparar time 10

planejar "tudo num estado só" obra/tudo
planejar "tudo, 30 pedidos por vez" obra/tudo -parallelism=30
planejar "tudo, -minimal-refresh" obra/tudo -minimal-refresh
planejar "tudo, -refresh=false" obra/tudo -refresh=false
planejar "só o estado do time" obra/time
```

## A catraca

Entre o Terraform e o emulador fica um programa que **conta** os pedidos e atrasa cada um em 40 milissegundos. Sem o atraso, a nuvem estaria a zero de distância, o que ninguém tem.

```py laboratorio/catraca.py
"""Fica entre o Terraform e o emulador: conta cada pedido e o atrasa um pouco, como faria a internet."""
import http.client, json, os, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PORTA, EMULADOR = int(os.environ["PORTA"]), int(os.environ["PORTA_EMULADOR"])
ATRASO = float(os.environ.get("ATRASO_MS", "0")) / 1000
trava, conta = threading.Lock(), {"pedidos": 0}
local = threading.local()


class Catraca(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def passar(self):
        corpo = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        if self.path == "/conta":  # não vai para o emulador: devolve a contagem e zera
            with trava:
                texto = json.dumps(conta).encode()
                conta["pedidos"] = 0
            return self.responder(200, {"Content-Type": "application/json"}, texto)
        time.sleep(ATRASO)
        caminho = "/" + self.path.split("/", 3)[3] if self.path.startswith("http") else self.path
        if not hasattr(local, "linha"):
            local.linha = http.client.HTTPConnection("127.0.0.1", EMULADOR)
        local.linha.request(self.command, caminho, corpo, {**self.headers, "Host": "127.0.0.1"})
        volta = local.linha.getresponse()
        texto = volta.read()
        with trava:
            conta["pedidos"] += 1
        self.responder(volta.status, dict(volta.getheaders()), texto)

    def responder(self, status, cabecalhos, corpo):
        self.send_response_only(status)
        for nome, valor in cabecalhos.items():
            if nome.lower() not in ("transfer-encoding", "connection", "content-length"):
                self.send_header(nome, valor)
        if self.command != "HEAD":
            self.send_header("Content-Length", str(len(corpo)))
        elif "Content-Length" in cabecalhos:
            self.send_header("Content-Length", cabecalhos["Content-Length"])
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(corpo)

    do_GET = do_POST = do_PUT = do_DELETE = do_HEAD = do_PATCH = passar

    def log_message(self, *_):
        pass


ThreadingHTTPServer(("127.0.0.1", PORTA), Catraca).serve_forever()
```

O atraso é uma **escolha nossa**, e não uma medida da AWS. Por isso a coluna que importa é a dos pedidos: ela seria a mesma na sua casa.

## O resultado

Tempo do meio de três rodadas, com Terraform 1.17.3, num computador de 16 processadores lógicos:

```text
tudo num estado só                 21113 ms   2101 pedidos
tudo, 30 pedidos por vez             8970 ms   2101 pedidos
tudo, -minimal-refresh               5468 ms    303 pedidos
tudo, -refresh=false                 2677 ms      1 pedidos
só o estado do time                 3255 ms    141 pedidos
```

| Jeito | O que você ganha | O que você perde |
| --- | --- | --- |
| `-parallelism=30` | Menos espera | Nada no plano, mas a AWS pode limitar quem pede demais |
| `-minimal-refresh` | Só confere o que parece ter mudado | O que mudaram à mão no resto não aparece |
| `-refresh=false` | Não confere nada | O plano acredita num retrato antigo |
| Estado dividido | Confere **tudo** o que é seu, rápido | Trabalho de organização, uma vez só |

Olhe a última linha com a primeira. Dividir cortou os pedidos em **15 vezes** e o tempo em mais de **6 vezes**, sem deixar de conferir nada do time. É o único ganho da lista que não vem de fechar os olhos.

## O que os números escondem

- **Dois segundos e meio são o piso.** Mesmo sem perguntar nada, o plano levou 2,7 s: abrir o provedor da AWS, ler o código e montar o grafo. Nenhuma divisão reduz isso.
- **`-minimal-refresh` não pediu um só.** Ele é novo na versão 1.17. Conferiu o registro que mudou e também as 150 filas, embora nada nelas tivesse mudado. Não investigamos por que o provedor as considera suspeitas.
- **O emulador também cansa.** Com 30 pedidos por vez, parte do tempo é dele. Na AWS de verdade, os números em segundos seriam outros.

## Quando usar cada um

No dia a dia, estado dividido e plano completo. `-minimal-refresh` serve para tentativas rápidas enquanto você escreve. O plano que vai para a produção deve ser **sempre** o completo, e uma conferência à noite acha o que mudaram à mão.

> [!nao] Resolver a lentidão com -target
>
> `-target` planeja um pedaço e ignora o resto. O próprio Terraform avisa que é para casos excepcionais. Usado todo dia, ele esconde mudanças pendentes, até o dia em que alguém roda o plano inteiro e leva um susto.

> [!atencao] Não divida só pela velocidade
>
> Cem recursos num estado planejam em poucos segundos. Se o seu plano ainda cabe na paciência de quem espera, o motivo para dividir é o **estrago possível**, e não o relógio.
