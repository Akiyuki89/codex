> [!definicao]
>
> **AWS Certificate Manager** emite, guarda e renova os [certificados](/conceitos/https-e-tls) que fazem o cadeado do HTTPS. Você pede, prova que o domínio é seu, e escolhe onde usar. A chave privada fica com a AWS.

> [!analogia] O selo de inspeção
>
> A balança da quitanda tem um selo do fiscal, com validade. Sem selo, ou vencido, o freguês desconfia e vai embora. Antes, alguém precisava lembrar da data, levar os papéis e colar o novo. Agora há uma autorização permanente na porta: o fiscal passa, vê que o papel continua lá e **troca o selo sozinho**.

```animacao
selo-da-balanca-aws
```

## Pedir e provar

```bash
CERT=$(aws acm request-certificate --domain-name quitanda.com.br \
  --subject-alternative-names '*.quitanda.com.br' --validation-method DNS \
  --key-algorithm EC_prime256v1 --query CertificateArn --output text)

aws acm describe-certificate --certificate-arn $CERT \
  --query 'Certificate.{Estado:Status,Registro:DomainValidationOptions[0].ResourceRecord}'
```

```json
{
    "Estado": "PENDING_VALIDATION",
    "Registro": {
        "Name": "_d930b28be6c5927595552b219965053e.quitanda.com.br.",
        "Type": "CNAME",
        "Value": "_c9edd76ee4a0e2a74388032f3861cc50.ykybfrwcxw.acm-validations.aws."
    }
}
```

`PENDING_VALIDATION` quer dizer "estou esperando a prova". Crie esse CNAME na zona do domínio. Em minutos ele vira `ISSUED`. A saída é de um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack); nomes e valores mudam a cada pedido.

**Como a prova funciona**

```fluxo
Você pede o certificado de quitanda.com.br
O ACM responde com um CNAME único | _a1b2….quitanda.com.br
Você cria o registro | só quem manda no domínio consegue
O ACM consulta o DNS e vê o registro | emite
Perto do vencimento, consulta de novo | ainda está lá? Renova sozinho
```

O registro é a autorização permanente da analogia. **Apagou, parou de renovar.** E o certificado vence meses depois, quando ninguém lembra.

Em Terraform, dá para criar e esperar num lance só:

```hcl certificado.tf
resource "aws_acm_certificate_validation" "site" {
  certificate_arn         = aws_acm_certificate.site.arn
  validation_record_fqdns = [for r in aws_route53_record.prova : r.fqdn]
}
```

A validação por **e-mail** também existe. Evite: alguém precisa clicar a cada renovação.

## O curinga cobre menos do que parece

```py curinga.py
def cobre(certificado, nome):
    if certificado.startswith("*."):
        return nome.count(".") == certificado.count(".") and nome.endswith(certificado[1:])
    return nome == certificado
for nome in ("quitanda.com.br", "www.quitanda.com.br", "api.quitanda.com.br", "v1.api.quitanda.com.br"):
    print(f"{nome:<24} *.quitanda.com.br: {'sim' if cobre('*.quitanda.com.br', nome) else 'não'}")
```

```bash
python3 curinga.py
```

```text saída
quitanda.com.br          *.quitanda.com.br: não
www.quitanda.com.br      *.quitanda.com.br: sim
api.quitanda.com.br      *.quitanda.com.br: sim
v1.api.quitanda.com.br   *.quitanda.com.br: não
```

Por isso o pedido lá em cima traz **os dois**: o raiz e o curinga.

## Onde o certificado precisa estar

| Serviço | Região do certificado |
| --- | --- |
| [CloudFront](/conceitos/amazon-cloudfront) | Sempre **us-east-1**, more onde morar o seu sistema |
| ALB, NLB | A mesma do balanceador |
| API Gateway regional | A mesma da API |

É a causa número um de "meu certificado não aparece na lista". Peça um em cada lugar; não custa.

## Validade curta

Os certificados públicos do mundo estão encolhendo. Em março de 2026 o máximo caiu para 200 dias, e os do ACM valem **198**. Em 2027 cai para 100, e em 2029 para 47. Quem troca à mão vai sofrer. Quem deixou o CNAME no lugar não percebe.

## Fora da AWS

Antes, o certificado público do ACM não saía de lá. Desde 2025 ele pode ser **exportado**, se você marcar essa opção no pedido, para usar num servidor seu. A exportação deixou de ter preço por certificado: as primeiras 10.000 chamadas do mês são grátis e, depois, custam US$ 0,50 a cada 10.000 (janeiro de 2027). O ACM também passou a falar **ACME**, o protocolo que o Certbot usa.

Exportou? A renovação continua automática no ACM, mas instalar o arquivo novo no servidor é por sua conta.

```ramos
Que certificado usar?
Site atrás de ALB, NLB, CloudFront ou API Gateway -> ACM público, sem exportar
Servidor próprio, com o Nginx na ponta -> Let's Encrypt, ou ACM com exportação
Entre serviços internos, com nomes que não são públicos -> ACM Private CA, que é pago
Só para o seu computador -> mkcert
```

A autoridade privada (*Private CA*) cobra por mês enquanto existir, usada ou não. Confira a página de preços antes de criar uma para testar.

## Quando não sai do lugar

| Sintoma | Causa |
| --- | --- |
| Horas em `PENDING_VALIDATION` | O CNAME foi criado na zona errada, ou o painel repetiu o domínio no nome |
| `CAA_ERROR` | O domínio tem registro CAA que não autoriza a Amazon |
| `VALIDATION_TIMED_OUT` | Passaram 72 horas sem prova. Peça de novo |
| Não dá para apagar | Ainda está em uso num balanceador ou distribuição |
| Renovação pendente | O CNAME sumiu, ou o certificado não está em uso em lugar nenhum |

O roteiro completo está em [certificado e DNS que não validam](/conceitos/certificado-e-dns-que-nao-validam-na-aws).

> [!nao] RSA ou curva elíptica
>
> `EC_prime256v1` gera chaves menores e conexões mais leves. Só escolha RSA se precisar atender aparelhos muito antigos. No ALB dá para pôr os dois, e ele entrega o melhor que cada cliente aceita.

> [!atencao] Avisos que ninguém lê
>
> O ACM manda eventos ao EventBridge 45 dias antes de um vencimento que não vai se renovar. Ligue esse evento a um canal que alguém olha. Certificado vencido tira o site do ar por completo, e sempre na pior hora.
