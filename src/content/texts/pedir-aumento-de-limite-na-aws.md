> [!definicao]
>
> Quando uma [cota ajustável](/conceitos/o-que-sao-as-cotas-na-aws) aperta, você **pede aumento**. O pedido é gratuito e vale para uma conta e uma região.

> [!analogia] O ofício para o galpão
>
> A Jandira não grita com o dono do galpão no dia 23 de dezembro. Ela manda um **ofício em novembro**: "hoje uso 160 das 200 caixas; no Natal passado vendi o dobro; preciso de 450 a partir do dia 10". Com isso na mão, ele responde no mesmo dia.

```animacao
oficio-para-o-galpao-aws
```

## O pedido

```bash
aws service-quotas request-service-quota-increase \
  --service-code lambda --quota-code L-B99A9384 --desired-value 3000
```

```bash
aws service-quotas list-requested-service-quota-change-history \
  --service-code lambda --query 'RequestedQuotas[].[QuotaName,DesiredValue,Status]' --output text
```

Estes exemplos são para a sua conta. O estado vai de `PENDING` para `APPROVED`, ou `CASE_OPENED` quando uma pessoa vai analisar.

```ramos
A cota está no Service Quotas?
Está, e é ajustável -> Pedir por ali
Está, e diz que não é ajustável -> Mudar o desenho do sistema
Não está -> Abrir um caso em Support, tipo "Service limit increase"
```

Abrir caso de limite é permitido em **todos** os planos, até no gratuito de suporte.

## O que escrever

Quando o aumento é grande, alguém lê. Um bom texto cabe em cinco linhas:

```text Modelo de pedido
Serviço e região: Lambda, sa-east-1
Hoje: pico de 820 execuções simultâneas (cota de 1.000)
Precisamos de: 3.000, a partir de 20 de novembro
Motivo: venda de cestas de Natal; em 2026 o pico foi 2,4 vezes o normal
Proteção: cada função tem concorrência reservada, e há alarme de custo
```

Números convencem. "Precisamos de mais porque vamos crescer" volta com perguntas, e cada volta custa um dia.

## Quanto demora

| Pedido | Costuma levar |
|---|---|
| Dobro de uma cota pequena | minutos, aprovação automática |
| Várias vezes o valor | de um a alguns dias úteis |
| Placas de vídeo (famílias G e P) em conta nova | dias, e pode ser negado no começo |
| E-mail fora da área de testes | até um dia; veja [sair do sandbox](/conceitos/sair-do-sandbox-no-ses) |

São faixas de experiência comum, e não uma promessa da AWS. Peça com **duas semanas** de folga.

## Muitas contas

Quem usa [Organizations](/conceitos/aws-organizations) pode criar um **modelo de cotas**: toda conta nova já nasce com os pedidos feitos. Sem isso, a cada conta nova alguém redescobre o teto de 5 VPCs.

> [!atencao] Pedir o infinito
>
> Pedir 100 mil quando se usa 300 atrasa a resposta e tira uma proteção: com teto alto, um erro de programação fica **caro** antes de ser notado. Peça o pico esperado mais metade.
