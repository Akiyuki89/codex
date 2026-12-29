> [!definicao]
>
> Uma **regra de alerta** é uma consulta PromQL que o Prometheus roda sozinho, a cada poucos segundos. Se ela **devolve alguma coisa**, há um problema. Se devolve vazio, está tudo bem.

> [!analogia] O alarme da geladeira
>
> A geladeira apita se a porta fica aberta. Ela não apita no **segundo** em que você abre: espera um pouco, porque abrir é normal. E para de apitar **sozinha** quando a porta fecha. Uma boa regra faz as três coisas.

```animacao
alarme-da-geladeira
```

## Comece pela consulta

Antes de qualquer arquivo, escreva a pergunta na tela do Prometheus. “Que parte dos pedidos está falhando?”

```promql
  sum(rate(http_requests_total{status=~"5.."}[5m]))
/ sum(rate(http_requests_total[5m]))
```

Agora acrescente o limite: `> 0.05`. Lembre que a comparação **filtra**. Com 2% de erros, a consulta volta vazia. Com 8%, volta uma linha. É só disso que o alerta precisa.

## O arquivo

```yaml regras.yml
groups:
  - name: pizzaria
    rules:
      - alert: MuitosErros
        expr: |
          sum by (rota) (rate(http_requests_total{status=~"5.."}[5m]))
          / sum by (rota) (rate(http_requests_total[5m]))
          > 0.05
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: "Pedidos falhando em {{ $labels.rota }}"
```

| Campo | O que é |
| --- | --- |
| `alert` | o nome, que vai aparecer no aviso |
| `expr` | a consulta com o limite |
| `for` | por quanto tempo precisa continuar ruim |
| `labels` | para decidir **quem** recebe |
| `annotations` | texto para **quem** recebe entender |

No `prometheus.yml`:

```yaml
rule_files:
  - regras.yml
```

Conferir e recarregar:

```bash
promtool check rules regras.yml
```

```text saída
Checking regras.yml
  SUCCESS: 1 rules found
```

```bash
curl -X POST http://localhost:9090/-/reload
```

O recarregamento por esse endereço só funciona se o Prometheus foi ligado com `--web.enable-lifecycle`.

## As três situações

Provocamos falhas na API de teste e perguntamos ao Prometheus a cada etapa, com tempos encurtados:

```text saída
sem falhas:                  inactive
falhas começaram:            pending
continuaram, passou o for:   firing
falhas acabaram:             inactive
```

- **inactive**: a consulta voltou vazia.
- **pending**: voltou algo, mas o tempo do `for` não passou.
- **firing**: continua ruim. Agora sim, avise.

Quando o problema acaba, ele volta sozinho a `inactive`, e o Alertmanager pode mandar o “resolvido”.

## Cada linha, um alerta

A consulta tem `by (rota)`. Se três rotas passarem de 5%, são **três alertas**, cada um com a própria rota no nome. O que disparou no teste:

```json saída
{
  "labels": {
    "alertname": "MuitosErros",
    "rota": "/pedidos",
    "severity": "critical"
  },
  "annotations": {
    "summary": "Pedidos falhando em /pedidos"
  },
  "state": "firing",
  "value": "2.7937350791711146e-01"
}
```

Os rótulos da consulta e os da regra se juntam. O texto já saiu com a rota preenchida.

Se você tivesse somado tudo, sem o `by`, receberia “muitos erros” sem saber onde.

## O alerta também é uma métrica

O Prometheus grava a situação em uma métrica chamada `ALERTS`:

```promql
ALERTS
```

```text resposta
ALERTS{alertname="MuitosErros", alertstate="firing", rota="/pedidos", severity="critical"} => 1
```

Com ela dá para desenhar no Grafana quando cada alerta tocou, ou contar quantas vezes no mês.

## O Prometheus não manda mensagem

Ele descobre o problema e repassa. Quem envia para o Slack, agrupa e silencia é o **Alertmanager**. Sem ele, os alertas aparecem só na página **Alerts** da interface.

> [!nao] A regra que nunca dispara
>
> Um rótulo escrito errado devolve vazio para sempre, igualzinho a “tudo bem”. Rode a consulta **sem o limite** e veja se há números.

> [!atencao] Quem avisa que o Prometheus parou?
>
> Ninguém que dependa dele. Crie um alerta que está **sempre** disparado, com `expr: vector(1)`, e um serviço de fora que reclama quando ele **para** de chegar.
