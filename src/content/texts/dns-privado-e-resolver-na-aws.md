> [!definicao]
>
> Uma **zona privada** guarda nomes que só valem dentro das suas VPCs, como `banco.quitanda.internal`. O **Route 53 Resolver** é o servidor de DNS que toda VPC já tem, e que responde tanto esses nomes quanto os da internet.

> [!analogia] O quadro de ramais
>
> Dentro da quitanda há um quadro na parede: caixa 21, estoque 34. Quem está dentro liga "34". Quem está na rua não encontra esse número em lista nenhuma, e nem precisa. Quando a farmácia virou sócia, puseram uma linha no quadro: "ramais da farmácia: pergunte à recepção de lá".

```animacao
quadro-de-ramais-aws
```

## O servidor que já está aí

Numa VPC `10.20.0.0/16`, ele atende em `10.20.0.2`, e também em `169.254.169.253`. Todo servidor já nasce apontado para ele. A ordem em que procura a resposta:

**"Qual o endereço de banco.quitanda.internal?"**

```fluxo
Há regra de encaminhamento para este nome? | manda perguntar ao outro servidor
Há zona privada com este nome, ligada a esta VPC? | responde por ela
É um nome da própria AWS, como ip-10-20-16-9 ou um endpoint? | responde
Nada disso | procura na internet, como qualquer resolvedor
```

Duas opções da VPC mandam nisso: `enableDnsSupport` liga o servidor, e `enableDnsHostnames` dá nomes às máquinas. Zona privada precisa das **duas**.

## Criar a zona

```bash
aws ec2 modify-vpc-attribute --vpc-id $VPC --enable-dns-support
aws ec2 modify-vpc-attribute --vpc-id $VPC --enable-dns-hostnames

ZONA=$(aws route53 create-hosted-zone --name quitanda.internal --caller-reference "$(date +%s)" \
  --vpc VPCRegion=sa-east-1,VPCId=$VPC --hosted-zone-config PrivateZone=true \
  --query HostedZone.Id --output text)

cat > banco.json <<'J'
{"Changes": [{"Action": "UPSERT", "ResourceRecordSet": {
  "Name": "banco.quitanda.internal", "Type": "CNAME", "TTL": 30,
  "ResourceRecords": [{"Value": "pedidos.abc123.sa-east-1.rds.amazonaws.com"}]}}]}
J
aws route53 change-resource-record-sets --hosted-zone-id $ZONA --change-batch file://banco.json > /dev/null

aws route53 list-hosted-zones-by-vpc --vpc-id $VPC --vpc-region sa-east-1 \
  --query 'HostedZoneSummaries[].Name' --output text
```

```text saída
quitanda.internal.
```

O programa usa `banco.quitanda.internal` em todo lugar. No dia em que o banco mudar, muda-se **uma linha**, e não quinze configurações. A saída é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

O final `.internal` foi reservado para uso interno e nunca será vendido. Evite inventar outros: `.app` e `.dev` um dia eram livres e hoje são terminações de verdade.

## Dois donos para o mesmo nome

Dá para ter `quitanda.com.br` pública **e** uma zona privada com o mesmo nome. De dentro, `app.quitanda.com.br` leva ao balanceador interno; de fora, ao público. Chama-se *split-horizon*.

A pegadinha: se a zona privada existe e o nome **não está nela**, a resposta é "não existe". O Resolver não tenta a pública. É preciso repetir nela os registros que os de dentro usam, como `www`. As novas zonas avançadas têm a opção de cair para a pública, desligada por padrão.

## Conversar com o DNS do escritório

O `10.20.0.2` só atende de **dentro** da VPC. Para o escritório perguntar, e para a VPC perguntar ao escritório, criam-se duas pontas:

| Ponta | Sentido | Uso |
| --- | --- | --- |
| **De entrada** (*inbound*) | Escritório pergunta à AWS | O caixa da loja acha `banco.quitanda.internal` |
| **De saída** (*outbound*), com regra | AWS pergunta ao escritório | Um servidor na VPC acha `impressora.loja.local` |

