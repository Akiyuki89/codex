Os comandos mostram o **agora**. Para saber o que aconteceu às 3h da manhã, as métricas precisam estar guardadas em algum lugar.

```fluxo
Node Exporter: lê /proc e /sys
Prometheus: coleta a cada 15 segundos e guarda
Grafana: mostra os gráficos
Alertmanager: avisa a equipe
```

O **Node Exporter** é um programa pequeno que expõe os números do servidor em `http://servidor:9100/metrics`. Para contêineres, o equivalente é o **cAdvisor**.

> [!atencao] Não deixe a porta 9100 aberta
>
> As métricas revelam versões, discos e nomes. Libere só para o Prometheus.

## As consultas mais úteis

```promql Consultas
# CPU em uso, em %
100 * (1 - avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])))

# memória disponível, em %
100 * node_memory_MemAvailable_bytes / node_memory_MemTotal_bytes

# espaço livre na raiz, em %
100 * node_filesystem_avail_bytes{mountpoint="/"}
    / node_filesystem_size_bytes{mountpoint="/"}
```

## Alertas que valem a pena

Um bom alerta tem uma **ação** esperando por ele.

```yaml
groups:
  - name: servidor
    rules:
      - alert: DiscoVaiEncher
        expr: |
          predict_linear(
            node_filesystem_avail_bytes{mountpoint="/"}[6h], 24 * 3600
          ) < 0
        for: 30m
        labels: { severity: warning }
        annotations:
          summary: "O disco de {{ $labels.instance }} enche em menos de 24h"

      - alert: ServidorSemResposta
        expr: up{job="node"} == 0
        for: 5m
        labels: { severity: critical }
```

O primeiro avisa pela **tendência**. É melhor que "disco acima de 80%", que toca à toa em um disco de 4 TB e tarde demais em um de 20 GB.

> [!nao] Alerta de CPU a 80%
>
> CPU alta com a aplicação respondendo bem é dinheiro bem gasto. Acorde alguém quando o **usuário** sentir: erro ou lentidão. O resto vai para o painel.

## O que acompanhar

- **Recursos:** saturação de CPU, memória, disco e rede.
- **Limites:** espaço, inodes, arquivos abertos e validade dos certificados.
- **Aplicação:** taxa de erros e latência, de preferência no p95 e no p99.
- **Tarefas:** último backup que deu certo e serviços em `failed`.
