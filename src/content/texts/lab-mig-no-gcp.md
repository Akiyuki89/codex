> [!definicao]
>
> Você vai criar um **grupo gerenciado** em três zonas, com um **balanceador** na frente, e depois matar uma máquina, travar um programa, gerar carga e trocar a versão, medindo cada coisa.

> [!analogia] O time de reservas
>
> O técnico não joga: ele olha. Alguém **se machucou**? Entra o reserva. O jogo **apertou**? Entram mais. O uniforme mudou? Troca-se **um por vez**, sem parar a partida.

> [!nao] Ele cria recursos pagos
>
> Três máquinas pequenas e um balanceador: cerca de US$ 0,12 por hora. **Destrua no fim.**

```animacao
time-de-reservas
```

## 1. O programa

Um servidor minúsculo, com duas portas de teste: `/trava` finge um defeito e `/gasta` ocupa o processador.

```arvore
lab/
├── main.tf
├── maquinas.tf
├── entrada.tf
└── inicio.sh
```

```bash inicio.sh
#!/bin/bash
# roda a cada início da máquina: precisa poder repetir
set -euo pipefail

cat > /opt/loja.py <<'PY'
import os, socket, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSAO = os.environ.get("VERSAO", "v1")
saudavel = True


class Loja(BaseHTTPRequestHandler):
    def do_GET(self):
        global saudavel
        codigo, texto = 200, f"{VERSAO} {socket.gethostname()}\n"
        if self.path == "/saude":
            codigo, texto = (200, "ok\n") if saudavel else (500, "travado\n")
        elif self.path == "/trava":
            saudavel = False
        elif self.path == "/gasta":
            fim = time.process_time() + 0.2
            while time.process_time() < fim:
                pass
        corpo = texto.encode()
        self.send_response(codigo)
        self.send_header("Content-Length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def log_message(self, *args):
        pass


ThreadingHTTPServer(("", 8080), Loja).serve_forever()
PY

cat > /etc/systemd/system/loja.service <<UNIDADE
[Service]
Environment=VERSAO=${versao}
ExecStart=/usr/bin/python3 /opt/loja.py
Restart=always
DynamicUser=yes

[Install]
WantedBy=multi-user.target
UNIDADE

systemctl daemon-reload
systemctl enable loja
systemctl restart loja
```

O `${versao}` é preenchido pelo Terraform, com `templatefile`.

## 2. As máquinas

```hcl main.tf
terraform {
  required_version = ">= 1.11"
  required_providers {
    google = {
      source  = "hashicorp/google"
      version = "~> 8.12"
    }
  }
}

variable "projeto" {
  type = string
}

variable "versao" {
  type    = string
  default = "v1"
}

provider "google" {
  project = var.projeto
  region  = "southamerica-east1"
}

resource "google_project_service" "compute" {
  service            = "compute.googleapis.com"
  disable_on_destroy = false
}

output "endereco" {
  value = "http://${google_compute_global_address.lab.address}"
}
```

```hcl maquinas.tf
resource "google_compute_network" "lab" {
  name                    = "lab-mig"
  auto_create_subnetworks = false
  depends_on              = [google_project_service.compute]
}

resource "google_compute_subnetwork" "lab" {
  name          = "lab-mig"
  network       = google_compute_network.lab.id
  ip_cidr_range = "10.60.0.0/24"
}

resource "google_compute_firewall" "balanceador" {
  name          = "lab-mig-balanceador"
  network       = google_compute_network.lab.id
  source_ranges = ["35.191.0.0/16", "130.211.0.0/22"]
  target_tags   = ["lab-mig"]
  allow {
    protocol = "tcp"
    ports    = ["8080"]
  }
}

resource "google_service_account" "vm" {
  account_id   = "lab-mig"
  display_name = "VMs do laboratorio"
}

resource "google_compute_region_instance_template" "lab" {
  name_prefix  = "lab-mig-"
  machine_type = "e2-small"
  tags         = ["lab-mig"]

  disk {
    source_image = "debian-cloud/debian-13"
    disk_size_gb = 10
    boot         = true
  }

  network_interface {
    subnetwork = google_compute_subnetwork.lab.id # sem IP público
  }

  metadata_startup_script = templatefile("${path.module}/inicio.sh", { versao = var.versao })

  service_account {
    email  = google_service_account.vm.email
    scopes = ["cloud-platform"]
  }

  lifecycle {
    create_before_destroy = true
  }
}

resource "google_compute_health_check" "lab" {
  name                = "lab-mig"
  check_interval_sec  = 5
  timeout_sec         = 3
  unhealthy_threshold = 3
  http_health_check {
    port         = 8080
    request_path = "/saude"
  }
}

resource "google_compute_region_instance_group_manager" "lab" {
  name               = "lab-mig"
  base_instance_name = "loja"

  version {
    instance_template = google_compute_region_instance_template.lab.id
  }

  named_port {
    name = "web"
    port = 8080
  }

  auto_healing_policies {
    health_check      = google_compute_health_check.lab.id
    initial_delay_sec = 90
  }

  update_policy {
    type                  = "PROACTIVE"
    minimal_action        = "REPLACE"
    max_surge_fixed       = 3 # uma a mais por zona
    max_unavailable_fixed = 0
  }
}

resource "google_compute_region_autoscaler" "lab" {
  name   = "lab-mig"
  target = google_compute_region_instance_group_manager.lab.id
  autoscaling_policy {
    min_replicas    = 3
    max_replicas    = 6
    cooldown_period = 60
    cpu_utilization {
      target = 0.5
    }
  }
}
```

