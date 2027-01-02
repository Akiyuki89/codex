> [!definicao]
>
> Um **registro** é uma linha da zona: um nome, um tipo e uma resposta. O **alias** é um tipo de linha que só existe no Route 53: em vez de um endereço, ele aponta para um recurso da AWS e acompanha as mudanças dele.

> [!analogia] "Fale com o gerente"
>
> Na lista de ramais, a maioria das linhas tem um número. Uma tem um recado: "gerente: ligue para quem estiver de plantão". Quem consulta recebe o número **do dia**, já pronto. Se a escala muda, ninguém corrige a lista. Um CNAME seria diferente: responderia "procure por Marta", e a pessoa teria de consultar de novo.

```animacao
fale-com-o-gerente-aws
```

## Os tipos que um site usa

Estes são os da quitanda:

| Tipo | Responde | Exemplo |
| --- | --- | --- |
| `A` | Endereço IPv4 | `198.51.100.20` |
| `AAAA` | Endereço IPv6 | `2001:db8::20` |
| `CNAME` | "Procure por este outro nome" | `loja.parceiro.com` |
| `MX` | Quem recebe o e-mail | `10 mail.exemplo.com` |
| `TXT` | Texto livre: provas de posse, SPF, DKIM | `"v=spf1 include:amazonses.com -all"` |
| `CAA` | Quem pode emitir certificado para você | `0 issue "amazon.com"` |
| `HTTPS` | Diz ao navegador que há HTTP/3 e outros detalhes | `1 . alpn="h3,h2"` |

## O beco sem saída do domínio raiz

O balanceador da AWS não tem endereço fixo. Ele tem um **nome** comprido, e os endereços por trás mudam conforme ele cresce. Então usa-se CNAME. Só que a regra do DNS, escrita em 1987, diz: onde há um CNAME, não pode haver mais nada. E no raiz, `quitanda.com.br`, **sempre** há o `NS` e o `SOA`.

Quem tenta recebe `InvalidChangeBatch`, com a explicação de que um CNAME `is not permitted at apex in zone`.

**Com alias, no raiz**

```fluxo
"Qual o A de quitanda.com.br?"
O Route 53 vê o alias e olha o balanceador agora
"É 198.51.100.7 e 198.51.100.9" | resposta direta, sem segunda pergunta
```

## Os registros da quitanda

```json registros.json
{
  "Changes": [
    { "Action": "UPSERT", "ResourceRecordSet": {
      "Name": "quitanda.com.br", "Type": "A",
      "AliasTarget": { "HostedZoneId": "Z2FDTNDATAQYW2", "DNSName": "d111111abcdef8.cloudfront.net", "EvaluateTargetHealth": false } } },
    { "Action": "UPSERT", "ResourceRecordSet": {
      "Name": "www.quitanda.com.br", "Type": "CNAME", "TTL": 3600,
      "ResourceRecords": [{ "Value": "quitanda.com.br" }] } },
    { "Action": "UPSERT", "ResourceRecordSet": {
      "Name": "quitanda.com.br", "Type": "MX", "TTL": 3600,
      "ResourceRecords": [{ "Value": "10 inbound-smtp.us-east-1.amazonaws.com" }] } },
    { "Action": "UPSERT", "ResourceRecordSet": {
      "Name": "quitanda.com.br", "Type": "CAA", "TTL": 3600,
      "ResourceRecords": [{ "Value": "0 issue \"amazon.com\"" }] } }
  ]
}
```

```bash
aws route53 change-resource-record-sets --hosted-zone-id $ZONA \
  --change-batch file://registros.json > /dev/null

aws route53 list-resource-record-sets --hosted-zone-id $ZONA --output text \
  --query 'ResourceRecordSets[?Type!=`"SOA"` && Type!=`"NS"`].[Name,Type,AliasTarget.DNSName||ResourceRecords[0].Value]'
```

```text saída
quitanda.com.br.	A	d111111abcdef8.cloudfront.net
quitanda.com.br.	CAA	0 issue "amazon.com"
quitanda.com.br.	MX	10 inbound-smtp.us-east-1.amazonaws.com
www.quitanda.com.br.	CNAME	quitanda.com.br
```

O `Z2FDTNDATAQYW2` é o mesmo para toda distribuição da [CloudFront](/conceitos/amazon-cloudfront) no mundo: é a zona da própria AWS. Para um balanceador, ele muda por região e vem na resposta do `describe-load-balancers`, em `CanonicalHostedZoneId`. As saídas são de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack).

O pacote de mudanças é **tudo ou nada**. Se uma das quatro tem erro, nenhuma entra.

## Alias ou CNAME?

| | Alias | CNAME |
| --- | --- | --- |
| No domínio raiz | Sim | Não |
| Aponta para | Recurso da AWS ou registro da mesma zona | Qualquer nome |
| Preço da consulta | Zero, para recursos da AWS | Consulta normal |
| TTL | O do destino. Você não escolhe | O seu |
| Segue a saúde do destino | Sim, com `EvaluateTargetHealth` | Só com health check |
| Passos para quem pergunta | Um | Dois |

```ramos
Para onde o nome aponta?
CloudFront, ALB, NLB, API Gateway, site no S3 -> Alias do tipo A, e outro AAAA se houver IPv6
Um serviço de fora, como uma loja pronta -> CNAME, num subdomínio
Um serviço de fora, no raiz -> Redirecione o raiz para www com CloudFront ou S3
Um Elastic IP ou servidor fora da AWS -> A, com o endereço
Uma instância EC2 sozinha -> Não há alias para isso. A, com Elastic IP
```

Um site no S3 só funciona com alias se o bucket tiver **o mesmo nome** do domínio.

## Detalhes que derrubam

- **Ponto no final.** O Route 53 completa sozinho. Outros painéis, não: `mail.exemplo.com` sem ponto vira `mail.exemplo.com.quitanda.com.br`.
- **Curinga.** `*.quitanda.com.br` responde por qualquer nome **que não exista**. Crie `teste.quitanda.com.br` com um TXT e o curinga deixa de valer para `teste`, inclusive no tipo A.
- **TXT comprido.** Cada pedaço vai até 255 caracteres. Chaves DKIM grandes se partem em dois pedaços entre aspas, na mesma linha.
- **CAA esquecido.** Se existe um CAA sem `amazon.com` ou equivalente, o [ACM](/conceitos/aws-certificate-manager) não emite o certificado, com o erro `CAA_ERROR`.

> [!nao] Limites
>
> Uma zona aceita 10.000 registros, e cada pacote de mudanças, até 1.000. Ninguém chega perto disso num site, mas quem cria um subdomínio por cliente chega.

> [!atencao] Registro que aponta para o nada
>
> Apagou o balanceador e deixou o CNAME? Se o nome do destino puder ser criado por outra pessoa, como um bucket ou uma distribuição, ela passa a responder **no seu domínio**. Apague primeiro o registro, depois o recurso.
