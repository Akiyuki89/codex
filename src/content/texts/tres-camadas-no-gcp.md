> [!definicao]
>
> A **arquitetura de três camadas** separa a **entrada**, a **aplicação** e os **dados**. É o desenho mais comum da web, e continua sendo um ótimo ponto de partida.

> [!analogia] O banco da esquina
>
> Na **vitrine**, qualquer um chega. No **balcão**, o atendente confere e decide. No **cofre**, só o atendente entra. Nenhum cliente vai da rua ao cofre, por mais que insista.

```animacao
vitrine-balcao-cofre
```

## O desenho

**Um pedido, da rua ao cofre**

```fluxo
Cloud DNS leva ao endereço do balanceador
Cloud Armor barra o que é abuso
O balanceador termina o HTTPS e escolhe uma cópia
A aplicação confere, decide e responde
Cloud SQL guarda, sem endereço público
```

| Camada | Peça | Por quê |
| --- | --- | --- |
| **Entrada** | [Balanceador de aplicação](/conceitos/application-load-balancer-do-gcp), [CDN](/conceitos/cloud-cdn) e [Cloud Armor](/conceitos/cloud-armor) | Um só endereço, no mundo todo |
| **Aplicação** | [Cloud Run](/conceitos/cloud-run) ou [grupo de VMs](/conceitos/managed-instance-groups) em três zonas | Cresce e encolhe |
| **Dados** | [Cloud SQL](/conceitos/cloud-sql) com reserva, [Memorystore](/conceitos/memorystore), [Cloud Storage](/conceitos/cloud-storage) | Sobrevive a uma zona |

## O meio: máquinas ou Cloud Run?

| Escolha VMs se | Escolha Cloud Run se |
| --- | --- |
| O programa precisa do sistema operacional | O programa cabe em um contêiner |
| Há licença presa à máquina | O tráfego varia muito |
| É uma migração, e reescrever fica para depois | É novo |

## As portas trancadas

```hcl portas.tf
# da aplicação ao banco: só esta conta, só esta porta
resource "google_compute_network_firewall_policy" "camadas" {
  name        = "tres-camadas"
  description = "Cada camada fala só com a vizinha"
}

resource "google_compute_network_firewall_policy_rule" "do_balanceador" {
  firewall_policy = google_compute_network_firewall_policy.camadas.name
  priority        = 1000
  direction       = "INGRESS"
  action          = "allow"
  description     = "Balanceador e testes de saúde chegam à aplicação"

  target_service_accounts = [google_service_account.web.email]
  match {
    src_ip_ranges = ["35.191.0.0/16", "130.211.0.0/22"]
    layer4_configs {
      ip_protocol = "tcp"
      ports       = ["8080"]
    }
  }
}

resource "google_compute_network_firewall_policy_association" "camadas" {
  name              = "loja"
  firewall_policy   = google_compute_network_firewall_policy.camadas.name
  attachment_target = google_compute_network.loja.id
}
```

O resto já está fechado: na VPC, o que ninguém liberou para entrar **não entra**.

## A estimativa

Uma loja pequena, em São Paulo, por mês:

| Peça | US$, aproximado |
| --- | --- |
| Balanceador, com pouco tráfego | 25 |
| Duas VMs `e2-standard-2` | 155 |
| Cloud SQL pequeno, com reserva | 200 a 300 |
| Cloud NAT e saída para a internet | 30 a 100 |

O banco é quase sempre a maior linha. Trocar as VMs por Cloud Run costuma cortar a segunda.

> [!nao] Guardar a sessão na memória da máquina
>
> O cliente faz login na cópia A. O próximo clique cai na B, que nunca ouviu falar dele. Guarde a sessão no Memorystore ou em um cookie assinado. A camada do meio **não lembra de nada**.

> [!dominio]
>
> Camada é uma regra de **quem fala com quem**, e não uma lista de servidores. Com três caixas no desenho e todas as portas abertas entre elas, você tem **uma** camada, cara. O teste é simples: a partir do balanceador, dá para chegar ao banco? Se der, falta uma parede.