> [!atencao] Sem NAT, de propósito
>
> A imagem já traz o Python, e o programa vai no próprio molde. A máquina **não precisa de internet** para nascer. Quanto menos ela baixa no início, mais rápido entra e menos coisas podem falhar.

## 3. A entrada

```hcl entrada.tf
resource "google_compute_global_address" "lab" {
  name       = "lab-mig"
  depends_on = [google_project_service.compute]
}

resource "google_compute_backend_service" "lab" {
  name                  = "lab-mig"
  load_balancing_scheme = "EXTERNAL_MANAGED"
  protocol              = "HTTP"
  port_name             = "web"
  health_checks         = [google_compute_health_check.lab.id]
  timeout_sec           = 10

  connection_draining_timeout_sec = 30

  backend {
    group           = google_compute_region_instance_group_manager.lab.instance_group
    balancing_mode  = "UTILIZATION"
    capacity_scaler = 1.0
  }
}

resource "google_compute_url_map" "lab" {
  name            = "lab-mig"
  default_service = google_compute_backend_service.lab.id
}

resource "google_compute_target_http_proxy" "lab" {
  name    = "lab-mig"
  url_map = google_compute_url_map.lab.id
}

resource "google_compute_global_forwarding_rule" "lab" {
  name                  = "lab-mig"
  load_balancing_scheme = "EXTERNAL_MANAGED"
  ip_address            = google_compute_global_address.lab.id
  port_range            = "80"
  target                = google_compute_target_http_proxy.lab.id
}
```

HTTP puro serve só para o laboratório. Com um domínio, use HTTPS e o [Certificate Manager](/conceitos/certificate-manager).

```bash
terraform init && terraform apply -var=projeto=TROQUE
URL=$(terraform output -raw endereco)

# o balanceador leva alguns minutos para responder no mundo todo
until curl -sf "$URL/saude"; do sleep 10; done
for i in $(seq 9); do curl -s "$URL/"; done
```

Os nomes das três máquinas devem se alternar.

## 4. Quebrar

Deixe este laço rodando em **outra janela**. Ele mostra só as falhas:

```bash
while true; do
  c=$(curl -s -o /dev/null -m 3 -w '%{http_code}' "$URL/")
  [ "$c" = 200 ] || echo "$(date +%T) $c"
  sleep 0.2
done
```

| Prova | Como | O que olhar |
| --- | --- | --- |
| **Matar uma** | `gcloud compute instances delete` em uma delas | Em quanto tempo nasce outra? |
| **Travar o programa** | `curl $URL/trava` | Ela sai do balanceador em segundos, e só depois é refeita |
| **Apertar** | Vários `curl $URL/gasta` ao mesmo tempo | O grupo sobe até 6? |
| **Trocar a versão** | `terraform apply -var=projeto=TROQUE -var=versao=v2` | `v1` e `v2` convivem. Alguma falha? |

```bash
# apertar por cinco minutos, com 20 pedidos ao mesmo tempo
timeout 300 sh -c 'seq 1000000 | xargs -P 20 -I{} curl -s -o /dev/null "$0/gasta"' "$URL"

# acompanhar
watch gcloud compute instance-groups managed list-instances lab-mig --region=southamerica-east1
```

> [!atencao] Encolher demora de propósito
>
> Depois da carga, o grupo espera cerca de **dez minutos** antes de diminuir. É para não desligar máquinas entre duas ondas.

## 5. Anote

- Entre `delete` e a máquina nova recebendo pedidos: ___ segundos
- Falhas vistas pelo laço ao travar o programa: ___
- Falhas durante a troca de versão: ___

## 6. Desafios

- [ ] Uma [verificação de fora](/conceitos/cloud-monitoring) em `/saude`, com alerta
- [ ] Trocar a versão com *canary*: uma parte do grupo com `v2`, usando dois blocos `version`
- [ ] Reduzir as falhas do `/trava` mexendo no intervalo do teste de saúde

## 7. Limpar

```bash
terraform destroy -var=projeto=TROQUE
```

> [!dominio]
>
> Travar e morrer são coisas diferentes. A máquina morta some da lista na hora. O programa **travado** continua com a porta aberta, e só o teste de saúde percebe, depois de `intervalo × tentativas`. Quinze segundos de falhas, neste desenho. Todo ajuste aqui é uma troca: mais rápido para perceber, mais fácil de errar.
