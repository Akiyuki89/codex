> [!definicao]
>
> Um **banco gerenciado** é um banco de dados que a DigitalOcean **instala e mantém** para você. Ela aplica correções, faz cópias diárias na maioria dos motores e troca a máquina que quebrar. Você recebe um endereço, um usuário e uma senha.

> [!analogia] O elevador com contrato
>
> O prédio pode ter um elevador e chamar um técnico quando ele para. Ou ter um **contrato**: alguém lubrifica, troca o cabo antes de gastar e atende de madrugada. O elevador é o mesmo. O que você compra é não precisar pensar nele. Mas quem decide em que andar descer continua sendo você.

```animacao
elevador-com-contrato-digitalocean
```

## Quem cuida do quê

| Tarefa | Gerenciado | No seu Droplet |
| --- | --- | --- |
| Instalar e corrigir | DigitalOcean | Você |
| Cópia diária | DigitalOcean, na maioria | Você |
| Trocar máquina quebrada | DigitalOcean | Você |
| Criar tabelas e índices | Você | Você |
| Consulta lenta | Você | Você |
| Testar se a cópia volta | Você | Você |

## Os motores

A partir de quanto custa por mês, em 27/12/2026.

| Motor | Para quê | A partir de |
| --- | --- | --- |
| [PostgreSQL](/conceitos/postgresql-na-digitalocean) | O caso geral: pedidos, clientes, quase tudo | US$ 15 |
| [MySQL](/conceitos/mysql-na-digitalocean) | O mesmo, para programas feitos nele, como o WordPress | US$ 15 |
| [MongoDB](/conceitos/mongodb-na-digitalocean) | Documentos com formato que varia | US$ 15 |
| [Valkey](/conceitos/valkey-na-digitalocean) | Memória rápida: cache, sessão e fila | US$ 15 |
| [OpenSearch](/conceitos/opensearch-na-digitalocean) | Busca de texto e registros | US$ 19 |
| [Kafka](/conceitos/kafka-na-digitalocean) | Fluxo grande de eventos | US$ 147 |

O **Redis gerenciado** deixou de existir com esse nome: o serviço de hoje é o **Valkey**, que nasceu do código do Redis e entende os mesmos comandos.

## Criar o primeiro

```hcl banco.tf
resource "digitalocean_database_cluster" "principal" {
  name                 = "quiosque-db"
  engine               = "pg"
  version              = "18"
  size                 = "db-s-1vcpu-1gb"
  region               = "nyc3"
  node_count           = 1
  private_network_uuid = digitalocean_vpc.quiosque.id

  maintenance_window {
    day  = "sunday"
    hour = "07:00:00"
  }
}
```

```bash
doctl databases options engines
doctl databases options slugs --engine pg
doctl databases create quiosque-db --engine pg --version 18 \
  --region nyc3 --size db-s-1vcpu-1gb --num-nodes 1 --wait
```

O conjunto se chama **cluster**, mesmo quando tem uma máquina só.

## O que vem em todos

- Dados cifrados em repouso e no caminho
- Uma **janela de manutenção** semanal que você escolhe
- Lista de quem pode se conectar
- Gráficos e alertas
- Tráfego que não conta na franquia

> [!sim] Vale o preço quando o dado vale
>
> Loja, cadastro, dinheiro: use o gerenciado. Um backup testado custa mais do seu tempo do que US$ 15 por mês.

> [!nao] Um cluster por projeto de teste
>
> Um cluster aceita vários bancos dentro. Para cinco experimentos, crie cinco bancos em um cluster, e não cinco contas de US$ 15.

> [!atencao] Destruir o cluster leva os backups
>
> As cópias pertencem ao cluster. Antes de apagar, baixe uma cópia com `pg_dump` ou `mysqldump` e guarde no [Spaces](/conceitos/spaces).
