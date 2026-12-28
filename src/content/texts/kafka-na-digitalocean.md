> [!definicao]
>
> O **Kafka** é um **diário de acontecimentos**: “pedido criado”, “pagamento feito”. Quem produz só escreve no fim. Quem consome lê na ordem e lembra em que página parou. Vários programas leem o mesmo diário sem atrapalhar uns aos outros.

> [!analogia] A rádio que grava tudo
>
> A rádio transmite, e a transmissão fica **gravada**. Um ouvinte está ao vivo. Outro ouve o programa de ontem. Um terceiro começou agora, desde o início do mês. A rádio não muda nada por causa deles, e só apaga as gravações mais velhas que o prazo.

```animacao
radio-que-grava-digitalocean
```

## As palavras

| Palavra | Na rádio | O que é |
| --- | --- | --- |
| **Tópico** | O programa | Um assunto, como `pedidos` |
| **Partição** | Uma faixa de gravação | Divide o tópico, para vários lerem juntos |
| **Posição** (*offset*) | O minuto em que você parou | Até onde o consumidor leu |
| **Grupo** | Uma família ouvindo | Consumidores que dividem o trabalho |
| **Retenção** | O tempo de arquivo | Por quanto tempo guarda |

## Preciso disso?

| Situação | Escolha |
| --- | --- |
| Enviar e-mail por trás | [Valkey](/conceitos/valkey-na-digitalocean) com uma biblioteca de fila |
| Cinco sistemas querem saber de cada pedido | Kafka |
| Milhares de eventos por segundo | Kafka |
| Reler o mês passado com um código novo | Kafka |

A comparação longa está em [RabbitMQ ou Kafka](/conceitos/rabbitmq-ou-kafka).

## Criar

```hcl kafka.tf
resource "digitalocean_database_cluster" "eventos" {
  name                 = "quiosque-eventos"
  engine               = "kafka"
  version              = "4.3"
  size                 = "db-s-2vcpu-2gb"
  region               = "nyc3"
  node_count           = 3
  private_network_uuid = digitalocean_vpc.quiosque.id
}

resource "digitalocean_database_kafka_topic" "pedidos" {
  cluster_id         = digitalocean_database_cluster.eventos.id
  name               = "pedidos"
  partition_count    = 6
  replication_factor = 3

  config {
    retention_ms        = "604800000"
    min_insync_replicas = 2
  }
}
```

`604800000` são sete dias em milésimos de segundo. `min_insync_replicas = 2` só aceita a gravação quando duas máquinas a têm.

```bash
doctl databases options slugs --engine kafka
doctl databases topics list ID_DO_CLUSTER
```

## Preço e limites

- A partir de US$ 147 por mês, com três nós compartilhados (27/12/2026).
- Até 15 nós.
- **Sem** backup, fork ou volta no tempo.
- O registro de formatos (*schema registry*) só existe nos planos dedicados.

> [!sim] Uma chave por cliente
>
> Kafka só garante ordem **dentro** da partição. Use o identificador do cliente como chave da mensagem, e tudo o que é dele cai na mesma, em ordem.

> [!nao] Kafka para dizer que tem
>
> Três máquinas, partições e consumidores para vinte pedidos por hora é trabalho sem retorno. Uma tabela `eventos` no banco faz isso.

> [!atencao] A mensagem pode chegar duas vezes
>
> Se o consumidor cai depois de trabalhar e antes de marcar a posição, ele relê. Guarde o identificador do evento e ignore o repetido. É a [idempotência](/conceitos/idempotencia).
