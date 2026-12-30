> [!definicao]
>
> O **Grafana Alerting** é o sistema de alertas do próprio Grafana. De tempos em tempos ele faz uma consulta, compara com uma condição e, se ela se mantém, manda um aviso ao **contact point** (o destino): e-mail, Slack, webhook e outros.

> [!analogia] O vigia que ronda
>
> O vigia passa **a cada hora**, olha o portão e anota. Portão aberto uma vez, ele espera a próxima ronda. Aberto de novo, **liga para o dono**. E se a rua estiver tão escura que ele **não enxerga** o portão? Essa resposta também precisa estar combinada.

```animacao
ronda-do-vigia
```

## Prometheus ou Grafana?

| | Regra no Prometheus | Regra no Grafana |
| --- | --- | --- |
| Fontes | só o Prometheus | qualquer uma: logs, SQL, nuvem |
| Quem avisa | Alertmanager | o próprio Grafana |
| Se o Grafana cair | os avisos continuam | os avisos **param** |
| Como se escreve | arquivo | tela, arquivo ou Terraform |

Se quase tudo está no Prometheus, deixe os alertas importantes lá: menos peças precisam estar de pé. Use os do Grafana quando a condição está em **outra** fonte, ou quando a equipe já vive nele.

O pior arranjo é metade em cada um. Às 3h da manhã, ninguém sabe em qual silenciar.

## As partes de uma regra

Em **Alerting**, **Alert rules**, **New alert rule**:

1. **Consulta**: um número por série.
2. **Condição**: `IS ABOVE 0.05`.
3. **Pasta e labels**: onde fica, e o que decide o destino.
4. **Evaluation group and interval**: de quanto em quanto tempo olhar.
5. **Pending period**: quanto a condição precisa durar. É o `for` do Prometheus.
6. **Contact point**: quem recebe.

## Uma regra em arquivo

A mesma coisa escrita, para ir ao Git. Este arquivo fica em `provisioning/alerting/`:

```yaml provisioning/alerting/pizzaria.yaml
apiVersion: 1

contactPoints:
  - name: plantao
    receivers:
      - uid: plantao
        type: webhook
        settings:
          url: http://localhost:5001/plantao

policies:
  - receiver: plantao
    group_by: [alertname]
    group_wait: 10s

groups:
  - name: pedidos
    folder: Pizzaria
    interval: 10s
    rules:
      - uid: pedidos-falhando
        title: PedidosFalhando
        condition: C
        for: 20s
        labels:
          severity: critical
        annotations:
          summary: "{{ $values.A.Value | humanizePercentage }} dos pedidos estão falhando"
        data:
          - refId: A
            relativeTimeRange: { from: 600, to: 0 }
            datasourceUid: prom
            model:
              instant: true
              expr: |
                sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[1m]))
                /
                sum(rate(http_requests_total{rota="/pedidos"}[1m]))
          - refId: C
            datasourceUid: __expr__
            model:
              type: threshold
              expression: A
              conditions:
                - evaluator: { type: gt, params: [0.05] }
```

`A` é a consulta. `C` é a comparação, feita pelo próprio Grafana na fonte especial `__expr__`. Os tempos estão curtos só para o teste. Em produção, use 1 minuto de intervalo e 5 de espera.

## Funcionando

A pizzaria recebe pedidos, e em certo momento passa a recusar parte deles. O estado da regra, do começo ao fim:

```text saída
nenhum erro ainda:               NoData
os pedidos falham:               Pending
continuam falhando:              Alerting
falhas acabam:                   Normal
```

O aviso que chegou no destino:

```json resposta
{
  "status": "firing",
  "receiver": "plantao",
  "title": "[FIRING:1] PedidosFalhando (Pizzaria critical)",
  "alerts": [
    {
      "labels": {
        "alertname": "PedidosFalhando",
        "grafana_folder": "Pizzaria",
        "severity": "critical"
      },
      "annotations": {
        "summary": "22.52% dos pedidos estão falhando"
      },
      "values": {
        "A": 0.2252343227438265,
        "C": 1
      }
    }
  ]
}
```

## A surpresa: No Data

Olhe de novo a primeira linha. **Antes** da primeira falha, o estado não era *Normal*. Era **NoData**.

Depois da primeira falha, quando os erros param, a taxa é zero, e o estado é *Normal*. Mas, se nunca houve um erro 500, a série de erros **não existe**. Dividir “nada” por alguma coisa dá “nada”, e o Grafana entende: “não recebi resposta”. Por padrão, isso gera **outro** alerta, o `DatasourceNoData`. Um sistema perfeito acorda alguém.

Há duas saídas, em **Configure no data and error handling**:

| Opção para No Data | Quando |
| --- | --- |
| **Normal** | vazio quer dizer “nenhum erro” |
| **Alerting** | o silêncio é o problema: a medida **deveria** estar lá |
| **Keep Last State** | falhas curtas da fonte |
| **No Data** | o padrão: avisa com outro nome |

Ou conserte na consulta, dizendo que ausência é zero:

```promql
(sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m])) or vector(0))
/
sum(rate(http_requests_total{rota="/pedidos"}[5m]))
```

Prefira a consulta: ela resolve só a falta de **erros**. Se a pizzaria inteira sumir, o divisor some também, e o No Data volta a ser um aviso justo.

## Destinos e caminhos

- **Contact points**: a lista de destinos. O botão **Test** manda um aviso falso. Use-o.
- **Notification policies**: a árvore que casa labels com destinos. É a mesma ideia das [rotas do Alertmanager](/conceitos/rotas-e-receivers).
- **Silences** e **Mute timings**: calar por um tempo, ou em horários fixos.

Em **Alertmanagers**, nas configurações, dá para mandar os alertas do Grafana para o **seu** Alertmanager. Assim tudo sai por um lugar só.

> [!nao] Alerta criado na tela e esquecido
>
> Ele não está no Git, ninguém revisou, e some se o banco do Grafana se perder. Para o que importa, exporte: na lista de regras, **Export** gera o YAML.

> [!atencao] Uma regra, várias lojas
>
> Com `sum by (instance)`, a mesma regra cuida de cada loja em separado e avisa **qual** está falhando. É um alerta por série, sem copiar nada.
