> [!definicao]
>
> **Gateway endpoint** é um atalho da sua VPC para o S3 ou para o DynamoDB. Uma linha entra na tabela de rotas, e o que ia para esses serviços deixa de passar pelo [NAT](/conceitos/nat-gateway-na-aws).

> [!analogia] A passagem para o depósito
>
> O depósito fica colado no mercado, parede com parede. Mesmo assim, cada caixa saía pela rua, e o rapaz dos recados cobrava por quilo. Alguém perguntou por que não abriam uma passagem interna. Abriram. É de graça, e ela só dá no depósito.

```animacao
passagem-do-deposito-aws
```

## Por que o S3 passava pela rua

Os endereços do S3 são públicos. Para a [tabela de rotas](/conceitos/tabelas-de-rotas-na-aws) de uma sub-rede privada, `s3.sa-east-1.amazonaws.com` é "qualquer outro lugar": vai para o NAT, que cobra US$ 0,093 por GB em São Paulo. Foto de produto, backup, imagem de contêiner, tudo pagando pedágio para visitar o vizinho.

```text Conta do mês
2 TB de fotos e backups pelo NAT  2.000 GB  US$    186,00
---------------------------------------------------------
Total do mês                                US$    186,00
```

Com o endpoint, essa linha vira **zero**.

## Criar

```bash
for servico in s3 dynamodb; do
  aws ec2 create-vpc-endpoint --vpc-id $VPC --vpc-endpoint-type Gateway \
    --service-name com.amazonaws.sa-east-1.$servico --route-table-ids $RT > /dev/null
done

aws ec2 describe-route-tables --route-table-ids $RT \
  --query 'RouteTables[0].Routes[].[DestinationCidrBlock||DestinationPrefixListId,GatewayId]' --output text
```

```text saída
10.20.0.0/16	local
pl-16c7ceaf9a90123f5	vpce-601863a18e6c2a03a
pl-2c5a86602ed9ec612	vpce-fd28bf9272597e88e
```

As duas linhas novas não têm faixa de endereços, e sim um `pl-…`: uma **lista de prefixos**, que a AWS mantém com todos os endereços do serviço na região. Como ela é mais específica que `0.0.0.0/0`, vence a saída pelo NAT.

Os identificadores são do [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack). Nenhum programa muda: o endereço chamado é o mesmo, só o caminho é outro.

Em Terraform, prenda a **todas** as tabelas de uma vez:

```hcl endpoints.tf
resource "aws_vpc_endpoint" "gratis" {
  for_each          = toset(["s3", "dynamodb"])
  vpc_id            = aws_vpc.quitanda.id
  service_name      = "com.amazonaws.sa-east-1.${each.key}"
  vpc_endpoint_type = "Gateway"
  route_table_ids   = concat(aws_route_table.app[*].id, [aws_route_table.dados.id])
}
```

O resultado:

```text saída
Apply complete! Resources: 7 added, 0 changed, 0 destroyed.
```

## O caminho também vira regra de segurança

Dois cadeados novos ficam possíveis.

**No endpoint**, uma política diz o que pode passar. Esta só deixa falar com buckets da própria conta, e impede que um programa invadido copie dados para o bucket de um estranho:

```json politica-endpoint.json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow", "Principal": "*", "Action": "s3:*", "Resource": "*",
    "Condition": { "StringEquals": { "s3:ResourceAccount": "123456789012" } }
  }]
}
```

Cuidado: serviços da AWS também usam o S3 por baixo. Repositórios do sistema operacional e camadas de imagem do ECR moram em buckets **da AWS**. Libere-os na política, ou o `dnf update` e o `docker pull` param.

**No bucket**, a condição `aws:sourceVpce` recusa quem não vem por este endpoint. Ela vale para todos, inclusive para você no console.

## Quando não funciona

| Situação | Por quê |
| --- | --- |
| Bucket em outra região | O endpoint é da região. O tráfego volta a ir pelo NAT |
| Vindo do escritório, por VPN ou Direct Connect | Ele não aceita quem é de fora da VPC |
| Vindo de outra VPC, por peering ou Transit Gateway | Idem. Crie um em cada VPC |
| Security group com saída fechada | Libere a saída 443 para o `pl-…` do S3 |
| Regra com `aws:SourceIp` | O endereço deixa de ser público. Use `aws:VpcSourceIp` |
| VPC com a resolução de DNS desligada | Ligue `enableDnsSupport` |

Para os três primeiros, existe o [interface endpoint](/conceitos/interface-endpoints-na-aws) do S3, que é pago.

```ramos
Preciso chegar a um serviço da AWS sem internet
É o S3 ou o DynamoDB, da mesma região -> Gateway endpoint, sempre
É o S3, vindo do escritório -> Interface endpoint do S3
É outro serviço, como SQS ou Secrets Manager -> Interface endpoint
```

## Limites

Vinte por região no início, e a AWS aumenta. Dois por VPC resolvem quase tudo.

> [!nao] Faça num horário calmo
>
> Ao ligar o endpoint, as conexões abertas com o S3 **caem**, porque o endereço de origem muda. Programas com nova tentativa nem percebem. Um envio de 50 GB na metade percebe.

> [!atencao] Está criado, mas a conta não caiu
>
> Falta prender a tabela de rotas certa. Cada zona costuma ter a sua, e um endpoint ligado só à primeira atende um terço dos servidores. Confira todas com o `describe-route-tables`.
