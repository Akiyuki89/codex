> [!definicao]
>
> A CloudFront protege só quem passa por ela. Este artigo fecha o resto: a **origem**, que não deve aceitar mais ninguém; os **cabeçalhos**, que orientam o navegador; e o **plano**, que define quanto se paga.

> [!analogia] A cozinha sem porta para a rua
>
> O restaurante tinha garçom na frente e a cozinha com porta para o beco. Alguns clientes descobriram o beco: entravam por ali, sem passar pelo caixa. A dona mandou **tirar a porta**. Agora só existe o balcão por onde o garçom busca os pratos. Não é uma porta trancada. É uma parede.

```animacao
cozinha-sem-porta-aws
```

## Bucket: só a distribuição entra

O **Origin Access Control** (OAC) faz a CloudFront assinar cada pedido ao S3. O bucket continua com todo o bloqueio público ligado, e uma política aceita só aquela distribuição:

```json politica-bucket.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": { "Service": "cloudfront.amazonaws.com" },
    "Action": "s3:GetObject",
    "Resource": "arn:aws:s3:::quitanda-site/*",
    "Condition": {
      "StringEquals": { "AWS:SourceArn": "arn:aws:cloudfront::123456789012:distribution/E1ABCDEF" }
    }
  }]
}
```

```bash
aws s3 mb s3://quitanda-site > /dev/null
aws s3api put-public-access-block --bucket quitanda-site --public-access-block-configuration \
  BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-policy --bucket quitanda-site --policy file://politica-bucket.json
aws s3api get-bucket-policy --bucket quitanda-site --query Policy --output text | jq -c '.Statement[0].Principal'
```

```text saída
{"Service":"cloudfront.amazonaws.com"}
```

A `Condition` importa. Sem ela, **qualquer** distribuição, de qualquer conta, leria o seu bucket. Se os arquivos usam uma chave própria do KMS, ela também precisa aceitar a CloudFront.

O jeito antigo chama-se OAI. Se encontrar um, troque por OAC. As saídas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

## Balanceador: sem porta para a rua

Com **VPC origins**, o ALB fica em sub-rede **privada**, com esquema interno. Não há endereço público para alguém descobrir.

**Um caminho só**

```fluxo
Internet
CloudFront, com WAF
Placa de rede da CloudFront, dentro da sua sub-rede privada
ALB interno | só aceita o grupo CloudFront-VPCOrigins-Service-SG
Contêineres
```

```hcl origem.tf
resource "aws_cloudfront_vpc_origin" "alb" {
  vpc_origin_endpoint_config {
    name                   = "quitanda-alb"
    arn                    = var.alb_arn
    http_port              = 80
    https_port             = 443
    origin_protocol_policy = "https-only"
    origin_ssl_protocols {
      items    = ["TLSv1.2"]
      quantity = 1
    }
  }
}

resource "aws_vpc_security_group_ingress_rule" "so_cloudfront" {
  security_group_id            = var.sg_alb
  referenced_security_group_id = var.sg_cloudfront # criado pela AWS junto com a primeira VPC origin
  from_port                    = 443
  to_port                      = 443
  ip_protocol                  = "tcp"
}
```

