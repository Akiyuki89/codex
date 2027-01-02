> [!definicao]
>
> Todo desenho de arquitetura tem caixas e setas. As caixas têm preço conhecido. As **setas** também custam, e ninguém escreve o valor nelas. Este artigo é sobre as setas.

> [!analogia] O frete e o pedágio
>
> A Jandira achou tomate a R$ 2 em outra cidade. Comprou mil quilos e comemorou. Depois vieram o **frete**, o **pedágio** na ida, o pedágio na volta e o **galpão** para guardar. O tomate saiu mais caro que o da esquina. Ela não errou a conta do tomate. Ela **esqueceu o caminho**.

```animacao
frete-e-pedagio-aws
```

## A tabela do caminho

| De | Para | US$ por GB, em São Paulo |
|---|---|---|
| internet | AWS | 0 |
| AWS | internet | 0,15, depois dos 100 GB gratuitos do mês |
| uma zona | outra zona | 0,01 **em cada ponta**: 0,02 |
| São Paulo | Virgínia | 0,138 |
| servidor | NAT | 0,093, somado ao destino |
| servidor | S3, por gateway endpoint | 0 |
| S3 | CloudFront | 0 |
| CloudFront | internet | 0,11, depois de 1 TB gratuito |

## Um mês de uma loja média

Três zonas, 3 TB lidos do S3 pelos servidores, 2 TB entre zonas, 1 TB para a internet e 600 GB de log:

```text do jeito que costuma nascer
3 NAT Gateways                  2.190 horas  US$    203,67
fotos do S3, passando pelo NAT     3.000 GB  US$    279,00
conversa entre zonas               4.000 GB  US$     40,00
saída para a internet                900 GB  US$    135,00
escrever logs                        600 GB  US$    540,00
guardar logs por um ano            1.080 GB  US$     44,06
----------------------------------------------------------
Total do mês                                 US$  1.241,73
```

Para guardar, supusemos o log comprimido a 15% do tamanho.

```text depois de quatro mudanças
3 NAT Gateways                           2.190 horas  US$    203,67
só o que vai para a internet                   50 GB  US$      4,65
conversa entre zonas                        1.200 GB  US$     12,00
saída pelo CloudFront, no 1 TB gratuito         0 GB  US$      0,00
escrever logs                                 150 GB  US$    135,00
guardar logs por um mês                     22,50 GB  US$      0,92
-------------------------------------------------------------------
Total do mês                                          US$    356,24
```

Nenhum servidor mudou de tamanho. Nenhuma função do sistema sumiu.

## Mudança 1: o S3 fora do NAT

```hcl main.tf
terraform {
  required_providers { aws = { source = "hashicorp/aws" } }
}
provider "aws" {}

variable "vpc" { default = "vpc-0aaa1111bbbb2222c" }
variable "rotas" { default = ["rtb-0aaa1111bbbb2222c"] }

resource "aws_vpc_endpoint" "gratuitos" {
  for_each          = toset(["s3", "dynamodb"])
  vpc_id            = var.vpc
  service_name      = "com.amazonaws.sa-east-1.${each.key}"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = var.rotas
}
```

```text conferência do arquivo
Success! The configuration is valid.
```

Os dois endpoints do tipo **gateway**, S3 e DynamoDB, não cobram nada. Os outros, do tipo interface, cobram por hora e por GB, e valem a pena só com bastante tráfego. Imagens de contêiner também passam pelo NAT: elas ficam no S3 por baixo, e o endpoint gratuito já tira a maior parte.

## Mudança 2: log enxuto

Um pedido, escrito de três jeitos. Medido de verdade, com mil linhas de cada:

```py log.py
import json, zlib
def tudo(i): return json.dumps({"nivel": "DEBUG", "hora": f"2027-01-02T10:00:{i % 60:02}.123Z", "servico": "pedidos", "mensagem": "pedido recebido com sucesso e enviado para processamento",
  "pedido": {"id": i, "itens": [{"codigo": f"P{j:04}", "nome": "Tomate italiano kg", "qtd": j, "preco": 8.9} for j in range(1, 9)]}, "cabecalhos": {"user-agent": "Mozilla/5.0 (X11; Linux x86_64) Gecko/20100101", "accept": "application/json", "x-forwarded-for": "203.0.113.7"}})
def enxuto(i): return json.dumps({"hora": f"2027-01-02T10:00:{i % 60:02}Z", "ev": "pedido_criado", "id": i, "itens": 8, "ms": 41})
amostra = lambda i: enxuto(i) if i % 10 == 0 else None           # 1 em 10; erros, sempre

GB_MES = 100 * 86400 * 30 / 1e9                                  # 100 pedidos por segundo
for nome, f in (("o pedido inteiro", tudo), ("só o que se procura", enxuto), ("idem, 1 em cada 10", amostra)):
    b = sum(len(l) + 26 for i in range(1000) if (l := f(i))) / 1000     # o CloudWatch soma 26 bytes por evento
    print(f"{nome:21}{b:6.0f} bytes por pedido{b * GB_MES:7.0f} GB por mês   US$ {b * GB_MES * .9:6.0f}")
```

```text a 100 pedidos por segundo
o pedido inteiro        952 bytes por pedido    247 GB por mês   US$    222
só o que se procura     114 bytes por pedido     30 GB por mês   US$     27
idem, 1 em cada 10       11 bytes por pedido      3 GB por mês   US$      3
```

O que se escolhe escrever mudou a conta em oito vezes, sem perder o que se procura. Para o que é guardado e quase nunca lido, mande direto para o S3, ou use a classe *Infrequent Access* do CloudWatch Logs. E defina **prazo**: o padrão é guardar para sempre.

## Mudança 3: conversar na mesma zona

Cada chamada entre zonas paga dos dois lados. Com muitos serviços pequenos, isso soma:

- o balanceador NLB pode mandar só para a própria zona; no ALB, cruzar zonas não é cobrado;
- leia do cache e da réplica da **mesma zona**;
- a cópia do RDS Multi-AZ e a replicação do Aurora entre zonas **não** são cobradas.

Não junte tudo em uma zona para economizar. A [disponibilidade](/conceitos/o-que-cada-um-protege-na-aws) vale mais que US$ 0,02.

## Mudança 4: o CloudFront na saída

Do S3 ou do balanceador até o CloudFront, a ida é gratuita. Dele para a internet, há 1 TB gratuito por mês. Além do preço, o site fica mais rápido. Há também [planos de preço fixo](/conceitos/amazon-cloudfront), a partir de zero, sem cobrança de excesso.

## Os silenciosos

| Esquecido | Por mês, em São Paulo |
|---|---|
| Disco gp3 solto de 500 GB | US$ 76 |
| IP público parado | US$ 3,65 |
| Balanceador sem nada atrás | US$ 24,82 |
| NAT da região de teste | US$ 67,89 |
| Cópia de 1 TB de um servidor apagado | até US$ 68 |
| Cluster EKS em versão antiga | US$ 365, em vez de US$ 73 |

São sempre pequenos. São sempre muitos.

> [!atencao] Cortou o NAT e caiu o sistema
>
> Para economizar, alguém deixou um NAT só para as três zonas. A conta caiu US$ 136, e **duas** zonas passaram a pagar travessia e a depender da primeira. No dia em que ela falhou, caíram todas. Tire **tráfego** do NAT antes de tirar NAT.
