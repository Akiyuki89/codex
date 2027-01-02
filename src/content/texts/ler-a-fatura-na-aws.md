> [!definicao]
>
> A **fatura da AWS** é uma lista longa de multiplicações: tanto de uma coisa, vezes o preço dela. O que confunde é o nome da coisa. Aprender a ler o **tipo de uso** resolve quase tudo.

> [!analogia] A conta do restaurante
>
> A Jandira levou doze pessoas para jantar, e a conta deu um susto. Ela não discute o total. Pega a caneta e vai **linha por linha**: 12 pratos, certo; 9 sucos, certo; 4 porções de camarão. "Quem pediu camarão?". O total nunca responde. A linha responde na hora.

```animacao
conta-do-restaurante-aws
```

## Onde fica

No console: **Billing and Cost Management → Bills**. Escolha o mês e abra os serviços. Lá dentro, as linhas aparecem por região e por tipo de uso.

Durante o mês, o valor é parcial e atrasa até um dia. Depois da virada, ele ainda se ajusta por alguns dias até a fatura fechar. Não compare o dia 2 com nada.

## Uma fatura de exemplo

Esta é a conta de dezembro da quitanda. Os clientes são inventados; os preços são os de São Paulo.

```text as doze maiores linhas de dezembro
servico           tipo_de_uso                         quantidade  dolares
----------------  ----------------------------------  ----------  -------
AmazonEC2         SAE1-NatGateway-Bytes                 2.503,80   232,85
AmazonRDS         SAE1-Multi-AZUsage:db.t4g.medium        744,00   204,60
AmazonCloudWatch  SAE1-DataProcessing-Bytes               219,30   197,37
AmazonEC2         SAE1-BoxUsage:m7i.large                 672,00   107,96
AmazonRDS         SAE1-InstanceUsage:db.t4g.medium        744,00   101,93
AmazonEC2         SAE1-BoxUsage:m7g.large                 744,00    96,79
AmazonEC2         SAE1-NatGateway-Hours                   744,00    69,19
AmazonECS         SAE1-Fargate-ARM-vCPU-Hours:perCPU    1.116,00    62,16
AmazonS3          SAE1-TimedStorage-ByteHrs             1.320,00    53,46
AmazonEC2         SAE1-EBS:VolumeUsage.gp3                300,00    45,60
AWSDataTransfer   SAE1-DataTransfer-Out-Bytes             303,65    45,55
AmazonRDS         SAE1-RDS:Multi-AZ-GP3-Storage           100,00    43,80
```

## Decifrar o nome

Pegue `SAE1-NatGateway-Bytes`:

**Três pedaços**

```fluxo
SAE1 | a região: São Paulo. USE1 é a Virgínia, e algumas linhas de lá vêm sem prefixo
NatGateway | a peça
Bytes | a medida: aqui, GB que passaram
```

Com esse jeito de ler, as outras se abrem:

| Tipo de uso | Em português | Como diminuir |
|---|---|---|
| `BoxUsage:m7g.large` | horas de máquina EC2 sob demanda | menos horas, tamanho menor, [compromisso](/conceitos/savings-plans-e-instancias-reservadas-na-aws) |
| `SpotUsage:m7g.large` | horas de [Spot](/conceitos/instancias-spot-na-aws) | já é a barata |
| `EBS:VolumeUsage.gp3` | GB de disco **criado**, cheio ou vazio | apagar os soltos |
| `Multi-AZUsage:db.t4g.medium` | horas do banco com reserva em outra zona | em teste, usar uma zona só |
| `DataProcessing-Bytes` (CloudWatch) | GB de log escritos | escrever menos log |
| `DataTransfer-Out-Bytes` | GB enviados para a internet | [CloudFront](/conceitos/amazon-cloudfront), compressão |
| `DataTransfer-Regional-Bytes` | GB entre zonas, cobrados nas duas pontas | conversar dentro da zona |
| `LCUUsage` | movimento no balanceador | raramente compensa mexer |

Três linhas surpreendem quem começa: **Multi-AZ cobra dobrado** porque são dois bancos, disco se paga pelo tamanho pedido, e NAT cobra pela hora **e** pelo GB.

## Conferir uma linha

Não confie, multiplique:

```text um mês do banco: 31 dias de 24 horas
744 horas x US$ 0,275 = US$ 204,60
```

Bateu com a tabela. Quando a quantidade for estranha, você achou a pergunta certa. "744 horas" quer dizer que ficou ligado o mês todo. Era para ficar?

## Linhas que não são uso

| Tipo de linha | O que é |
|---|---|
| `Usage` | consumo normal |
| `Credit` | crédito: promoção, ajuste, conta nova. Vem **negativo** |
| `Refund` | devolução |
| `Tax` | imposto. A tabela de preços da AWS não inclui impostos |
| `SavingsPlanCoveredUsage` | uso coberto por um plano |
| `SavingsPlanRecurringFee` | a mensalidade do plano |

Crédito merece atenção: uma conta de US$ 300 com US$ 300 de crédito mostra **zero**. No mês em que ele acaba, a conta "sobe do nada". Olhe sempre o valor **sem** créditos.

## Três formas de somar

Suponha um plano de US$ 1.200 por um ano, pago de uma vez em janeiro:

| Visão | Janeiro mostra | Fevereiro mostra | Use para |
|---|---|---|---|
| **Sem mistura** (*unblended*) | 1.200 | 0 | conferir o pagamento |
| **Amortizado** (*amortized*) | cerca de 100 | cerca de 100 | saber quanto o sistema custa |
| **Líquido** (*net*) | as mesmas, com os descontos negociados | | empresa com contrato próprio |

Para decidir, use o amortizado. Sem ele, janeiro parece desastre e fevereiro parece milagre.

## Cinco minutos por mês

1. Total deste mês contra o anterior, **sem créditos**.
2. As cinco maiores linhas. Alguma é nova?
3. Alguma região onde você não trabalha? Pode ser [chave vazada](/conceitos/a-chave-vazou-o-que-fazer-na-primeira-hora-na-aws).
4. Uma quantidade para conferir na mão.
5. Uma pergunta para o time, com dono.

> [!atencao] Preço de centavo
>
> O preço unitário é quase sempre ridículo: US$ 0,0000002 por chamada. O susto vem da **quantidade**, e ela não aparece na página de preços. Ao ler qualquer preço, pergunte "vezes quanto, por mês?" antes de achar barato.
