> [!definicao]
>
> O **Grafana Mimir** é um banco de métricas **central** e distribuído, da mesma empresa do Grafana. Vários Prometheus **enviam** para ele. Ele guarda tudo em armazenamento de objetos, responde PromQL e separa os dados por **inquilino** (*tenant*). É a base do Grafana Cloud.

> [!analogia] O guarda-móveis
>
> Você manda as caixas, e eles guardam. Cada cliente tem o **seu boxe**, com a sua chave, e não vê o do vizinho. Ninguém aluga um galpão inteiro para guardar uma bicicleta. Para uma empresa com móveis de cem filiais, o galpão se paga.

```animacao
guarda-moveis
```

## Diferença para o Thanos

| | Thanos | Mimir |
| --- | --- | --- |
| Os dados | ficam nos Prometheus, e os antigos vão ao balde | **todos** vão para o centro, na hora |
| Conexão | o centro alcança cada Prometheus | cada um **envia** para o centro |
| Inquilinos | possível | nasceu para isso |
| Peças para cuidar | poucas no começo | um conjunto maior |

## Subir um

Em um processo só, o modo *monolítico*, para experimentar:

```yaml mimir.yaml
multitenancy_enabled: true

common:
  storage:
    backend: filesystem
    filesystem:
      dir: /tmp/mimir/comum

blocks_storage:
  storage_prefix: blocos
  tsdb:
    dir: /tmp/mimir/tsdb

ingester:
  ring:
    replication_factor: 1

server:
  http_listen_port: 9009
```

`filesystem` serve só para teste, e o próprio programa avisa ao iniciar. Em produção, é `s3`, `gcs` ou `azure`, com três cópias de cada dado novo.

Cada loja envia com o nome do **seu** inquilino em um cabeçalho:

```yaml
remote_write:
  - url: http://localhost:9009/api/v1/push
    headers:
      X-Scope-OrgID: centro
```

## Cada um no seu boxe

A mesma consulta, `up`, feita em nome de cada loja:

```text saída
como centro:
  up{instance="localhost:8000", loja="centro"} => 1
como praia:
  up{instance="localhost:8010", loja="praia"} => 1
```

E sem o cabeçalho:

```text saída
sem dizer quem é:
  no org id
 (401)
```

Cada uma vê só o que é seu, na **mesma** instalação.

:::perigo
O Mimir **acredita** no cabeçalho. Quem consegue falar direto com ele escolhe o inquilino que quiser. Ponha um proxy com login na frente, que descubra quem é a pessoa e escreva o cabeçalho por ela. Nunca o deixe aberto na rede.
:::

## Limites por inquilino

O time da praia pôs o número do pedido em um label. Sem proteção, ele derrubaria o banco de **todos**. O Mimir tem limites para cada um:

```yaml
overrides:
  praia:
    max_global_series_per_user: 200000
    ingestion_rate: 20000
    compactor_blocks_retention_period: 1y
```

Quem passa do limite tem as séries **novas** recusadas. Os vizinhos nem percebem. Note também a retenção: cada inquilino pode ter a sua.

## Réplicas

Dois Prometheus iguais podem enviar ao mesmo tempo, e o Mimir aceita **um** de cada vez. Ele usa dois labels, `cluster` e `__replica__`, para saber quem é cópia de quem. Se o escolhido para de enviar, troca pelo outro em cerca de 30 segundos.

## Por dentro, em uma frase cada

- **Distributor** recebe e confere os limites.
- **Ingester** segura as últimas horas na memória.
- **Store-gateway** lê o que já foi para o balde.
- **Querier** junta os dois para responder.
- **Compactor** organiza o balde.

No Kubernetes, o Helm chart `mimir-distributed` sobe cada um separado, e você aumenta só o que aperta.

## Vale para você?

- **Dezenas de times** ou clientes que precisam de isolamento? Sim.
- **Dezenas de milhões** de séries? Sim.
- Uma API e três servidores? Um Prometheus resolve, com muito menos madrugada.

E, se a ideia agrada e o trabalho assusta, o [Grafana Cloud](/conceitos/grafana-cloud) é ele, cuidado por outros.

> [!nao] Um inquilino para tudo
>
> Se ninguém precisa de separação, desligue com `multitenancy_enabled: false`. O cabeçalho some da vida de todo mundo.

> [!atencao] Vindo do Cortex
>
> O Mimir nasceu dele. Muita documentação antiga sobre Cortex explica as mesmas peças, com os mesmos nomes.
