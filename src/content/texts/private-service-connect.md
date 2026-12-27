> [!definicao]
>
> O **Private Service Connect** (PSC) coloca, dentro da **sua** rede, um endereço IP que leva a **um serviço específico** em outra rede. O resto daquela rede continua invisível.

> [!analogia] O interfone do prédio vizinho
>
> O prédio ao lado tem uma padaria. Em vez de derrubar o muro, instalam um **interfone** no seu corredor: você aperta e fala **só com a padaria**. Ela não entra no seu prédio, e você não vê o resto do dela.

```animacao
interfone-da-padaria
```

## Interfone ou derrubar o muro

| | Private Service Connect | VPC Peering |
| --- | --- | --- |
| O que fica visível | **Um** serviço | As redes inteiras |
| Faixas de IP iguais | Sem problema | Impossível |
| Quem inicia a conversa | Só o consumidor | Os dois lados |
| Bom para | Consumir e oferecer serviços | Duas redes do mesmo dono |

## As peças

| Peça | De quem é |
| --- | --- |
| **Endpoint** | Do consumidor: o IP interno que ele usa |
| **Service attachment** | Do produtor: a tomada que ele oferece |

Um banco Cloud SQL, um cluster do Memorystore ou o serviço de outro time oferecem o attachment. Você cria o endpoint.

## Ligar a um banco Cloud SQL

```hcl psc-banco.tf
resource "google_sql_database_instance" "pedidos" {
  name             = "pedidos-psc"
  region           = "southamerica-east1"
  database_version = "POSTGRES_18"

  settings {
    tier    = "db-custom-2-8192"
    edition = "ENTERPRISE"

    ip_configuration {
      ipv4_enabled = false

      psc_config {
        psc_enabled               = true
        allowed_consumer_projects = ["loja-prod"]
      }
    }
  }
}

# o IP do interfone, na minha sub-rede
resource "google_compute_address" "banco" {
  name         = "banco-pedidos"
  region       = "southamerica-east1"
  subnetwork   = google_compute_subnetwork.dados.id
  address_type = "INTERNAL"
}

resource "google_compute_forwarding_rule" "banco" {
  name                  = "banco-pedidos"
  region                = "southamerica-east1"
  network               = google_compute_network.loja.id
  ip_address            = google_compute_address.banco.id
  load_balancing_scheme = ""
  target                = google_sql_database_instance.pedidos.psc_service_attachment_link
}
```

## Um IP para as APIs do Google

O PSC também cria um endereço **seu** para as APIs, útil quando o escritório chega por VPN e quer um IP conhecido:

```hcl psc-apis.tf
resource "google_compute_global_address" "apis" {
  name         = "apis-google"
  purpose      = "PRIVATE_SERVICE_CONNECT"
  address_type = "INTERNAL"
  network      = google_compute_network.loja.id
  address      = "10.10.255.250"
}

resource "google_compute_global_forwarding_rule" "apis" {
  name                  = "apisgoogle"
  target                = "all-apis"
  network               = google_compute_network.loja.id
  ip_address            = google_compute_global_address.apis.id
  load_balancing_scheme = ""
}
```

## E o Private Services Access?

É o jeito mais antigo: você reserva uma faixa, e o Google liga a rede **dele** à sua por peering. Ainda é comum no Cloud SQL e funciona bem. A limitação é que a ligação **não é transitiva**: uma rede vizinha, ligada por peering à sua, não chega ao banco.

> [!atencao] O DNS é com você
>
> O endpoint é um número. Se a aplicação usa o nome, crie o registro na [zona privada](/conceitos/cloud-dns) correspondente. Em alguns serviços, isso já vem automático.

> [!dominio]
>
> Para oferecer o seu serviço a outros times ou clientes, ponha-o atrás de um balanceador interno e crie um `google_compute_service_attachment`. Você aprova cada consumidor, e nenhum deles enxerga a sua rede. É assim que muitas empresas de SaaS entregam acesso privado.
