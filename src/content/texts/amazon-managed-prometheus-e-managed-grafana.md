> [!definicao]
>
> **Prometheus** é o programa aberto mais usado para guardar métricas, e quase tudo em Kubernetes já fala a língua dele. **Grafana** é o programa aberto que desenha os painéis. Você pode instalar os dois. Ou usar as versões gerenciadas: **Amazon Managed Service for Prometheus** (AMP) e **Amazon Managed Grafana** (AMG), em que a AWS cuida de disco, cópia e atualização.

> [!analogia] O piano do salão
>
> O salão de festas quer um piano. Comprar um é também ter afinador, umidade certa e alguém para o pedal que emperrou. O salão vizinho **aluga um afinado**: chega pronto, e quem toca é você. A música é a mesma. O que mudou é quem perde o sábado quando uma corda arrebenta.

```animacao
piano-afinado-aws
```

O que são métricas, séries e PromQL já tem uma trilha própria. Aqui fica só o que muda na AWS.

## Como se encaixam

**De um contêiner ao gráfico**

```fluxo
Programa | expõe números em /metrics
Coletor | lê a cada 30 s: gerenciado, Prometheus comum ou OpenTelemetry
Managed Prometheus | guarda por 150 dias, responde em PromQL
Grafana | desenha
Alertas | regras no próprio Prometheus, avisos pelo SNS
```

Os 150 dias são o padrão de guarda. Dá para mudar por espaço de trabalho.

## Criar e enviar

```bash criar.sh
aws amp create-workspace --alias quitanda --query status.statusCode --output text
aws amp list-workspaces --query 'workspaces[].[alias,status.statusCode]' --output text
```

```text saída, do emulador
ACTIVE
quitanda	ACTIVE
```

Na AWS o estado começa em `CREATING`. Um Prometheus que você já tem passa a **copiar** tudo para lá com este trecho:

```yaml prometheus.yml
remote_write:
  - url: https://aps-workspaces.sa-east-1.amazonaws.com/workspaces/ws-EXEMPLO/api/v1/remote_write
    sigv4:
      region: sa-east-1
    queue_config:
      max_samples_per_send: 1000
      max_shards: 200
      capacity: 2500
```

O `sigv4` assina cada envio com a credencial do IAM. A permissão é uma só, `aps:RemoteWrite`, no espaço de trabalho certo. Sem ela, o Prometheus continua funcionando em casa, e o log dele se enche de `403`.

No EKS, o **coletor gerenciado** dispensa até esse Prometheus: a AWS lê os seus `/metrics` de fora, e no cluster não roda nada.

## Quanto custa

Uma **série** é uma métrica com um conjunto de etiquetas. Cada leitura de cada série é uma **amostra**. A conta é séries vezes leituras:

```py conta.py
def mes(series, intervalo):
    n = series * (30 * 86400 // intervalo)
    faixas = [(40e6, 0), (2e9, .90 / 1e7), (252e9, .35 / 1e7), (float("inf"), .16 / 1e7)]
    total = ant = 0
    for teto, preco in faixas:
        total += max(0, min(n, teto) - ant) * preco; ant = teto
    return n, total

for series in (2_000, 50_000, 500_000):
    for seg in (15, 60):
        n, v = mes(series, seg)
        print(f"{series:>7} séries a cada {seg} s: {n/1e6:>8,.0f} milhões de amostras   US$ {v:>8,.2f}")
```

```text só o recebimento, um mês, São Paulo, janeiro de 2027
   2000 séries a cada 15 s:      346 milhões de amostras   US$    27.50
   2000 séries a cada 60 s:       86 milhões de amostras   US$     4.18
  50000 séries a cada 15 s:    8,640 milhões de amostras   US$   408.80
  50000 séries a cada 60 s:    2,160 milhões de amostras   US$   182.00
 500000 séries a cada 15 s:   86,400 milhões de amostras   US$ 3,130.40
 500000 séries a cada 60 s:   21,600 milhões de amostras   US$   862.40
```

As primeiras 40 milhões de amostras do mês são grátis. Somam-se US$ 0,03 por GB guardado além de 10 GB, as consultas, e US$ 0,04 por hora se usar o coletor gerenciado.

Passar de 15 para 60 segundos corta as amostras por quatro. A conta cai um pouco menos, porque as faixas mais baratas são as do fim. E boa parte das séries de um cluster comum não aparece em nenhum painel: descarte-as no coletor.

Para comparar: no CloudWatch, 50.000 métricas próprias custariam muito mais.

```text as mesmas 50 mil, pelas duas faixas de preço do CloudWatch
US$ 7,000.00
```

## Grafana em São Paulo

Em janeiro de 2027, o **Managed Grafana não está em São Paulo**. A lista tem Virgínia, Ohio, Oregon, quatro regiões da Ásia, três da Europa e as do governo americano. Os caminhos:

```ramos
Onde pôr o Grafana?
Pode ficar fora do país -> Managed Grafana na Virgínia, lendo o Prometheus de São Paulo
Precisa ficar no Brasil -> Grafana em um contêiner no ECS, com disco e login por sua conta
Poucos painéis, só AWS -> Dashboards do CloudWatch
```

O Managed Grafana cobra por **pessoa** que entra no mês, com preço diferente para quem edita e quem só olha. O login é pelo Identity Center ou pelo login da empresa. Confira o valor na página oficial.

## CloudWatch, Prometheus ou os dois?

| | CloudWatch | Managed Prometheus |
|---|---|---|
| Métricas dos serviços da AWS | já estão lá | precisam ser copiadas |
| Kubernetes, com milhares de séries | caro como métrica própria | feito para isso |
| Linguagem | a dele, e PromQL para o que entra por OpenTelemetry | PromQL |
| Levar para outra nuvem | não | sim |
| Detalhe de 15 s por meses | não: resume depois de 15 dias | sim |

A fronteira ficou menor em 2026, quando o CloudWatch passou a aceitar [OpenTelemetry](/conceitos/instrumentar-com-opentelemetry-na-aws) e PromQL. Quem começa do zero e não tem Kubernetes não precisa dos dois. Quem já tem painéis do Grafana e regras em PromQL leva tudo para o gerenciado sem reescrever.

> [!atencao] A etiqueta que explode
>
> Alguém acrescenta `cliente_id` como etiqueta. Cem mil clientes, dez métricas, e nasce um milhão de séries de um dia para o outro. Ponha limite por conjunto de etiquetas no espaço de trabalho, e um alarme na métrica de séries ativas. O número do cliente mora no log e no [trace](/conceitos/o-que-e-um-trace-na-aws).
