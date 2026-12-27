> [!definicao]
>
> O **Application Load Balancer** entende **HTTP**. Ele lê o domínio, o caminho e os cabeçalhos de cada pedido e decide para qual serviço mandar.

> [!analogia] A recepção do hospital
>
> Você diz "consulta de olhos", e a recepção manda ao 3º andar. "Exame de sangue", ao 1º. Ela **ouve o que você quer** antes de indicar o caminho. O balanceador de rede é mais simples: só olha o número do prédio.

```animacao
recepcao-do-hospital-gcp
```

## As cinco peças

Quem vem de outras nuvens estranha: aqui o balanceador não é **um** recurso, são cinco encaixados.

**O caminho de um pedido**

```fluxo
Regra de encaminhamento: o IP e a porta 443
Proxy HTTPS: guarda o certificado e abre a criptografia
Mapa de URL: decide pelo domínio e pelo caminho
Serviço de back-end: regras de CDN, proteção e saúde
NEG ou grupo de VMs: quem responde
```

## Uma loja completa com Cloud Run

```hcl balanceador.tf
resource "google_compute_global_address" "site" {
  name = "loja-site"
}

# 1. quem responde: o serviço do Cloud Run
resource "google_compute_region_network_endpoint_group" "api" {
  name                  = "loja-api"
  region                = "southamerica-east1"
  network_endpoint_type = "SERVERLESS"

  cloud_run {
    service = google_cloud_run_v2_service.api.name
  }
}

# 2. as regras desse destino
resource "google_compute_backend_service" "api" {
  name                  = "loja-api"
  load_balancing_scheme = "EXTERNAL_MANAGED"
  protocol              = "HTTPS"
  security_policy       = google_compute_security_policy.loja.id

  backend {
    group = google_compute_region_network_endpoint_group.api.id
  }

  log_config {
    enable      = true
    sample_rate = 1.0
  }
}

# 3. arquivos estáticos vêm direto de um bucket, com CDN
resource "google_compute_backend_bucket" "estaticos" {
  name        = "loja-estaticos"
  bucket_name = google_storage_bucket.estaticos.name
  enable_cdn  = true
}

# 4. o mapa: /assets vai para o bucket, o resto para a API
resource "google_compute_url_map" "loja" {
  name            = "loja"
  default_service = google_compute_backend_service.api.id

  host_rule {
    hosts        = ["www.loja.example"]
    path_matcher = "loja"
  }

  path_matcher {
    name            = "loja"
    default_service = google_compute_backend_service.api.id

    path_rule {
      paths   = ["/assets/*"]
      service = google_compute_backend_bucket.estaticos.id
    }
  }
}

# 5. HTTPS e a porta de entrada
resource "google_compute_target_https_proxy" "loja" {
  name            = "loja"
  url_map         = google_compute_url_map.loja.id
  certificate_map = "//certificatemanager.googleapis.com/${google_certificate_manager_certificate_map.loja.id}"
}

resource "google_compute_global_forwarding_rule" "https" {
  name                  = "loja-https"
  load_balancing_scheme = "EXTERNAL_MANAGED"
  ip_address            = google_compute_global_address.site.id
  port_range            = "443"
  target                = google_compute_target_https_proxy.loja.id
}
```

O certificado está em [Certificate Manager](/conceitos/certificate-manager), e a proteção, em [Cloud Armor](/conceitos/cloud-armor).

## Mandar HTTP para HTTPS

```hcl redireciona.tf
resource "google_compute_url_map" "redireciona" {
  name = "loja-redireciona"

  default_url_redirect {
    https_redirect = true
    strip_query    = false
  }
}

resource "google_compute_target_http_proxy" "redireciona" {
  name    = "loja-redireciona"
  url_map = google_compute_url_map.redireciona.id
}

resource "google_compute_global_forwarding_rule" "http" {
  name                  = "loja-http"
  load_balancing_scheme = "EXTERNAL_MANAGED"
  ip_address            = google_compute_global_address.site.id
  port_range            = "80"
  target                = google_compute_target_http_proxy.redireciona.id
}
```

> [!atencao] A porta dos fundos
>
> O Cloud Run continua com o endereço `run.app` aberto. Quem o descobrir **pula** o balanceador e a proteção. No serviço, defina `ingress = "INGRESS_TRAFFIC_INTERNAL_LOAD_BALANCER"`.

> [!atencao] Acabou de criar e dá erro 404 ou 502?
>
> O balanceador global leva alguns minutos para se espalhar. O certificado só fica pronto **depois** que o DNS aponta para o IP. Espere até uma hora antes de procurar defeito.

> [!sim] Mande 5% para a versão nova
>
> O mapa de URL divide o tráfego por peso, com `weighted_backend_services`. Dá para soltar uma versão para poucos usuários sem tocar no DNS.
