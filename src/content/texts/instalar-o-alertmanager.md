> [!definicao]
>
> O **Alertmanager** é o programa que **recebe** os alertas do Prometheus e decide **o que fazer**: juntar os parecidos, calar os que já são conhecidos e mandar para o Slack, o e-mail ou o telefone certo.

> [!analogia] A recepcionista do prédio
>
> Vinte moradores ligam para reclamar da falta de luz. A recepcionista não repassa vinte ligações ao síndico. Ela diz **uma vez**: “faltou luz nos blocos A e B”. Se a obra foi avisada, nem liga. Se é de madrugada, chama o plantonista, e não o síndico.

```animacao
recepcionista-do-predio
```

## Por que não é parte do Prometheus

Porque uma casa pode ter **vários** Prometheus, um por região, e todos avisam no mesmo lugar. Se cada um mandasse as próprias mensagens, ninguém conseguiria juntar as repetidas.

## O arquivo mínimo

```yaml alertmanager.yml
route:
  receiver: equipe

receivers:
  - name: equipe
    webhook_configs:
      - url: http://localhost:5001/equipe
```

- **`route`**: para onde vão os alertas. Aqui, tudo para um lugar só.
- **`receivers`**: os destinos. Um **webhook** é um endereço que recebe a mensagem por HTTP. É o mais simples para testar.

```bash
amtool check-config alertmanager.yml
```

```text saída
Checking 'alertmanager.yml'  SUCCESS
Found:
 - global config
 - route
 - 0 inhibit rules
 - 1 receivers
 - 0 templates
```

O **`amtool`** é o canivete do Alertmanager. Vem no mesmo pacote.

## Ligar

Com Docker Compose, ao lado do Prometheus:

```yaml compose.yaml
services:
  alertmanager:
    image: prom/alertmanager:v0.35.1
    ports: ["127.0.0.1:9093:9093"]
    volumes:
      - ./alertmanager:/etc/alertmanager:ro
      - alertmanager:/alertmanager
    restart: unless-stopped

volumes:
  alertmanager:
```

O volume guarda os **silêncios** e a lista do que já foi avisado. Sem ele, um reinício repete tudo.

Fora de contêineres, é um executável só:

```bash
./alertmanager --config.file=alertmanager.yml
```

## Apresentar um ao outro

No `prometheus.yml`:

```yaml
alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]
```

Recarregue o Prometheus e confira:

```promql
prometheus_notifications_alertmanagers_discovered
```

```text resposta
prometheus_notifications_alertmanagers_discovered{instance="localhost:9090", job="prometheus"} => 1
```

**1**: ele conhece um Alertmanager. Se for 0, o endereço está errado. Vale um alerta para isso.

## O alerta de mentira

Não espere um problema de verdade para descobrir que a campainha não toca:

```bash
amtool --alertmanager.url=http://localhost:9093 \
  alert add TesteDaCampainha severity=warning \
  --annotation=summary="Se você leu isto, funciona"
```

O que está ativo:

```bash
amtool --alertmanager.url=http://localhost:9093 alert query
```

```text saída
Alertname         Starts At                Summary                     State
TesteDaCampainha  2026-12-29 23:43:12 UTC  Se você leu isto, funciona  active
```

Uns 30 segundos depois, o destino recebeu:

```json saída
{
  "status": "firing",
  "receiver": "equipe",
  "alerts": [
    {
      "labels": {
        "alertname": "TesteDaCampainha",
        "severity": "warning"
      },
      "annotations": {
        "summary": "Se você leu isto, funciona"
      }
    }
  ]
}
```

Por que meio minuto? É a espera padrão, `group_wait`, para dar tempo de outros alertas parecidos chegarem juntos.

## A tela

Em `http://localhost:9093` há uma página simples: os alertas ativos, os silêncios e, em **Status**, a configuração em uso. É o lugar onde se cria um silêncio em dois cliques.

Ela **não tem senha**. Quem abre pode calar qualquer alerta. Mantenha em `127.0.0.1` ou atrás de um login.

## Quando não chega nada

1. A regra está **firing** na página *Alerts* do Prometheus?
2. O alerta aparece na tela do **Alertmanager**?
3. O registro do Alertmanager mostra erro de envio?

```promql
rate(alertmanager_notifications_failed_total[5m]) > 0
```

Cada passo elimina metade das causas.

> [!nao] Um balanceador na frente de dois Alertmanagers
>
> Em alta disponibilidade, o Prometheus deve mandar para **todos** eles, listados um a um. Eles conversam entre si e evitam a mensagem dobrada. Com um balanceador no meio, cada um só vê parte dos alertas.

> [!atencao] Reiniciar não é preciso
>
> Mudou o arquivo? `curl -X POST localhost:9093/-/reload`. Se ele tiver erro, a configuração antiga continua valendo.
