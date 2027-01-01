> [!definicao]
>
> Um **alerta** é uma pergunta que o Prometheus repete sem parar e que, quando a resposta é ruim por tempo suficiente, chama alguém. O difícil é escolher **poucas** perguntas.

> [!analogia] O menino e o lobo
>
> Na terceira vez que gritou "lobo!" sem haver lobo, ninguém subiu o morro. O alarme que toca toda noite por nada é **desligado na cabeça** das pessoas muito antes de ser desligado no sistema. E o lobo, um dia, vem.

```animacao
menino-e-o-lobo-istio
```

## Acordar ou anotar?

```ramos
O usuário está sentindo agora?
Sim, e alguém pode agir -> acorda
Vai sentir em alguns dias -> tarefa para amanhã cedo
Ninguém sente, é curiosidade -> painel, e não alerta
```

## Os seis

```yaml alertas.yaml
groups:
  - name: servicos
    rules:
      - alert: MuitosErros                       # acorda
        expr: |
          sum by (destination_service_name) (rate(istio_requests_total{reporter="destination", response_code=~"5.."}[5m]))
            / sum by (destination_service_name) (rate(istio_requests_total{reporter="destination"}[5m])) > 0.05
        for: 5m
        labels: { gravidade: acorda }
        annotations: { resumo: "{{ $labels.destination_service_name }}: {{ $value | humanizePercentage }} com erro" }

      - alert: ProxyRecusando                    # o pedido nem chegou ao programa
        expr: |
          sum by (destination_service_name, response_flags) (
            rate(istio_requests_total{reporter="source", response_flags=~"UH|UF|NR|UO"}[5m])) > 0.1
        for: 10m
        labels: { gravidade: amanha }
        annotations: { resumo: "{{ $labels.destination_service_name }}: proxy recusando com {{ $labels.response_flags }}" }

      - alert: ChamadaSemIdentidade              # só depois de ligar o modo estrito
        expr: |
          sum by (destination_service_name) (
            rate(istio_requests_total{reporter="destination", connection_security_policy="none"}[15m])) > 0
        for: 15m
        labels: { gravidade: amanha }
        annotations: { resumo: "{{ $labels.destination_service_name }} recebeu chamada sem mTLS" }

  - name: mesh
    rules:
      - alert: IstiodFora
        expr: absent(up{app="istiod"} == 1)
        for: 5m
        labels: { gravidade: acorda }
        annotations: { resumo: "nenhum istiod respondendo: regras e certificados parados" }

      - alert: ConfiguracaoRecusada
        expr: sum(increase(pilot_total_xds_rejects[10m])) > 0
        for: 1m
        labels: { gravidade: amanha }
        annotations: { resumo: "algum proxy recusou a configuração nova e ficou na antiga" }

      - alert: RaizVencendo
        expr: min(citadel_server_root_cert_expiry_seconds) < 60 * 24 * 3600
        labels: { gravidade: amanha }
        annotations: { resumo: "a raiz do mesh vence em {{ $value | humanizeDuration }}" }
```

O `for` é o que separa o tropeço do problema: a condição tem de durar.

O nome do rótulo em `IstiodFora` depende da sua coleta. Confira com `up` no Prometheus antes de confiar.

## Um teste antes do lobo

O `promtool` recebe números inventados e diz se o alerta tocaria. Assim você prova os dois lados: ele toca quando deve, e **fica quieto** quando não deve.

```yaml teste.yaml
rule_files: [alertas.yaml]
evaluation_interval: 1m
tests:
  - name: 10% de erro por dez minutos toca
    interval: 1m
    input_series:
      - series: 'istio_requests_total{reporter="destination", destination_service_name="pedidos", response_code="500"}'
        values: '0+10x15'
      - series: 'istio_requests_total{reporter="destination", destination_service_name="pedidos", response_code="200"}'
        values: '0+90x15'
    alert_rule_test:
      - eval_time: 12m
        alertname: MuitosErros
        exp_alerts:
          - exp_labels: { destination_service_name: pedidos, gravidade: acorda }
            exp_annotations: { resumo: "pedidos: 10% com erro" }

  - name: um tropeço de dois minutos não toca
    interval: 1m
    input_series:
      - series: 'istio_requests_total{reporter="destination", destination_service_name="pedidos", response_code="500"}'
        values: '0 0 0 0 0 5 10 10 10 10 10 10 10 10 10 10'
      - series: 'istio_requests_total{reporter="destination", destination_service_name="pedidos", response_code="200"}'
        values: '0+90x15'
    alert_rule_test:
      - { eval_time: 8m,  alertname: MuitosErros, exp_alerts: [] }
      - { eval_time: 14m, alertname: MuitosErros, exp_alerts: [] }
```

```bash
promtool test rules teste.yaml
```

```text saída
  SUCCESS

Checking alertas.yaml
  SUCCESS: 6 rules found
```

O segundo caso é o do menino e o lobo. Sem ele, ninguém percebe quando um ajuste deixa o alerta nervoso.

## O que mandar junto

Quem acorda às três da manhã precisa de três coisas na mensagem: **o que** está ruim, **quanto** e **por onde começar**. Um link para o painel do serviço e outro para uma página com os primeiros passos.

**A vida de um alerta**

```fluxo
Nasce de um incidente: "teríamos percebido antes com..."
Ganha teste e uma página de primeiros passos
Tocou e ninguém agiu? Sobe o limite, ou sai
De três em três meses, revise a lista inteira
```

> [!nao] Um alerta por serviço e por código
>
> Com sessenta serviços e quatro códigos são 240 alarmes, e em um incidente tocam quarenta de uma vez. Uma regra com `sum by (destination_service_name)` cobre todos, e o Alertmanager agrupa.

> [!atencao] Poucos, testados e com dono
>
> Três para os serviços, três para o mesh. Só acorda o que o usuário sente. Teste com `promtool` os dois lados: tocar e ficar quieto.
