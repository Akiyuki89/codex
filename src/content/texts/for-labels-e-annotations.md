> [!definicao]
>
> O **`for`** diz por quanto tempo o problema precisa durar antes do aviso. Os **`labels`** são etiquetas curtas, para a **máquina** decidir quem recebe. As **`annotations`** são textos, para a **pessoa** que recebe.

> [!analogia] A encomenda
>
> Na caixa vai uma **etiqueta** com o código do bairro, que a esteira lê para escolher o caminhão. Dentro vai um **bilhete**, que só quem abre lê. Escrever a história da família na etiqueta emperra a esteira. Mandar só o código, sem bilhete, deixa a pessoa sem entender o presente.

```animacao
etiqueta-e-bilhete
```

## for: quanto esperar

```yaml
for: 5m
```

A condição precisa valer em **todas** as avaliações durante cinco minutos. Se em uma delas a consulta voltar vazia, a contagem **recomeça do zero**.

| Situação | `for` razoável |
| --- | --- |
| Site fora do ar | 1 a 2 minutos |
| Muitos erros | 5 minutos |
| Disco vai encher em 6 horas | 15 a 30 minutos |
| Certificado vence em 14 dias | 1 hora |

Sem `for`, basta uma avaliação ruim. Com um `for` longo demais, o cliente percebe antes de você. Some tudo: a janela do `rate`, mais o `for`, mais a espera do Alertmanager.

## keep_firing_for: quanto segurar

Um problema que vai e volta gera uma sequência irritante: disparou, resolveu, disparou, resolveu. O `keep_firing_for` segura o alerta aceso por mais um tempo depois que a condição passa:

```yaml
for: 5m
keep_firing_for: 10m
```

## labels: para a máquina

```yaml
labels:
  severity: critical
  team: pedidos
```

Dois quase todo mundo usa:

- **`severity`**: `critical` acorda alguém, `warning` espera o horário comercial.
- **`team`**: qual equipe cuida.

Combine a lista de valores com a casa toda. Se um escreve `critical`, outro `crítico` e outro `P1`, a regra de envio vai falhar para dois deles.

### O valor nunca vai no label

Isto parece útil e quebra tudo:

```yaml
labels:
  valor: "{{ $value }}"      # não faça isso
```

Os labels são a **identidade** do alerta. Se o valor muda de 5,1% para 5,3%, o Prometheus entende que o primeiro acabou e que nasceu **outro**. O `for` recomeça a cada avaliação, e o alerta **nunca dispara**.

Um teste, com o mesmo valor que muda a cada segundo, `for` de 5 segundos e 12 segundos de espera:

```text resposta
ALERTS{alertname="NaAnnotation", alertstate="firing"}
ALERTS{alertname="NoLabel", alertstate="pending", valor="776.1840000152588"}
```

## annotations: para a pessoa

```yaml regras.yml
groups:
  - name: pizzaria
    rules:
      - alert: PedidosFalhando
        expr: |
          sum by (instance) (rate(http_requests_total{status=~"5..",rota="/pedidos"}[5m]))
          / sum by (instance) (rate(http_requests_total{rota="/pedidos"}[5m]))
          > 0.05
        for: 5m
        labels:
          severity: critical
          team: pedidos
        annotations:
          summary: "{{ $value | humanizePercentage }} dos pedidos falham em {{ $labels.instance }}"
          description: "Clientes não conseguem comprar. Veja primeiro a última entrega e o serviço de pagamento."
          runbook_url: "https://wiki.exemplo.com.br/runbooks/pedidos-falhando"
          dashboard: "https://grafana.exemplo.com.br/d/pedidos?var-instance={{ $labels.instance }}"
```

Dentro das chaves duplas:

- **`$labels.x`**: o rótulo `x` daquele alerta.
- **`$value`**: o número que a consulta devolveu.

Com 10% de falhas na loja 1, o texto sai assim:

```text saída
summary="10% dos pedidos falham em loja-1"
```

### Funções que deixam o número legível

| Função | De | Para |
| --- | --- | --- |
| `humanizePercentage` | `0.1` | `10%` |
| `humanizeDuration` | `5400` | `1h 30m 0s` |
| `humanize1024` | `1610612736` | `1.5Gi` |
| `humanize` | `12500` | `12.5k` |
| `printf "%.1f"` | `3.14159` | `3.1` |

## O texto das 3h da manhã

Quem lê está com sono, no celular, e talvez nunca tenha visto esse serviço.

- [ ] **O que** está acontecendo, em palavras do cliente?
- [ ] **Quanto** e **onde**?
- [ ] Qual o **primeiro passo**?
- [ ] Há um link para as **instruções** e outro para o **painel**?

Ruim: “HighErrorRate firing”. Bom: “10% dos pedidos falham em loja-1”.

> [!nao] O for que mascara
>
> Um serviço que cai por 2 minutos a cada 10 nunca passa de um `for: 5m`. Para esse caso, use uma janela maior no `rate` e um `for` menor.

> [!atencao] Aspas e chaves
>
> No YAML, um texto que **começa** com `{{` precisa de aspas. Ponha aspas em todas as annotations e esqueça o assunto.