```hcl cabecalhos.tf
resource "aws_cloudfront_response_headers_policy" "seguro" {
  name = "quitanda-seguro"
  security_headers_config {
    strict_transport_security {
      access_control_max_age_sec = 31536000
      include_subdomains         = true
      override                   = true
    }
    content_type_options { override = true }
    frame_options {
      frame_option = "DENY"
      override     = true
    }
    referrer_policy {
      referrer_policy = "strict-origin-when-cross-origin"
      override        = true
    }
    content_security_policy {
      content_security_policy = "default-src 'self'; img-src 'self' data:; frame-ancestors 'none'"
      override                = true
    }
  }
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

Detalhes que travam a primeira tentativa:

- A VPC precisa **ter** um Internet Gateway, mesmo sem nenhuma rota para ele. É só um sinal de que aquela VPC pode receber da internet.
- A criação leva até 15 minutos.
- Não serve para gRPC, nem com Lambda@Edge do lado da origem.
- Não há custo a mais, e funciona em São Paulo.

Se a origem **não pode** ser privada, a segunda melhor saída junta duas travas: security group que aceita só a lista de prefixos `com.amazonaws.global.cloudfront.origin-facing`, e um cabeçalho secreto que a distribuição acrescenta e o balanceador exige. A lista sozinha não serve: ela inclui a distribuição de **qualquer** cliente da AWS.

## Os cabeçalhos

O arquivo `cabecalhos.tf` acima põe na resposta as proteções explicadas em [cabeçalhos de segurança](/conceitos/cabecalhos-de-seguranca), sem uma linha no programa. Comece a política de conteúdo (CSP) em modo de relatório: ela costuma quebrar um script de terceiros que ninguém lembrava.

## Planos: preço fixo

Desde o fim de 2025 dá para assinar um plano por distribuição, que junta CDN, WAF, DNS, certificado, registros e um pouco de S3. Em janeiro de 2027:

| | Free | Pro | Business | Premium |
| --- | --- | --- | --- | --- |
| Por mês | US$ 0 | US$ 15 | US$ 200 | US$ 1.000 |
| Pedidos | 1 milhão | 10 milhões | 125 milhões | 500 milhões |
| Transferência | 100 GB | 50 TB | 50 TB | 50 TB |
| Comportamentos | 5 | 10 | 50 | 100 |
| Regras de WAF | 5 | 25 | 50 | 75 |
| KeyValueStore e registros | | Sim | Sim | Sim |
| VPC origins e políticas próprias | | | Sim | Sim |
| Troca de origem e Origin Shield | | | | Sim |

**Não há cobrança de excedente.** Quem passa da cota com frequência pode perder desempenho e é convidado a subir de plano. São até três gratuitos por conta, com um domínio raiz por plano.

```py plano.py
def por_uso(gb, milhoes, regras_waf):
    return max(0, gb - 1000) * 0.11 + max(0, milhoes - 10) * 2.2 + 5 + regras_waf + milhoes * 0.6
for nome, gb, mi, regras in [("blog", 50, 0.5, 3), ("quitanda", 800, 8, 5), ("loja grande", 9000, 90, 8)]:
    plano = 0 if gb <= 100 and mi <= 1 else 15 if mi <= 10 else 200
    print(f"{nome:<12} por uso, com WAF: US$ {por_uso(gb, mi, regras):>7.2f} | plano: US$ {plano}".replace(".", ","))
```

```bash
python3 plano.py
```

```text saída
blog         por uso, com WAF: US$    8,30 | plano: US$ 0
quitanda     por uso, com WAF: US$   14,80 | plano: US$ 15
loja grande  por uso, com WAF: US$ 1123,00 | plano: US$ 200
```

```ramos
Plano ou por uso?
Site pessoal ou de cliente pequeno, com medo de susto -> Free
Site em S3 com muito tráfego -> Pro
Preciso de VPC origin sem pagar US$ 200 -> Por uso. O recurso em si não custa
Lambda@Edge, ou ajustes que o plano não cobre -> Por uso
Tráfego que dobra de um mês para o outro -> Plano, pela previsão
```

> [!nao] Arquivo para quem pagou
>
> Para um curso ou um relatório privado, a CloudFront aceita **endereços assinados**, com prazo, e cookies assinados, que valem para uma pasta inteira. Sem isso, um link copiado funciona para qualquer um.

> [!atencao] Fechar na ordem errada derruba
>
> Primeiro crie a origem nova e aponte a distribuição. Espere os registros do balanceador antigo zerarem. Só então tire o acesso público. Ao contrário, o site fica fora pelos minutos que a mudança leva para chegar ao mundo.
