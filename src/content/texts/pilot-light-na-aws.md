> [!definicao]
>
> Na estratégia **Pilot Light** (chama piloto), a segunda região mantém ligado só o que **demora para existir**: o banco, recebendo cópia o tempo todo. Rede, balanceador e permissões já estão montados. Os servidores existem na receita, em quantidade **zero**.

> [!analogia] A chama do aquecedor
>
> O aquecedor a gás deixa uma **chaminha** acesa dia e noite. Ela não esquenta a água de ninguém e gasta quase nada. Quando alguém abre o chuveiro, o fogo grande pega na hora, porque não é preciso procurar o fósforo. Com a chaminha apagada, o banho começa com alguém agachado na área de serviço.

```animacao
chama-do-aquecedor-aws
```

## Um arquivo, três estratégias

A diferença entre as três próximas estratégias cabe em **um número**: quantas cópias do programa ficam ligadas. O mesmo Terraform serve para todas.

```hcl main.tf
locals {
  reserva = "us-east-1"
  copias  = { piloto = 0, morna = 2, cheia = 6 }[var.modo]
}

# os dados acompanham sempre, em qualquer modo
resource "aws_db_instance" "copia" {
  region              = local.reserva
  identifier          = "quitanda-copia"
  replicate_source_db = "arn:aws:rds:sa-east-1:123456789012:db:quitanda"
  instance_class      = "db.t4g.medium"
  multi_az            = var.modo == "cheia"
  storage_encrypted   = true
  kms_key_id          = "arn:aws:kms:us-east-1:123456789012:key/11111111-2222-3333-4444-555555555555"
  skip_final_snapshot = true
}

# o programa: a receita existe, a quantidade é que muda
resource "aws_ecs_service" "site" {
  region          = local.reserva
  name            = "site"
  cluster         = aws_ecs_cluster.reserva.id
  task_definition = "arn:aws:ecs:us-east-1:123456789012:task-definition/quitanda-site:12"
  launch_type     = "FARGATE"
  desired_count   = local.copias

  network_configuration {
    subnets = ["subnet-0aaa", "subnet-0bbb", "subnet-0ccc"]
  }
}
```

```bash
for modo in piloto morna cheia; do
  echo "== $modo"
  terraform plan -var modo=$modo | grep -E 'desired_count|multi_az|^Plan'
done
```

```text saída do plano
== piloto
      + multi_az                              = false
      + desired_count                      = 0
Plan: 3 to add, 0 to change, 0 to destroy.
== morna
      + multi_az                              = false
      + desired_count                      = 2
Plan: 3 to add, 0 to change, 0 to destroy.
== cheia
      + multi_az                              = true
      + desired_count                      = 6
Plan: 3 to add, 0 to change, 0 to destroy.
```

No dia, o roteiro é `terraform apply -var modo=cheia`. Escreva esse comando, com o nome de quem pode rodá-lo, e guarde uma cópia fora da AWS. (O plano foi feito no emulador: nenhum banco foi criado.)

## Ligar a chama grande

**De 0 a 6 cópias**

```fluxo
Promover o banco | a réplica vira principal e reinicia: alguns minutos
Aumentar o programa | de 0 para 6 cópias
Aumentar o banco | se a réplica era menor; mais alguns minutos
Conferir | um pedido de verdade
Trocar o tráfego | DNS ou Global Accelerator
```

Promover uma réplica do RDS é uma viagem **sem volta**: ela se separa do original. Para voltar para casa, será preciso criar uma réplica nova no outro sentido. No [Aurora Global](/conceitos/aurora-global-database), a volta é parte do produto.

## Quanto custa

```text um mês, com preços de São Paulo
réplica, uma zona                                    730 horas  US$    100,01
RDS, disco gp3                                          100 GB  US$     21,90
mudanças do banco e arquivos                             60 GB  US$      8,28
S3 Standard, guardar                                    200 GB  US$      8,10
ECR, imagens                                              5 GB  US$      0,50
Route 53, opção extra da verificação (HTTPS, 10 s)  1 recursos  US$      1,00
-----------------------------------------------------------------------------
Total do mês                                                    US$    139,79
```

O banco é quase tudo. Por isso muita gente usa uma réplica **menor** que o principal. Cuidado: se ela for pequena demais, fica para trás nos picos, e o seu RPO cresce justo no dia de movimento.

## Piloto ou reserva morna?

A AWS dá um teste de uma frase: **se a segunda região recebesse um cliente agora, sem ninguém tocar em nada, ela responderia?** Se não, é piloto. Se sim, mesmo devagar, é [reserva morna](/conceitos/warm-standby-na-aws).

> [!atencao] Todo mundo liga ao mesmo tempo
>
> Quando uma região inteira tem problema, milhares de empresas correm para as vizinhas e pedem máquinas na mesma hora. Os tipos mais comuns podem faltar. Duas proteções: uma **reserva de capacidade** para o mínimo que você precisa (paga, usando ou não), e uma lista com três tipos de máquina aceitos. Confira também os [limites da conta](/conceitos/pedir-aumento-de-limite-na-aws) na segunda região: conta que nunca usou aquele lugar começa com pouco.
