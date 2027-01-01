> [!definicao]
>
> **Monitorar** é perguntar ao servidor, de tempos em tempos, se ele está bem, **antes** que alguém venha reclamar. O SonarQube tem chamadas prontas para isso.

> [!analogia] O painel do caminhoneiro
>
> O motorista não abre o capô a cada quilômetro. Ele olha **quatro ponteiros**: combustível, temperatura, óleo e pressão. Quarenta ponteiros seriam ignorados. E o do combustível não serve para dizer que **acabou**. Serve para dizer que **vai** acabar.

```animacao
quatro-ponteiros-sonar
```

## Os quatro ponteiros

| Ponteiro | Pergunta | Avise quando |
| --- | --- | --- |
| De pé | `api/system/status` | Não for `UP` por 5 minutos |
| Fila | `api/ce/activity_status` | Houver mais de 20 esperando, ou falhas |
| Memória | Uso do contêiner | Passar de 90% por 10 minutos |
| Disco | Espaço livre | Ficar abaixo de 20% |

O disco tem um limite **duro**: abaixo de 10% livres, a busca interna para de gravar.

## Pergunte

```bash
curl -s "$SONAR/api/system/status" | jq -r .status
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/system/health" | jq -c '{health, causes}'
curl -s -u "$SONAR_TOKEN:" "$SONAR/api/ce/activity_status" | jq -c
```

```text saída
UP
{"health":"GREEN","causes":[]}
{"pending":0,"failing":0,"inProgress":0}
```

O `status` é público: serve para o verificador do Docker ou do balanceador. O `health` pede permissão de administrador e explica o motivo quando não está verde.

## Para o Prometheus

O SonarQube entrega números no formato do Prometheus, em um endereço protegido. Escolha uma senha para quem for ler:

```yaml compose.yaml
services:
  sonarqube:
    environment:
      SONAR_WEB_SYSTEMPASSCODE: ${SENHA_DO_MONITOR}
```

```bash
curl -s -H "X-Sonar-Passcode: $SENHA_DO_MONITOR" "$SONAR/api/monitoring/metrics" |
  grep -vE '^#' | head -8
```

```text os primeiros números
sonarqube_web_uptime_minutes 0.0
sonarqube_health_web_status 1.0
sonarqube_license_number_of_lines_remaining_total 0.0
sonarqube_db_latency_seconds 0.0
sonarqube_elasticsearch_read_only_indices_total 0.0
sonarqube_health_integration_azuredevops_status 0.0
sonarqube_number_of_connected_sonarlint_clients 0.0
sonarqube_license_days_before_expiration_total 0.0
```

```yaml prometheus.yml
scrape_configs:
  - job_name: sonarqube
    metrics_path: /api/monitoring/metrics
    static_configs: [{ targets: ['sonarqube:9000'] }]
    http_headers:
      X-Sonar-Passcode: { files: [/etc/prometheus/senha-sonar] }
```

## Um verificador no Compose

```yaml compose.yaml
services:
  sonarqube:
    healthcheck:
      test: ["CMD-SHELL", "curl -sf localhost:9000/api/system/status | grep -q '\"status\":\"UP\"'"]
      interval: 30s
      retries: 5
      start_period: 3m
```

`start_period` importa: a primeira subida demora, e sem ele o Docker diz "doente" para um servidor que só está acordando.

```ramos
O alarme tocou
Fila grande às 9h, normal às 10h -> Muitas análises juntas: espalhe os horários
Fila que nunca diminui -> Uma tarefa travou, ou falta memória no processador
Memória sobe até o contêiner morrer -> Limite menor do que a soma dos três processos
Disco enchendo -> Logs, banco ou índice: descubra qual antes de apagar
```

> [!nao] Alarme que toca todo dia não toca
>
> Se o aviso de fila dispara às nove da manhã de toda segunda, e ninguém faz nada, mude o limite. Um alarme só é bom se alguém levanta da cadeira quando ele toca.

> [!atencao] Quatro ponteiros
>
> De pé, fila, memória e disco. Olhe antes de acabar o combustível.
