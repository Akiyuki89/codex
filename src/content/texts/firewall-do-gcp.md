> [!definicao]
>
> O **Cloud NGFW** é o firewall da VPC. Ele confere cada conexão que entra ou sai de uma máquina e decide se ela passa, de acordo com regras em ordem de prioridade.

> [!analogia] A lista na portaria
>
> O porteiro segue uma **lista numerada**. Lê de cima para baixo e obedece à **primeira linha** que combina com o visitante. Ninguém na lista? Não entra.
>
> E ele tem memória: se você saiu para buscar uma pizza, o entregador que voltou com você passa.

```animacao
lista-da-portaria
```

## O que já vem valendo

| Direção | Sem nenhuma regra |
| --- | --- |
| Entrada | **Negada** |
| Saída | **Permitida** |

São as regras implícitas. Elas ficam no fim da lista e não podem ser apagadas, só vencidas por uma regra sua.

## Dois jeitos de escrever

| | Regras da VPC (antigas) | Políticas de firewall |
| --- | --- | --- |
| Alvo por | Network tag ou conta de serviço | **Secure tag** ou conta de serviço |
| Agrupa regras | Não | Sim, em uma política |
| Bloqueia por país, nome de domínio ou lista de ameaças | Não | Sim |
| Vale para vários projetos | Não | Sim, na versão hierárquica |

Projeto novo? Comece com as **políticas**. As regras antigas continuam funcionando.

## A política da Loja

```hcl firewall.tf
resource "google_compute_network_firewall_policy" "loja" {
  name        = "loja-prod"
  description = "Regras da rede de producao"
}

resource "google_compute_network_firewall_policy_association" "loja" {
  name              = "loja-prod"
  firewall_policy   = google_compute_network_firewall_policy.loja.id
  attachment_target = google_compute_network.loja.id
}

# o crachá "web": só quem tem permissão na tag consegue usá-lo
resource "google_tags_tag_key" "camada" {
  parent      = "projects/loja-prod"
  short_name  = "camada"
  description = "Camada da aplicacao, usada no firewall"
  purpose     = "GCE_FIREWALL"

  purpose_data = {
    network = "loja-prod/loja-vpc"
  }
}

resource "google_tags_tag_value" "web" {
  parent     = google_tags_tag_key.camada.id
  short_name = "web"
}

# o balanceador e as verificações de saúde chegam na porta 8080
resource "google_compute_network_firewall_policy_rule" "balanceador" {
  firewall_policy = google_compute_network_firewall_policy.loja.name
  rule_name       = "balanceador-para-web"
  priority        = 1000
  direction       = "INGRESS"
  action          = "allow"
  enable_logging  = true

  match {
    src_ip_ranges = ["35.191.0.0/16", "130.211.0.0/22"]
    layer4_configs {
      ip_protocol = "tcp"
      ports       = ["8080"]
    }
  }

  target_secure_tags {
    name = google_tags_tag_value.web.id
  }
}

# SSH só pelo túnel do Identity-Aware Proxy
resource "google_compute_network_firewall_policy_rule" "ssh_iap" {
  firewall_policy = google_compute_network_firewall_policy.loja.name
  rule_name       = "ssh-pelo-iap"
  priority        = 1100
  direction       = "INGRESS"
  action          = "allow"

  match {
    src_ip_ranges = ["35.235.240.0/20"]
    layer4_configs {
      ip_protocol = "tcp"
      ports       = ["22"]
    }
  }
}
```

## Faixas que você vai usar sempre

| Faixa | De quem é |
| --- | --- |
| `35.191.0.0/16` e `130.211.0.0/22` | Verificações de saúde e balanceadores globais |
| `35.235.240.0/20` | Túnel do Identity-Aware Proxy |
| `169.254.169.254` | Servidor de metadados, sempre liberado |

> [!atencao] Esqueceu a faixa das verificações de saúde?
>
> O balanceador acha que todas as máquinas estão mortas e devolve erro 502 ou 503. É a causa número um de "criei tudo e não funciona".

## A ordem

**Quem é conferido primeiro**

```fluxo
Política da organização
Política da pasta
Regras da VPC
Política global da rede
Política regional da rede
Regra implícita
```

Uma política hierárquica pode **decidir** ou dizer `goto_next`, que passa a decisão adiante. Assim a empresa proíbe RDP vindo da internet em todos os projetos, e cada time cuida do resto.

> [!nao] Liberar 0.0.0.0/0 na porta 22 "só hoje"
>
> Robôs acham a porta aberta em minutos. Use o [túnel do IAP](/conceitos/ssh-e-os-login), que não precisa de IP externo.

> [!dominio]
>
> A porta 25 de saída é bloqueada por padrão para endereços externos, por causa de spam, e regra nenhuma a libera. Para e-mail, use um serviço de envio pela porta 587 ou 465, ou por API.
