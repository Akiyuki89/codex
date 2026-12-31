> [!definicao]
>
> Um **alerta** é uma pergunta que o sistema faz sozinho, de minuto em minuto, e que **chama uma pessoa** quando a resposta é ruim.

> [!analogia] Detector de fumaça
>
> Se ele apita cada vez que alguém faz torrada, um dia tiram a pilha. Bom é o que fica **calado meses**. Quando toca, todos levantam, e há um papel ao lado dizendo **para onde ir**.

```animacao
detector-de-fumaca-mongodb
```

## As regras

```yaml alertas.yml
groups:
  - name: mongodb
    rules:
      - alert: MongoFora
        expr: mongodb_up == 0
        for: 1m
        labels: { nivel: urgente }
        annotations: { resumo: "Um membro não responde", fazer: "Ver systemctl status mongod e o fim do log" }

      - alert: MongoSemPrimario
        expr: absent(mongodb_members_state == 1)
        for: 1m
        labels: { nivel: urgente }
        annotations: { resumo: "Ninguém aceita gravações", fazer: "Conferir se a maioria dos membros está no ar" }

      - alert: MongoReplicaAtrasada
        expr: (max(mongodb_members_optimeDate) - min(mongodb_members_optimeDate{member_state="SECONDARY"})) / 1000 > 30
        for: 5m
        labels: { nivel: aviso }
        annotations: { resumo: "Uma cópia está ficando para trás", fazer: "Procurar carga pesada ou disco lento nela" }

      - alert: MongoFila
        expr: sum by (instance) (mongodb_ss_globalLock_currentQueue{count_type="total"}) > 10
        for: 3m
        labels: { nivel: aviso }
        annotations: { resumo: "Operações esperando a vez", fazer: "currentOp: achar a mais demorada" }

      - alert: MongoDiscoAcabando
        expr: predict_linear(node_filesystem_avail_bytes{mountpoint="/var/lib/mongodb"}[6h], 4 * 86400) < 0
        for: 30m
        labels: { nivel: aviso }
        annotations: { resumo: "O disco enche em menos de 4 dias", fazer: "Arquivar dados antigos ou aumentar o disco" }
```

A do disco usa o **node_exporter** e olha a tendência: avisa com dias de folga, e não com 95% na madrugada.

## Testar antes de confiar

Dá para inventar uma situação e ver se o alerta tocaria:

```yaml teste.yml
rule_files: [alertas.yml]
evaluation_interval: 1m
tests:
  - interval: 1m
    input_series:
      - { series: 'mongodb_up{instance="mongo2"}', values: "1 1 0 0 0 0" }
      - { series: 'mongodb_ss_globalLock_currentQueue{instance="mongo1", count_type="total"}', values: "0 50 0 0 0 0" }
    alert_rule_test:
      - eval_time: 4m
        alertname: MongoFora
        exp_alerts:
          - exp_labels: { nivel: urgente, instance: mongo2 }
            exp_annotations: { resumo: "Um membro não responde", fazer: "Ver systemctl status mongod e o fim do log" }
      - eval_time: 4m
        alertname: MongoFila
        exp_alerts: []
```

```bash
promtool check rules alertas.yml
promtool test rules teste.yml
```

```text saída
Checking alertas.yml
  SUCCESS: 5 rules found

  SUCCESS
```

O membro que caiu disparou. O pico de um minuto na fila, não: o `for: 3m` existe para isso.

## Urgente ou aviso?

| Nível | O que faz | Exemplos |
| --- | --- | --- |
| Urgente | Liga para alguém, de madrugada | Sem primário, banco fora |
| Aviso | Mensagem no canal, para o dia seguinte | Atraso, disco em 4 dias |
| Nenhum | Só o gráfico | Cache em 85%, conexões subindo devagar |

```ramos
Crio este alerta?
Alguém precisa agir agora -> Urgente
Alguém precisa agir esta semana -> Aviso
"É bom saber" -> Não. Ponha no painel
Ninguém sabe o que fazer com ele -> Não, até saber
```

> [!nao] O silêncio pode ser defeito
>
> Se o exportador morre, os números somem, e **nenhuma** regra de valor alto dispara. Por isso existe o `absent()`, e um alerta para o próprio Prometheus, vindo de fora.

> [!atencao] O alerta que mais falta
>
> "O backup de hoje não rodou." Faça o script gravar a hora do sucesso e avise se ela passar de 26 horas. Quase todo mundo descobre isso no pior dia.
