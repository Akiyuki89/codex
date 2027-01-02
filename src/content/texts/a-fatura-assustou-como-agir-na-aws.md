> [!definicao]
>
> A conta costuma dar US$ 40, e a deste mês já está em **US$ 900**. Esta página é o roteiro para achar a causa, parar o gasto e conversar com a AWS.

> [!analogia] A conta de água
>
> Chegou uma conta de água dez vezes maior. A Jandira não começa tomando banho mais curto. Ela fecha os registros **um por um** e olha o relógio: quando ele para, achou o vazamento. Consertar o cano vem depois de fechar o registro.

```animacao
conta-de-agua-aws
```

## Achar em três perguntas

Abra o [Cost Explorer](/conceitos/achar-o-que-mais-gasta-na-aws) e vá estreitando:

**Três agrupamentos**

```fluxo
Por serviço | qual deles subiu
Por tipo de uso | o que, dentro dele
Por dia | quando começou
```

A data costuma entregar o motivo: foi no dia daquela publicação.

Na linha de comando, a mesma pergunta:

```bash
aws ce get-cost-and-usage --granularity DAILY --metrics UnblendedCost \
  --time-period Start=2026-12-25,End=2027-01-02 \
  --group-by Type=DIMENSION,Key=USAGE_TYPE \
  --filter '{"Dimensions":{"Key":"SERVICE","Values":["AmazonCloudWatch"]}}'
```

Cada consulta a essa API custa US$ 0,01; no console, olhar não custa nada.

## Os suspeitos de sempre

| O que aparece no tipo de uso | O que é | Como estancar |
|---|---|---|
| `NatGateway-Bytes` | tráfego passando pelo NAT | [endpoint](/conceitos/gateway-endpoints-na-aws) gratuito para S3 e DynamoDB |
| `DataProcessing-Bytes` (CloudWatch) | log demais | baixar o nível de log |
| `DataTransfer-Out-Bytes` | saída para a internet | pôr o [CloudFront](/conceitos/amazon-cloudfront) na frente |
| `DataTransfer-Regional-Bytes` | conversa entre AZs | manter quem conversa muito na mesma AZ |
| `BoxUsage:…` em região estranha | máquina que não é sua | [chave vazada](/conceitos/a-chave-vazou-o-que-fazer-na-primeira-hora-na-aws) |
| `Lambda-GB-Second` | função em laço | concorrência reservada em zero |

## Um caso com números

Alguém ligou o log no nível mais detalhado e esqueceu. Uma API modesta passou a escrever 30 GB por dia:

```text Logs: antes e depois
Antes, 1 GB por dia
CloudWatch Logs, receber  30 GB  US$     27,00

Depois, 30 GB por dia
CloudWatch Logs, receber  900 GB  US$    810,00
```

Nenhum cliente a mais, nenhuma máquina a mais: US$ 810 em texto que ninguém leu.

## O laço infinito

O susto mais rápido é uma função que **chama a si mesma**: ela grava no S3, e a gravação dispara a própria função. A AWS detecta e corta alguns desses laços, mas não todos. Para parar na hora:

```bash
aws lambda put-function-concurrency --function-name miniatura \
  --reserved-concurrent-executions 0
```

Zero quer dizer "não rode". Nada é apagado, e você ganha tempo para consertar.

## Pedir o ajuste

Se foi engano ou invasão, abra um caso em **Account and billing → Billing**, no plano gratuito mesmo. Conte:

1. o que aconteceu e quando começou;
2. o que você já desligou;
3. o que fez para não repetir (orçamento, limite, alerta).

A AWS analisa caso a caso e às vezes dá crédito. Não é direito garantido. O terceiro item pesa bastante: ninguém quer devolver o mesmo dinheiro duas vezes.

> [!atencao] Cortar no lugar errado
>
> No susto, a pessoa diminui o banco de produção, que custa US$ 50, e deixa o vazamento de US$ 810. Ache o **maior** item primeiro. Só depois leia [cortes que costumam funcionar](/conceitos/vinte-cortes-de-custo-que-costumam-funcionar-na-aws).
