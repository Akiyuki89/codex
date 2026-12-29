> [!definicao]
>
> O **`promtool test rules`** é um teste automático para regras. Você inventa como a métrica se comportou, diz **em que minuto** o alerta deveria tocar e com qual texto. Ele simula o tempo e confere.

> [!analogia] O simulado de incêndio
>
> Ninguém põe fogo no prédio para saber se o alarme funciona. Faz-se um **simulado**: alguém aperta o botão, e todos conferem se a sirene tocou no andar certo. E faz-se o contrário: a **fumaça da torrada** não pode esvaziar o prédio.

```animacao
simulado-do-alarme
```

## A regra

```yaml regras.yml
groups:
  - name: pizzaria
    rules:
      - alert: PedidosFalhando
        expr: |
          sum by (instance) (rate(http_requests_total{rota="/pedidos",status=~"5.."}[5m]))
          / sum by (instance) (rate(http_requests_total{rota="/pedidos"}[5m]))
          > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "{{ $value | humanizePercentage }} dos pedidos falham em {{ $labels.instance }}"
```

## O teste

```yaml regras_teste.yml
rule_files: [regras.yml]
evaluation_interval: 1m

tests:
  - name: 10% de falhas dispara depois do for
    interval: 1m
    input_series:
      - series: http_requests_total{instance="loja-1",rota="/pedidos",status="500"}
        values: 0+6x30
      - series: http_requests_total{instance="loja-1",rota="/pedidos",status="201"}
        values: 0+54x30
    alert_rule_test:
      - eval_time: 4m
        alertname: PedidosFalhando
        exp_alerts: []          # ainda pendente
      - eval_time: 15m
        alertname: PedidosFalhando
        exp_alerts:
          - exp_labels: { instance: loja-1, severity: critical }
            exp_annotations:
              summary: 10% dos pedidos falham em loja-1

  - name: 2% de falhas não acorda ninguém
    interval: 1m
    input_series:
      - series: http_requests_total{instance="loja-1",rota="/pedidos",status="500"}
        values: 0+1x30
      - series: http_requests_total{instance="loja-1",rota="/pedidos",status="201"}
        values: 0+49x30
    alert_rule_test:
      - eval_time: 25m
        alertname: PedidosFalhando
        exp_alerts: []
```

### Como se inventam os números

`0+6x30` quer dizer: comece em **0**, some **6** a cada passo, **30** vezes. Vira 0, 6, 12, 18… É um contador que cresce 6 por minuto.

| Escrita | Resultado |
| --- | --- |
| `5x4` | 5 5 5 5 5 |
| `0+10x3` | 0 10 20 30 |
| `100-20x3` | 100 80 60 40 |
| `1 1 1 _ _ 1` | três visitas, duas falhas, voltou |
| `1x5 stale` | valores e depois a série some |

## Rodar

```bash
promtool test rules regras_teste.yml
```

```text saída
Processing test file: regras_teste.yml
  SUCCESS
```

Dois cenários de meia hora, em um piscar de olhos.

## Quando falha

Alguém mexe na regra e troca o limite de `0.05` para `0.5`:

```text saída
Processing test file: regras_teste.yml
  FAILED:
    name: 10% de falhas dispara depois do for,
    alertname: PedidosFalhando, time: 15m, 
        exp:[
            0:
              Labels:{alertname="PedidosFalhando", instance="loja-1", severity="critical"}
              Annotations:{summary="10% dos pedidos falham em loja-1"}
            ], 
        got:[]
```

`exp` é o esperado, e `got`, o que veio: nada. O alerta que protege as vendas tinha sido desligado por um zero a menos, e o teste viu antes do cliente.

## O que testar

- [ ] Dispara quando deve, **com os rótulos certos**. São eles que escolhem quem recebe.
- [ ] **Não** dispara um pouco abaixo do limite.
- [ ] Não dispara **antes** do `for`.
- [ ] Apaga quando o problema acaba.
- [ ] O que acontece quando a métrica **some**? Use `_` ou `stale`.
- [ ] O texto saiu legível?

O penúltimo revela muita surpresa: para a maioria das regras, **sem dados** é igual a **sem problema**.

## Testar uma consulta

Recording rules e consultas soltas também:

```yaml
promql_expr_test:
  - expr: sum(rate(http_requests_total[5m])) * 60
    eval_time: 10m
    exp_samples:
      - value: 60
```

## No CI

```yaml .github/workflows/regras.yml
name: regras
on:
  pull_request:
    paths: ["prometheus/**"]
jobs:
  testar:
    runs-on: ubuntu-latest
    container:
      image: prom/prometheus:v3.17.0
      options: --user root --entrypoint ""
    steps:
      - uses: actions/checkout@v7
      - run: promtool check rules prometheus/regras/*.yml
      - run: promtool test rules prometheus/testes/*.yml
```

## Isto não testa a entrega

O `promtool` confere a **regra**. O caminho até o telefone é outra parte: use `amtool config routes test` para as rotas e um alerta de mentira para a campainha.

> [!nao] rate precisa de história
>
> No minuto 1, `rate(...[5m])` ainda tem pouco com que trabalhar. Deixe a série correr alguns minutos antes do primeiro `eval_time`.

> [!atencao] Transforme cada pane em teste
>
> Houve um incidente e o alerta não tocou? Reproduza os números em um teste, veja falhar, conserte a regra. Aquela pane nunca mais passa despercebida.