```bash
PONTO=$(aws route53resolver create-resolver-endpoint --name saida --direction OUTBOUND \
  --creator-request-id "$(date +%s)" --security-group-ids $SG \
  --ip-addresses SubnetId=$SUB_A SubnetId=$SUB_B --query ResolverEndpoint.Id --output text)

REGRA=$(aws route53resolver create-resolver-rule --name loja --rule-type FORWARD \
  --creator-request-id "r$(date +%s)" --domain-name loja.local \
  --target-ips Ip=192.168.0.10,Port=53 --resolver-endpoint-id $PONTO --query ResolverRule.Id --output text)

aws route53resolver associate-resolver-rule --resolver-rule-id $REGRA --vpc-id $VPC > /dev/null
aws route53resolver get-resolver-rule --resolver-rule-id $REGRA \
  --query 'ResolverRule.{Nome:DomainName,Tipo:RuleType,PerguntaA:TargetIps[0].Ip}'
```

```json
{
    "Nome": "loja.local.",
    "Tipo": "FORWARD",
    "PerguntaA": "192.168.0.10"
}
```

A [VPN](/conceitos/aws-site-to-site-vpn) ou o Direct Connect precisa já estar de pé: a pergunta viaja por ela. Libere a porta 53, em TCP **e** UDP.

## DNS Firewall: bloquear pelo nome

Programas invasores costumam procurar o dono por um nome. O Resolver pode recusar a resposta. Conferido com `terraform validate`:

```hcl dnsfirewall.tf
resource "aws_route53_resolver_firewall_domain_list" "permitidos" {
  name    = "quitanda-permitidos"
  domains = ["*.amazonaws.com", "*.quitanda.com.br", "api.pagamentos.com.br"]
}

resource "aws_route53_resolver_firewall_domain_list" "todos" {
  name    = "todos"
  domains = ["*"]
}

resource "aws_route53_resolver_firewall_rule_group" "saida" { name = "quitanda-saida" }

resource "aws_route53_resolver_firewall_rule" "permite" {
  name                    = "permite"
  priority                = 100
  action                  = "ALLOW"
  firewall_domain_list_id = aws_route53_resolver_firewall_domain_list.permitidos.id
  firewall_rule_group_id  = aws_route53_resolver_firewall_rule_group.saida.id
}

resource "aws_route53_resolver_firewall_rule" "resto" {
  name                    = "resto"
  priority                = 200
  action                  = "ALERT" # só registra. Depois de duas semanas, troque por BLOCK
  firewall_domain_list_id = aws_route53_resolver_firewall_domain_list.todos.id
  firewall_rule_group_id  = aws_route53_resolver_firewall_rule_group.saida.id
}

resource "aws_route53_resolver_firewall_rule_group_association" "vpc" {
  name                   = "quitanda"
  firewall_rule_group_id = aws_route53_resolver_firewall_rule_group.saida.id
  priority               = 101
  vpc_id                 = var.vpc
}
```

O resultado:

```text saída
Success! The configuration is valid.
```

## Quanto custa

Em São Paulo, em 1º de janeiro de 2027: zona, US$ 0,50 por mês. Resolver comum da VPC, zero. Cada ponta cobra US$ 0,125 por hora por endereço, com **dois no mínimo**: US$ 182,50 por mês. DNS Firewall, US$ 0,60 por milhão de perguntas.

```ramos
Preciso das pontas do Resolver?
Só uso nomes dentro da AWS -> Não. Zona privada e pronto
Escritório e VPC com VPN, e nomes dos dois lados -> Sim
Muitas VPCs -> Um par só, com as regras compartilhadas pelo RAM
Só dois ou três nomes do escritório -> Copie-os para uma zona privada e economize
```

> [!nao] O limite de perguntas
>
> Cada placa de rede manda até 1.024 pacotes por segundo ao Resolver. Um programa que pergunta o mesmo nome a cada chamada bate nisso, e vê falhas de nome aleatórias. Guarde a resposta no próprio servidor.

> [!atencao] Banco novo, endereço velho
>
> Com um nome seu na frente do RDS, a troca para a cópia demora o TTL **do seu** registro também. Use 30 segundos ou menos. E programas em Java guardam a resposta para sempre em algumas configurações: confira `networkaddress.cache.ttl`.
