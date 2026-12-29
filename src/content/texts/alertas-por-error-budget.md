> [!definicao]
>
> O **error budget** é o orçamento de falhas. Se a meta é **99,5%** de pedidos certos em 30 dias, **0,5%** podem falhar. O **burn rate** diz **com que velocidade** você gasta esse orçamento. Alertar por ele é avisar quando, naquele ritmo, o mês não vai fechar.

> [!analogia] A mesada do mês
>
> A mesada é de R$ 300 para 30 dias, ou R$ 10 por dia. Gastar R$ 20 em **um** dia não é grave. Gastar **R$ 144 por dia** é: em dois dias acabou. O que preocupa não é cada compra, e sim o **ritmo**.

```animacao
mesada-do-mes
```

## O problema do limite fixo

“Avise com mais de 5% de erros por 5 minutos.” De onde veio o 5? E mais:

- **4,9% o dia inteiro** não dispara nada, e queima o orçamento do mês em três dias.
- **6% por seis minutos**, de madrugada, com vinte clientes, acorda alguém.

## A conta

```text
burn rate = parte de erros agora / parte de erros permitida
```

A promessa da Nina para pedidos é 99,5%, então o permitido é 0,005. A loja 1, às 20h30:

```promql
  sum(rate(http_requests_total{instance="loja-1", rota="/pedidos", status=~"5.."}[5m]))
/ sum(rate(http_requests_total{instance="loja-1", rota="/pedidos"}[5m]))
/ 0.005
```

```text resposta
{} => 18.462
```

Está gastando umas **18 vezes** mais rápido do que podia. O que cada ritmo quer dizer:

| Burn rate | O orçamento de 30 dias dura |
| --- | --- |
| 1 | 30 dias |
| 3 | 10 dias |
| 6 | 5 dias |
| 14,4 | 2 dias |
| 200 (tudo falhando, com meta de 99,5%) | 3,6 horas |

## De onde vem o 14,4

A pergunta é: que parte do orçamento eu aceito perder **antes** de alguém ser avisado? A escolha mais usada é **2% em uma hora**.

Um mês tem 720 horas. Gastar em ritmo normal por uma hora consome 1/720. Para consumir 2% em uma hora:

```text
0,02 × 720 = 14,4
```

| Aviso | Gastou | Em | Burn rate |
| --- | --- | --- | --- |
| Acorda alguém | 2% | 1 hora | 14,4 |
| Acorda alguém | 5% | 6 horas | 6 |
| Abre uma tarefa | 10% | 3 dias | 1 |

Os números são um ponto de partida que o Google publicou no livro de SRE. Ajuste para a sua casa.

## Por que duas janelas

Com **só a janela de 1 hora**, o alerta demora a apagar: o problema acabou às 21h, e até as 22h a média ainda está ruim.

A solução é exigir que uma janela **curta**, de 1/12 da longa, também esteja ruim. A longa diz “é sério”. A curta diz “ainda está acontecendo”.

## As regras

```yaml regras.yml
groups:
  - name: slo-pedidos
    rules:
      - record: instance:pedidos_erros:ratio_rate5m
        expr: |
          sum by (instance) (rate(http_requests_total{rota="/pedidos",status=~"5.."}[5m]))
          / sum by (instance) (rate(http_requests_total{rota="/pedidos"}[5m]))

      - record: instance:pedidos_erros:ratio_rate1h
        expr: |
          sum by (instance) (rate(http_requests_total{rota="/pedidos",status=~"5.."}[1h]))
          / sum by (instance) (rate(http_requests_total{rota="/pedidos"}[1h]))

      - alert: OrcamentoQueimandoRapido
        expr: |
          instance:pedidos_erros:ratio_rate1h > (14.4 * 0.005)
          and
          instance:pedidos_erros:ratio_rate5m > (14.4 * 0.005)
        labels:
          severity: critical
        annotations:
          summary: "Nesse ritmo, o orçamento do mês de {{ $labels.instance }} acaba em menos de 2 dias"
```

As outras faixas repetem o desenho: 6 horas com 30 minutos, 3 dias com 6 horas. Não há `for`: as próprias janelas já fazem esse papel.

## O alerta na sexta-feira

Os erros começaram às 20h05. A parte de erros vista por cada janela, na loja 1:

```text saída
hora    5 min    1 hora   dispara?
20:00    0.8%     0.3%   não
20:06    0.0%     0.3%   não
20:10    6.7%     0.9%   não
20:20    7.3%     2.6%   não
20:30    9.2%     4.6%   não
```

O limite é 7,2%, que é 14,4 vezes 0,5%. A janela de 5 minutos reage em instantes. A de 1 hora sobe devagar, e o alerta de **ritmo rápido** ainda não disparou, embora o cliente já sofra há 25 minutos.

Esse é o preço do método: com falhas de 10%, ele demora. Com **tudo** falhando, dispararia em poucos minutos:

```text
tempo até disparar = 14,4 × 0,005 / parte de erros × 60 minutos

100% de falhas: 14,4 × 0,005 / 1,00 × 60 =  4,3 minutos
 12% de falhas: 14,4 × 0,005 / 0,12 × 60 = 36,0 minutos
```

Quanto mais grave, mais depressa. É o comportamento que se quer.

Se 36 minutos é muito para o seu negócio, a **meta** está frouxa. Aperte a meta, e o limite se ajusta junto.

## Pouco movimento

Com dez pedidos por hora, **um** erro já é 10%. O burn rate enlouquece de madrugada. Exija um mínimo de pedidos na regra, ou junte serviços pequenos em uma meta só.

## Quem escreve isso tudo?

À mão, são umas doze regras por meta. Ferramentas como **Sloth** e **Pyrra** geram o arquivo a partir de cinco linhas: a métrica, a meta e o período.

> [!nao] Começar por aqui
>
> Sem uma meta combinada com o negócio, o burn rate é só um limite com nome bonito. Combine a meta primeiro.

> [!atencao] O orçamento sobrou?
>
> Então dá para arriscar mais: publicar com mais frequência, testar em produção. O orçamento serve também para **autorizar**, e não só para frear.
