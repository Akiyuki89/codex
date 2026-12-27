> [!definicao]
>
> A **arquitetura em três camadas** separa o sistema em **entrada** (quem recebe o visitante), **aplicação** (quem decide) e **dados** (quem guarda). Cada uma cresce, quebra e é protegida em separado.

> [!analogia] Balcão, cozinha e despensa
>
> O cliente fala com o **balcão**. O balcão passa o pedido à **cozinha**. Só a cozinha entra na **despensa**. Ninguém da rua atravessa até o arroz. Se o movimento aumenta, você contrata mais cozinheiros, e a despensa continua uma só.

```animacao
balcao-cozinha-despensa-digitalocean
```

## As peças

| Camada | Peça | Endereço público? |
| --- | --- | --- |
| Entrada | [Balanceador](/conceitos/balanceadores-da-digitalocean) com HTTPS | Sim, o único |
| Aplicação | Dois ou mais [Droplets](/conceitos/droplets) com a tag `web` | Não precisa |
| Dados | [Banco gerenciado](/conceitos/bancos-gerenciados-da-digitalocean) | Só pela rede privada |
| Arquivos | [Spaces](/conceitos/spaces) com CDN | Só leitura do que é público |

Tudo mora na mesma [VPC](/conceitos/vpc-na-digitalocean) e na mesma região.

## Quem fala com quem

```hcl portas.tf
resource "digitalocean_firewall" "aplicacao" {
  name = "camada-aplicacao"
  tags = ["web"]

  inbound_rule {
    protocol                  = "tcp"
    port_range                = "80"
    source_load_balancer_uids = [digitalocean_loadbalancer.web.id]
  }

  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "53"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}

resource "digitalocean_database_firewall" "dados" {
  cluster_id = digitalocean_database_cluster.banco.id

  rule {
    type  = "tag"
    value = "web"
  }
}
```

Só o balanceador chega na porta 80 dos Droplets. Só os Droplets com a tag `web` chegam ao banco. Um Droplet novo com a tag já entra nas duas regras.

## A regra de ouro: não guardar nada em si

Para o balanceador poder mandar o cliente a **qualquer** Droplet, nenhum pode ter algo que o outro não tem.

| Se estava no disco local | Vai para |
| --- | --- |
| Foto enviada pelo cliente | [Spaces](/conceitos/spaces) |
| Sessão de quem entrou | [Valkey](/conceitos/valkey-na-digitalocean) |
| Registro | [Fora da máquina](/conceitos/logs-na-digitalocean) |
| Tarefa agendada | Um lugar só, senão roda duas vezes |

Teste: destrua um Droplet no meio do dia. Se alguém perdeu algo, ainda há estado ali.

## Quanto custa a versão pequena

| Peça | Por mês, em 27/12/2026 |
| --- | --- |
| Balanceador com 1 nó | US$ 12 |
| 2 Droplets de 1 vCPU e 2 GB | US$ 24 |
| PostgreSQL de 2 GiB | US$ 30 |
| Spaces | US$ 5 |
| **Total** | **US$ 71** |

O [App Platform](/conceitos/app-platform) entrega um desenho parecido sem você montar a entrada e os firewalls. Monte com Droplets quando precisa de algo que ele não oferece.

## Como cresce

1. Mais movimento: aumente o número de Droplets, à mão ou com um [autoscale pool](/conceitos/autoscale-pools).
2. Banco cheio de leitura: [cache](/conceitos/valkey-na-digitalocean) e depois um [nó de leitura](/conceitos/standby-e-replicas-na-digitalocean).
3. Queda não pode parar as vendas: [alta disponibilidade](/conceitos/alta-disponibilidade-na-digitalocean) em cada camada.

> [!sim] Um jeito só de criar
>
> Os Droplets nascem do mesmo [cloud-init](/conceitos/cloud-init-na-digitalocean) ou do mesmo snapshot. Se um foi arrumado à mão, ele vira o servidor de que todos têm medo.

> [!atencao] Conexões se multiplicam
>
> Dois Droplets com 20 conexões cada são 40 no banco. Com dez, são 200, e o plano pequeno não aguenta. Ponha um [pool](/conceitos/pool-de-conexoes-na-digitalocean) antes de aumentar.
