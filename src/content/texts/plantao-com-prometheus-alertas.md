> [!definicao]
>
> A **taxa de queima** diz quantas vezes mais rápido que o combinado o orçamento está sendo gasto. Queima 1 termina o mês no zero exato. Queima 14,4 gasta **2% do mês em uma hora**.

> [!analogia] O fogão e o alarme de fumaça
>
> O alarme na cozinha dispara com torrada, e você tira a pilha dele. No bom, dois sensores precisam concordar: um diz “**há fumaça há um tempo**”, e o outro diz “**ainda há fumaça agora**”. Torrada queimada passa por um só. Incêndio passa pelos dois.

```animacao
dois-sensores-prometheus
```

## As regras

```yaml prometheus/regras/2-alertas.yml
groups:
  - name: recarga-alertas
    rules:
      # Rápido: 2% do orçamento do mês em uma hora. Médio: 5% em seis horas.
      - alert: RecargaFalhandoMuito
        expr: >
          (recarga:erros:proporcao_1h > 14.4 * 0.001 and recarga:erros:proporcao_5m > 14.4 * 0.001)
          or (recarga:erros:proporcao_6h > 6 * 0.001 and recarga:erros:proporcao_30m > 6 * 0.001)
        labels: { gravidade: acordar, promessa: erros }
        annotations: &contexto
          resumo: "{{ $value | humanizePercentage }} das recargas falham por culpa nossa"
          pista: >-
            {{ with query "topk(1, sum by (motivo) (rate(recargas_total{resultado='erro'}[5m])))" }}Motivo que
            mais aparece: {{ . | first | label "motivo" }}.{{ end }}
          movimento: >-
            {{ with query "sum(rate(recargas_total[5m]))" }}{{ . | first | value | printf "%.1f" }} pedidos por
            segundo agora.{{ end }}
          painel: http://localhost:3030/d/recarga?from=now-3h
          roteiro: https://exemplo.interno/roteiros/recarga#falhando

      # Devagar e sempre: resolve-se no horário comercial.
      - alert: RecargaPerdendoOrcamento
        expr: recarga:erros:proporcao_3d > 0.001 and recarga:erros:proporcao_6h > 0.001
        labels: { gravidade: tarefa, promessa: erros }
        annotations: *contexto

      - alert: RecargaLenta
        expr: recarga:lentas:proporcao_1h > 14.4 * 0.01 and recarga:lentas:proporcao_5m > 14.4 * 0.01
        labels: { gravidade: acordar, promessa: lentidao }
        annotations:
          <<: *contexto
          resumo: "{{ $value | humanizePercentage }} das recargas demoram mais de 0,3 s"

  - name: vigia-do-vigia
    rules:
      - alert: RecargaSumiu
        expr: absent(up{job="recarga"} == 1)
        for: 2m
        labels: { gravidade: acordar }
        annotations: { resumo: Nenhuma cópia da recarga responde à coleta }
      # Toca sempre. Quem recebe de fora estranha o silêncio.
      - alert: PlantaoVivo
        expr: vector(1)
        labels: { gravidade: batimento }
        annotations: { resumo: O caminho dos alertas está funcionando }
```

## De onde vem o 14,4

É conta, e dá para refazer:

```text
30 dias = 720 horas
gastar 2% do orçamento em 1 hora = gastar 14,4 vezes o ritmo normal   (0,02 × 720)
14,4 × 0,1% de erro permitido = 1,44% de erro
```

| Dupla | Limite | Orçamento já gasto | Quem recebe |
| --- | --- | --- | --- |
| 1 h e 5 min | 1,44% | 2% | Telefone |
| 6 h e 30 min | 0,6% | 5% | Telefone |
| 3 dias e 6 h | 0,1% | 10% | Caixa de tarefas |

E o tempo até tocar, na dupla rápida, sai da mesma conta:

| Falham | Toca em cerca de |
| --- | --- |
| 100% | 1 minuto |
| 10% | 9 minutos |
| 2% | 43 minutos |
| 0,8% | Nunca nessa dupla. A de 6 horas pega em 4 h 30 |

Quanto pior, mais rápido. Nenhum limite fixo faz isso.

**Para que a janela curta?** Para o aviso **parar** logo depois do conserto. Só com a de uma hora, o telefone tocaria por mais uns cinquenta minutos depois de tudo resolvido.

## O aviso que já ajuda

Às três da manhã, cada passo a menos conta. As anotações fazem perguntas ao Prometheus **na hora do disparo**:

- `resumo`: o tamanho, em palavras.
- `pista`: o motivo que mais cresceu.
- `movimento`: há mil pessoas ou três?
- `painel`: o gráfico, já no período certo.
- `roteiro`: o que fazer, escrito num dia calmo.

O `&contexto` e o `*contexto` são do YAML: escreve-se uma vez e reaproveita-se.

## A quem avisar

```yaml alertmanager/alertmanager.yml
route:
  receiver: caixa-de-tarefas
  group_by: [alertname]
  group_wait: 10s
  group_interval: 5m
  repeat_interval: 12h
  routes:
    - matchers: [gravidade="batimento"]
      receiver: vigia-externo
      repeat_interval: 1m
      group_interval: 1m
    - matchers: [gravidade="acordar"]
      receiver: telefone
      group_by: [gravidade] # erro e lentidão juntos viram uma ligação só
      repeat_interval: 1h

# Quem já foi acordado não precisa da tarefa sobre o mesmo assunto.
inhibit_rules:
  - source_matchers: [gravidade="acordar"]
    target_matchers: [gravidade="tarefa"]
    equal: [promessa]

receivers:
  - name: telefone
    webhook_configs: [{ url: http://telefone:8000/ligar }]
  - name: caixa-de-tarefas
    webhook_configs: [{ url: http://telefone:8000/tarefa }]
  - name: vigia-externo
    webhook_configs: [{ url: http://telefone:8000/batimento, send_resolved: false }]
```

| Recurso | Efeito |
| --- | --- |
| `group_by` | Erro e lentidão juntos viram uma ligação |
| `group_wait: 10s` | Espera os irmãos chegarem antes de ligar |
| `inhibit_rules` | Quem já foi acordado não recebe a tarefa do mesmo assunto |
| `repeat_interval` | Se ninguém resolver, liga de novo em uma hora |

## O alerta que toca sempre

`PlantaoVivo` está sempre disparado, de propósito. Ele percorre o caminho inteiro e bate, a cada minuto, num vigia **de fora**. Se o Prometheus morrer, a batida para, e o vigia estranha o silêncio. Sem isso, um Prometheus morto e um dia perfeito são **iguais**: ninguém liga.

> [!nao] Copiar os limites sem olhar o movimento
>
> Com um pedido por minuto, um erro já é 20% em cinco minutos. A conta por proporção precisa de volume. Em serviço de pouco uso, junte vários numa promessa só, crie pedidos de teste automáticos ou aceite avisar no horário comercial.

> [!atencao] E o for?
>
> `for: 10m` pede que o problema dure dez minutos. Ele cala tropeços, e atrasa **igualmente** a queda total. As duas janelas já filtram e deixam a queda total passar em um minuto. Guardamos o `for` para `RecargaSumiu`, porque reiniciar o serviço faz a coleta falhar por alguns segundos.
