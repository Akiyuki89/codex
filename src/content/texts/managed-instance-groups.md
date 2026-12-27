> [!definicao]
>
> Um **managed instance group** (MIG) é um conjunto de VMs **idênticas**, criadas a partir de um **modelo**. Você diz quantas quer, e ele garante que esse número exista e esteja saudável.

> [!analogia] A forma de gelo
>
> O **modelo** é a forma. O grupo olha a bandeja: pediram seis cubos, tem cinco? Faz mais um, igual. Um cubo trincou? Joga fora e faz outro. Ninguém **conserta** gelo.

```animacao
forma-de-gelo
```

## Gerenciado, não gerenciado, zonal, regional

| | Para |
| --- | --- |
| **Gerenciado regional** | O padrão: máquinas iguais em três zonas |
| **Gerenciado zonal** | Quando as máquinas precisam ficar perto umas das outras |
| **Não gerenciado** | Juntar VMs diferentes atrás de um balanceador. Não cura nem escala |

## O modelo e o grupo

```hcl mig.tf
resource "google_compute_region_instance_template" "web" {
  # prefixo, e não nome: o modelo é imutável, e cada mudança gera outro
  name_prefix  = "loja-web-"
  region       = "southamerica-east1"
  machine_type = "n4-standard-2"

  disk {
    source_image = "debian-cloud/debian-13"
    disk_type    = "hyperdisk-balanced"
    disk_size_gb = 20
    boot         = true
  }

  network_interface {
    subnetwork = google_compute_subnetwork.app.id
  }

  service_account {
    email  = google_service_account.vm.email
    scopes = ["cloud-platform"]
  }

  # veste a VM com o crachá que o firewall reconhece
  resource_manager_tags = {
    (google_tags_tag_key.camada.id) = google_tags_tag_value.web.id
  }

  metadata = {
    enable-oslogin = "TRUE"
    startup-script = file("${path.module}/instala.sh")
  }

  lifecycle {
    create_before_destroy = true
  }
}

# mais paciente que a do balanceador: esta DESTRÓI a máquina
resource "google_compute_health_check" "cura" {
  name                = "loja-web-cura"
  check_interval_sec  = 30
  timeout_sec         = 10
  unhealthy_threshold = 5

  http_health_check {
    port         = 8080
    request_path = "/saude"
  }
}

resource "google_compute_region_instance_group_manager" "web" {
  name               = "loja-web"
  region             = "southamerica-east1"
  base_instance_name = "loja-web"
  target_size        = 3

  version {
    instance_template = google_compute_region_instance_template.web.self_link
  }

  named_port {
    name = "http"
    port = 8080
  }

  auto_healing_policies {
    health_check      = google_compute_health_check.cura.id
    initial_delay_sec = 180 # tempo para a máquina ficar pronta
  }
}
```

## Duas verificações, dois trabalhos

| | Balanceador | Autohealing |
| --- | --- | --- |
| Falhou? | **Para de mandar** tráfego | **Destrói** e cria outra |
| Deve ser | Rápida: 30 segundos | Paciente: alguns minutos |
| Errar custa | Pouco | Muito: recria o grupo inteiro |

> [!nao] Usar a mesma verificação nos dois
>
> Uma lentidão de 40 segundos faria o grupo **apagar** máquinas que só estavam ocupadas. As novas chegam frias, a carga piora, e ele apaga mais.

> [!atencao] initial_delay_sec curto demais
>
> Se a máquina leva 4 minutos para instalar tudo e o prazo é de 60 segundos, ela é destruída antes de ficar pronta, para sempre. O sintoma é um grupo que nunca chega ao número pedido.

## Ligar ao balanceador

O campo `instance_group` do MIG entra no `backend` do [serviço de back-end](/conceitos/application-load-balancer-do-gcp). O nome da porta, `http`, precisa ser o mesmo do `port_name` de lá.

> [!dominio]
>
> Um grupo de VMs com **estado** também existe: a *stateful MIG* mantém nome, IP e disco de cada máquina. Serve para levar um banco próprio ou um sistema antigo com cura automática. Mas, se dá para guardar o estado fora, no Cloud SQL ou no Cloud Storage, a vida fica mais simples.
