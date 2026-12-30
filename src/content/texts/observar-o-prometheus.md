> [!definicao]
>
> **Observar o próprio Prometheus**, ou *meta-monitoramento*, é garantir que o sistema que vigia os outros está **vivo e enxergando**. Se ele para, nenhum alerta toca, e a tela quieta parece uma noite tranquila.

> [!analogia] A ronda do vigia com relógio
>
> Nas fábricas antigas, o vigia passava uma chave em relógios espalhados pelo prédio, **de hora em hora**. Se às 3h um relógio não registrasse a chave, alguém ia ver o que houve **com o vigia**. A regra era simples: preocupe-se com o que **deixou** de acontecer.

```animacao
chave-do-vigia
```

## O alerta que toca sempre

Uma regra que está sempre verdadeira:

```yaml regras.yml
groups:
  - name: vigia
    rules:
      - alert: EstouVivo
        expr: vector(1)
        labels:
          severity: nenhuma
        annotations:
          summary: "Se este aviso parar de chegar, o caminho dos alertas quebrou"
```

Ela percorre o caminho inteiro: Prometheus, Alertmanager, rede. No fim, vai para um serviço **de fora**, que espera um sinal a cada poucos minutos. Se o sinal falta, é **ele** que liga para você. Chamam isso de *dead man's switch*.

```yaml
route:
  routes:
    - matchers: [alertname="EstouVivo"]
      receiver: batimento
      group_wait: 0s
      group_interval: 1m
      repeat_interval: 1m

receivers:
  - name: batimento
    webhook_configs:
      - url_file: /etc/alertmanager/url-do-batimento
```

Serve qualquer serviço de “aviso de tarefa agendada”. O importante é não rodar **na mesma infraestrutura**.

## Uma regra quebrada, em silêncio

Este erro é comum. Alguém escreveu um alerta que divide o forno ocupado pelo total de vagas:

```promql
pizzaria_forno_ocupado / on (job) pizzaria_forno_vagas > 0.9
```

O `promtool` conferiu, e a regra foi para o ar:

```text saída
Checking r.yml
  SUCCESS: 1 rules found
```

A sintaxe está certa. No primeiro dia com **duas** lojas, a conta não sabe mais quem dividir por quem. O alerta não toca, e a tela principal não reclama. O que diz a página de regras:

```text saída
estado: inactive
saúde:  err
erro:   found duplicate series for the match group …;many-to-many matching not allowed: 
matching labels must be unique on one side
```

**Inativo**, que é também o estado de um alerta saudável. A pista está na métrica:

```text saída
{rule_group="regras.yml;pedidos"} => 14
```

Um alerta sobre `prometheus_rule_evaluation_failures_total` pega **qualquer** regra quebrada.

## Os sete que importam

| Pergunta | Consulta |
| --- | --- |
| A configuração nova entrou? | `prometheus_config_last_reload_successful == 0` |
| Alguma regra falha? | `rate(prometheus_rule_evaluation_failures_total[5m]) > 0` |
| As regras cabem no intervalo? | `prometheus_rule_group_last_duration_seconds > prometheus_rule_group_interval_seconds` |
| Os avisos saem? | `rate(prometheus_notifications_dropped_total[5m]) > 0` |
| Vejo o Alertmanager? | `prometheus_notifications_alertmanagers_discovered < 1` |
| Perco amostras? | `rate(prometheus_target_scrapes_exceeded_sample_limit_total[5m]) > 0` |
| O disco vai acabar? | o alerta de disco da **máquina** dele |

O primeiro pega o arquivo com erro. Quando a recarga falha, o Prometheus **continua com a configuração antiga**, e o alvo que você acrescentou nunca entra:

```text saída
prometheus_config_last_reload_successful{instance="localhost:9090", job="prometheus"} => 0
```

## Quem coleta quem

O Prometheus coleta a si mesmo, e isso basta para tudo que é **lentidão** ou **erro**. Só não serve para a queda: morto, ele não avalia regra nenhuma.

- **Dois servidores** iguais, cada um coletando o outro.
- Ou o **batimento** para fora, que cobre também a queda dos dois.

Faça o segundo antes. Custa dez minutos.

## E os outros

O mesmo raciocínio vale para as outras peças, todas com `/metrics`:

- **Alertmanager**: `alertmanager_notifications_failed_total`. O Slack trocou o endereço, e os avisos caem no chão.
- **Grafana**: `up` e o `/api/health`.
- **Loki** e **Alloy**: linhas descartadas.

## Teste de verdade

Uma vez por trimestre, **desligue** o Prometheus por dez minutos, em horário combinado. O telefone tocou? Se não, você acaba de descobrir de graça o que descobriria na pior noite do ano.

> [!nao] O batimento no canal de avisos
>
> Mandar o `EstouVivo` para o chat da equipe só cria ruído. Ele vai para uma máquina, que reclama da **falta**.

> [!atencao] Dashboard pronto
>
> Há bons dashboards do próprio Prometheus nos *mixins* oficiais. Importe um, e procure nele os sete números acima.
