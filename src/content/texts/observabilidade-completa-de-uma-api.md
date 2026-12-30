> [!definicao]
>
> Este **projeto** junta o que a trilha ensinou em algo que se pode subir hoje: a API da pizzaria com **métricas**, **logs**, **alerta** e **painel**, tudo em arquivos. No fim, provocamos uma falha e vemos o aviso chegar, sem tocar em nada.

> [!analogia] O simulado de incêndio
>
> O prédio tem extintor, alarme, luz de emergência e porta corta-fogo. Cada um foi testado na fábrica. O bombeiro só assina depois do **simulado**: toca o alarme, e se vê se as pessoas saem. O conjunto é outra coisa.

```animacao
simulado-do-observatorio
```

## O que vamos montar

```arvore
observatorio/
  compose.yaml        # as seis peças
  prometheus/
    prometheus.yml    # o que coletar
    regras.yml        # os alertas
  alertmanager/
    alertmanager.yml  # quem avisar
  alloy/
    config.alloy      # logs para o Loki
  grafana/
    provisioning/     # fontes e pastas
    dashboards/       # o painel em JSON
```

## 1. As peças

```yaml compose.yaml
services:
  api:
    build: ./api
    ports: ["127.0.0.1:8000:8000"]
    volumes: ["logs:/var/log/pizzaria"]

  prometheus:
    image: prom/prometheus:v3.17.0
    volumes:
      - ./prometheus:/etc/prometheus:ro
      - metricas:/prometheus

  alertmanager:
    image: prom/alertmanager:v0.35.1
    volumes: ["./alertmanager:/etc/alertmanager:ro"]

  loki:
    image: grafana/loki:3.7.11
    volumes: ["registros:/loki"]

  alloy:
    image: grafana/alloy:v1.23.0
    command: run /etc/alloy/config.alloy
    volumes:
      - ./alloy:/etc/alloy:ro
      - logs:/var/log/pizzaria:ro

  grafana:
    image: grafana/grafana:13.4.1
    ports: ["127.0.0.1:3000:3000"]
    volumes:
      - ./grafana/provisioning:/etc/grafana/provisioning:ro
      - ./grafana/dashboards:/var/lib/grafana/dashboards:ro

volumes:
  metricas:
  registros:
  logs:
```

Só a API e o Grafana têm `ports`, e só para a própria máquina. O resto conversa por dentro.

## 2. Coletar

```yaml prometheus/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files: [regras.yml]

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]

scrape_configs:
  - job_name: pizzaria
    static_configs: [{ targets: ["api:8000"] }]
  - job_name: observatorio
    static_configs:
      - targets: ["prometheus:9090", "alertmanager:9093", "loki:3100", "alloy:12345"]
```

O segundo job vigia os vigias.

## 3. Avisar

Dois alertas: **os clientes estão recebendo erro** e **não estou vendo**.

```yaml prometheus/regras.yml
groups:
  - name: pizzaria
    rules:
      - alert: PedidosFalhando
        expr: |
          sum(rate(http_requests_total{rota="/pedidos", status=~"5.."}[5m]))
            / sum(rate(http_requests_total{rota="/pedidos"}[5m])) > 0.05
        for: 5m
        labels: { severity: urgente }
        annotations:
          summary: "{{ $value | humanizePercentage }} dos pedidos estão falhando"

      - alert: AlvoForaDoAr
        expr: up == 0
        for: 5m
        labels: { severity: urgente }
        annotations:
          summary: "Sem resposta de {{ $labels.instance }}"
```

```yaml alertmanager/alertmanager.yml
route:
  receiver: chat
  group_by: [alertname]

receivers:
  - name: chat
    webhook_configs:
      - url_file: /etc/alertmanager/url-do-chat
        send_resolved: true
```

O endereço do chat é um segredo. Ele fica em um arquivo **fora** do Git.

## 4. Os logs

```hcl alloy/config.alloy
loki.source.file "api" {
  targets    = [{ __path__ = "/var/log/pizzaria/api.log", servico = "api" }]
  forward_to = [loki.write.casa.receiver]
}

loki.write "casa" {
  endpoint {
    url = "http://loki:3100/loki/api/v1/push"
  }
}
```

## 5. O painel

As fontes, por arquivo:

```yaml grafana/provisioning/datasources/fontes.yaml
apiVersion: 1
datasources:
  - { name: Prometheus, uid: prometheus, type: prometheus, url: "http://prometheus:9090", isDefault: true }
  - { name: Loki, uid: loki, type: loki, url: "http://loki:3100" }
```

O dashboard começa com **quatro** painéis: pedidos por segundo, porcentagem de erro, demora p95 e, embaixo, os logs de erro. O artigo [Dashboards como código](/conceitos/dashboards-como-codigo-no-grafana) mostra como gerar o JSON.

## O simulado

Subi as mesmas configurações no laboratório, com os tempos encurtados para segundos. Primeiro, todo mundo é visto?

```text saída
pizzaria      api:8000            up
observatorio  prometheus:9090     up
observatorio  loki:3100           up
observatorio  alloy:12345         up
observatorio  alertmanager:9093   up
```

O Grafana alcança as duas fontes?

```text saída
prometheus: Successfully queried the Prometheus API.
loki: Data source successfully connected.
```

Agora, com pedidos chegando, fiz 40% deles falharem e **esperei**. O que chegou no chat, primeiro na falha e depois no conserto:

```text saída
firing    PedidosFalhando: 22.87% dos pedidos estão falhando
resolved  PedidosFalhando: 7.273% dos pedidos estão falhando
```

No aviso de conserto, a porcentagem é a **última** antes de o alerta se resolver. Por isso não é zero.

E o Loki já tinha o motivo:

```text saída
{"hora": "02:37:21", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 83, "motivo": "banco não respondeu", "trace_id": "65a5d33d67bd56d5cf70a4160eaa5be7"}
{"hora": "02:37:21", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 63, "motivo": "banco não respondeu", "trace_id": "61d82e8255f13f988a31f6ac350bde61"}
{"hora": "02:37:20", "nivel": "erro", "rota": "/pedidos", "status": 502, "ms": 94, "motivo": "banco não respondeu", "trace_id": "093f6ac2946c49ce7e11ec4af029d6b1"}
```

Do sintoma à linha do log, sem abrir terminal em servidor nenhum. **Agora** o projeto está pronto.

## Lista de entrega

- [ ] `docker compose up -d` em uma máquina limpa sobe tudo
- [ ] Nenhuma senha no repositório
- [ ] A senha do `admin` do Grafana trocada
- [ ] Os dois alertas com [runbook](/conceitos/documentar-com-runbooks)
- [ ] Um [batimento](/conceitos/observar-o-prometheus) para fora da máquina
- [ ] Retenção escolhida, e não herdada
- [ ] O simulado feito **com o chat de verdade**

## Os próximos passos

Um de cada vez, quando a falta aparecer: [Node Exporter](/conceitos/node-exporter) para a máquina, [traces](/conceitos/grafana-tempo) quando houver mais de um serviço, um [SLO](/conceitos/sli-slo-e-sla-na-pratica) quando a discussão for “está bom o bastante?”. O projeto integrador, no próximo módulo, parte daqui.

> [!nao] Vinte painéis no primeiro dia
>
> Quatro que alguém olha ganham de vinte que ninguém entende. Acrescente um quando um incidente mostrar que ele fez falta.

> [!atencao] Repita o simulado
>
> Ponha na agenda, a cada três meses. Endereços de chat mudam, senhas vencem, e o silêncio não avisa que quebrou.
