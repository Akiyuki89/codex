> [!definicao]
>
> Ter **dados em duas regiões** é manter uma segunda cópia a centenas ou milhares de quilômetros. Existem dois jeitos de copiar. No **assíncrono**, o sistema responde ao cliente e copia logo depois. No **síncrono**, ele só responde depois que a outra região confirmar.

> [!analogia] A escritura em dois cartórios
>
> Você registra a casa no cartório daqui e quer uma via no de outra cidade. Num jeito, sai do balcão com o papel na mão, e a segunda via segue **pelo correio**. Se o daqui pegar fogo à tarde, a via que estava no caminhão se perde. No outro, o escrivão **telefona**, espera o colega anotar e só então carimba. Nada se perde, e a fila anda devagar.

```animacao
escritura-em-dois-cartorios-aws
```

## A distância cobra

A luz na fibra leva tempo. Entre São Paulo e a Virgínia, uma ida e volta custa mais de 100 ms, como mostra [o artigo de latência](/conceitos/latencia-entre-regioes-e-azs-na-aws). Um pedido que grava cinco vezes, esperando a cada uma, fica mais de meio segundo mais lento.

Por isso quase todo mundo copia de forma assíncrona e aceita perder um pouco. Uma simulação de quanto é esse "um pouco", com vinte gravações por segundo e a região caindo em um instante qualquer:

```py atraso.py
import random
random.seed(7)

def perda(atraso_medio, quedas=2000, por_segundo=20):
    perdidos = []
    for _ in range(quedas):
        # cada gravação dos últimos segundos tem o próprio atraso; some quem ainda não chegou
        janela = int(atraso_medio * 8 * por_segundo) + 1
        perdidos.append(sum(random.expovariate(1 / atraso_medio) > i / por_segundo for i in range(janela)))
    perdidos.sort()
    return sum(perdidos) / quedas, perdidos[int(quedas * .99)]

print("atraso médio   perde em média   em 1 de cada 100 quedas")
for a in (0.2, 1, 5, 60):
    m, p = perda(a)
    print(f"{a:8} s {m:15.0f} {p:22}")
```

```text simulação: gravações perdidas
atraso médio   perde em média   em 1 de cada 100 quedas
     0.2 s               4                      8
       1 s              20                     28
       5 s             101                    116
      60 s            1200                   1256
```

Com um segundo de atraso, somem umas vinte gravações. Com um minuto, mais de mil. A métrica de atraso de cada serviço é o número mais importante do seu painel, porque ela **é** a sua perda se a região cair agora.

## Como cada serviço copia

| Dado | Como | Atraso típico | Quem grava |
|---|---|---|---|
| Arquivos no [S3](/conceitos/replicacao-e-eventos-do-s3) | replicação entre buckets | a maioria em minutos; com *Replication Time Control*, 99,9% em até 15 minutos | os dois, se você ligar nos dois sentidos |
| [Aurora](/conceitos/aurora-global-database) | Global Database | em geral, menos de 1 segundo | uma região |
| RDS comum | réplica de leitura em outra região | segundos ou mais, conforme a carga | uma região |
| [DynamoDB](/conceitos/tabelas-globais-no-dynamodb) | tabelas globais | em geral, 1 segundo ou menos | todas |
| [Aurora DSQL](/conceitos/aurora-dsql) | cluster em duas regiões e uma testemunha | zero: síncrono | as duas |
| Disco EBS, banco pequeno | cópia do snapshot | o intervalo entre as fotos | nenhuma: é foto |
| Imagens do ECR | replicação do registro | minutos | a de origem |
| [Segredos](/conceitos/aws-secrets-manager) | réplica do segredo | segundos | a de origem |

O DynamoDB também tem um modo com **consistência forte** entre regiões, com perda zero. Ele exige três regiões de uma lista fechada: confira se a sua está nela antes de contar com isso.

## Copiar um arquivo, do jeito mínimo

```hcl main.tf
terraform {
  required_providers {
    aws = { source = "hashicorp/aws" }
  }
}

provider "aws" {}

resource "aws_s3_bucket" "copia" {
  region = "us-east-1"                     # a outra região, no mesmo arquivo
  bucket = "quitanda-notas-copia-123456789012"
}

resource "aws_s3_bucket_versioning" "copia" {
  region = "us-east-1"
  bucket = aws_s3_bucket.copia.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_replication_configuration" "notas" {
  bucket = "quitanda-notas-123456789012"   # este bucket também precisa de versionamento
  role   = "arn:aws:iam::123456789012:role/quitanda-replica"

  rule {
    id     = "tudo"
    status = "Enabled"
    filter {}
    delete_marker_replication { status = "Disabled" }
    destination {
      bucket        = aws_s3_bucket.copia.arn
      storage_class = "STANDARD_IA"
    }
  }
}
```

```text terraform validate
Success! The configuration is valid.
```

O `delete_marker_replication` desligado é uma decisão: apagar em São Paulo **não** apaga na Virgínia. A cópia passa a servir também contra engano. E atenção: a replicação vale só para arquivos novos. Os que já existiam pedem um [trabalho em lote](/conceitos/inventario-storage-lens-e-operacoes-em-lote-no-s3).

## Quanto custa

```text 200 GB guardados lá e 50 GB novos por mês
cópia de São Paulo para a Virgínia          50 GB  US$      6,90
guardar (preço de São Paulo)               200 GB  US$      8,10
S3, envios e listagens              40.000 envios  US$      0,28
----------------------------------------------------------------
Total do mês                                       US$     15,28
```

A transferência a partir de São Paulo é cara: mandar um gigabyte custa mais que o triplo de guardá-lo por um mês. O banco pesa mais ainda, porque do outro lado precisa existir uma máquina ligada recebendo.

> [!atencao] A cópia que ninguém consegue abrir
>
> O dado está do outro lado, cifrado com uma chave do KMS que só existe em São Paulo. No dia da queda, ela não responde. Use uma **chave multi-região**, ou recifre a cópia com uma chave da região de destino. Teste assim: entre na segunda região e tente ler um arquivo, sem tocar na primeira.
