> [!definicao]
>
> **Alerting** é decidir o que merece **interromper uma pessoa**. Um bom alerta responde três coisas: quem está sendo afetado, quanto, e o que fazer agora.

> [!analogia] O alarme do carro
>
> Ele dispara com o vento, com um gato, com a chuva. No terceiro dia, ninguém mais olha pela janela.
>
> No dia do ladrão, ele também toca.

## Alerte pelo sintoma

> [!nao] A causa
>
> “CPU acima de 80%.”
>
> E daí? Talvez ela só esteja trabalhando bem. Ninguém foi afetado.

> [!sim] O sintoma
>
> “3% das compras estão falhando.”
>
> Alguém está perdendo dinheiro. Vale levantar da cama.

A CPU continua útil: no **painel**, para quem já foi chamado e está investigando.

```animacao
alerta-que-ninguem-ouve
```

## Três destinos

| Urgência | Para onde vai | Exemplo |
| --- | --- | --- |
| **Agora** | Acorda quem está de plantão | Checkout falhando |
| **Hoje** | Vira uma tarefa | O disco enche em 4 dias |
| **Nunca** | Painel | CPU em 80% |

Na dúvida entre os dois primeiros: **dá para esperar até de manhã?** Então espera.

## Burn rate: a velocidade do estrago

Com um SLO de 99,9%, você pode errar 0,1%. O **burn rate** diz quantas vezes mais rápido do que isso você está gastando:

| Burn rate | Taxa de erro | O orçamento de 30 dias acaba em |
| --- | --- | --- |
| 1 | 0,1% | 30 dias |
| 6 | 0,6% | 5 dias |
| 14,4 | 1,44% | 2 dias |

É melhor que um limite fixo, porque separa o soluço do incêndio. Use **duas janelas**: a longa confirma que é sério, e a curta confirma que **ainda** está acontecendo.

```yaml alerts.yml
groups:
  - name: orders-api-slo
    rules:
      - record: job:http_errors:ratio_rate5m
        expr: |
          sum(rate(http_request_duration_seconds_count{status=~"5.."}[5m]))
            / sum(rate(http_request_duration_seconds_count[5m]))
      - record: job:http_errors:ratio_rate1h
        expr: |
          sum(rate(http_request_duration_seconds_count{status=~"5.."}[1h]))
            / sum(rate(http_request_duration_seconds_count[1h]))

      - alert: OrdersApiErrorBudgetBurn
        # 14,4 vezes o permitido (0,1%), na última hora e nos últimos 5 minutos
        expr: |
          job:http_errors:ratio_rate1h > (14.4 * 0.001)
            and job:http_errors:ratio_rate5m > (14.4 * 0.001)
        for: 2m
        labels:
          severity: page
          team: checkout
        annotations:
          summary: "{{ $value | humanizePercentage }} dos pedidos falhando"
          runbook_url: https://wiki.exemplo.com/runbooks/orders-api-errors
```

O `runbook_url` leva direto às [instruções](/conceitos/runbooks). Alerta sem próximo passo só transmite ansiedade.

## O que ninguém lembra de vigiar

- **O silêncio:** se a métrica parou de chegar, o gráfico fica vazio, e nenhum limite dispara. Use `absent()`.
- **O que não rodou:** o backup que não aconteceu não gera erro. Alerte se o último sucesso tem mais de 25 horas.
- **O que vai acontecer:** disco, certificado e domínio têm data marcada para acabar.

## A higiene

Uma vez por mês, olhe os alertas que tocaram:

- Alguém **fez** algo? Se não, apague ou mande para o painel.
- Tocou e se resolveu sozinho? Aumente o `for`.
- Dez alertas para o mesmo problema? Agrupe.
- Houve um incidente **sem** alerta? Falta um.

> [!dominio] A régua
>
> Mais de dois chamados por plantão, em média, é sinal de que o sistema ou os alertas precisam de conserto. O plantonista cansado não resolve: ele silencia.

## Erros comuns

### 1. Alertar sobre uma falha

Erro acontece. Alerte sobre **taxa**, com um volume mínimo. À noite, um erro em duas requisições é 50%.

### 2. Mandar para um canal

Um canal com 300 avisos por dia é um lugar onde ninguém olha. Cada alerta tem um **dono**.

### 3. Nunca testar

Provoque uma falha em um dia calmo e veja se o telefone toca.
