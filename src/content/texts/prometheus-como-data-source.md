> [!definicao]
>
> Uma **data source** (fonte de dados) é o cadastro que ensina o Grafana a **falar com** um sistema: o tipo, o endereço e, se houver, a senha. Sem nenhuma, o Grafana é uma televisão sem antena.

> [!analogia] O contato na agenda
>
> Você salva o nome e o **número** uma vez, e depois só toca no nome. Se o número estiver errado, nenhuma ligação completa, por mais bonito que esteja o contato. E “ramal 200” só funciona **dentro da empresa**: quem liga de fora precisa de outro número.

```animacao
contato-na-agenda
```

## Pela tela

1. No menu, **Connections** e depois **Add new connection**. Procure por *Prometheus*.
2. Em **Prometheus server URL**, escreva o endereço.
3. Role até o fim e clique em **Save & test**.

A resposta esperada é *“Successfully queried the Prometheus API.”*

## O endereço que confunde

Quem faz a pergunta é o **servidor** do Grafana, e não o seu navegador. Então o endereço precisa fazer sentido **para ele**.

| Situação | Endereço |
| --- | --- |
| Os dois no mesmo Docker Compose | `http://prometheus:9090` |
| Os dois instalados na mesma máquina, sem Docker | `http://localhost:9090` |
| Grafana no Docker, Prometheus na máquina | `http://host.docker.internal:9090` |
| No Kubernetes | `http://prometheus.monitoramento.svc:9090` |

O erro número um: `http://localhost:9090` com o Grafana em um contêiner. Ali dentro, `localhost` é o **próprio contêiner do Grafana**, e lá não há Prometheus nenhum. A mensagem é *connection refused*.

## Os campos que importam

Os outros podem ficar como estão. Dois merecem atenção:

- **Scrape interval**, em *Interval behaviour*: ponha o **mesmo** valor do seu `prometheus.yml`. O Grafana usa isso para calcular a janela `$__rate_interval`. Se ele acredita em 15 segundos e você coleta a cada 60, os gráficos com `rate` saem **vazios ou furados**.
- **Default**, no alto: a fonte que já vem escolhida nos painéis novos.

## Por arquivo

Clicar serve para aprender. Para valer, escreva em um arquivo, e qualquer Grafana novo já nasce configurado:

```yaml provisioning/datasources/prometheus.yaml
apiVersion: 1

datasources:
  - name: Prometheus
    uid: prometheus
    type: prometheus
    access: proxy
    url: http://localhost:9090
    isDefault: true
    jsonData:
      timeInterval: 15s
      httpMethod: POST
```

Ponha a pasta em `/etc/grafana/provisioning` e reinicie. O **`uid`** é o apelido fixo. Os dashboards guardam o `uid`, e não o nome, então escolha um e **não mude mais**.

Uma fonte criada assim aparece na tela com o aviso *Provisioned data source* e não pode ser editada por lá. É de propósito.

## Conferindo pela API

Tudo que a tela faz também dá para pedir por HTTP:

```bash
curl -s -u admin:admin localhost:3000/api/datasources/uid/prometheus/health
```

```json resposta
{
  "status": "OK",
  "message": "Successfully queried the Prometheus API."
}
```

E uma consulta de verdade, feita **através** do Grafana:

```bash
curl -s -u admin:admin -G \
  localhost:3000/api/datasources/proxy/uid/prometheus/api/v1/query \
  --data-urlencode 'query=sum(rate(http_requests_total[5m]))'
```

```json resposta
{"status":"success","data":{"resultType":"vector","result":[{"metric":{},"value":[1797636600,"6.182456140350876"]}]}}
```

## E se der errado

Um endereço em que ninguém atende:

```json resposta
{
  "status": "ERROR",
  "message": "Post \"http://localhost:9999/api/v1/query\": dial tcp [::1]:9999: connect: connection refused - There was an error retur…"
}
```

| Mensagem | Significa |
| --- | --- |
| *connection refused* | a máquina existe, e ninguém atende naquela porta |
| *no such host* | o nome está errado, ou não é da mesma rede do Docker |
| *i/o timeout* | um firewall no caminho |
| *401* ou *403* | o Prometheus pede senha |

Para tirar a dúvida, faça o teste **de dentro** do contêiner:

```bash
docker compose exec grafana wget -qO- http://prometheus:9090/-/ready
```

> [!nao] Marcar “skip TLS verify” e esquecer
>
> Resolve o erro de certificado e deixa qualquer um no meio do caminho se passar pelo Prometheus. Cadastre o certificado da casa em *TLS settings*.

> [!atencao] Dois ambientes, duas fontes
>
> Cadastre `Prometheus produção` e `Prometheus teste`, e use uma variável no dashboard para trocar entre elas. Assim você não mantém duas cópias de cada página.
