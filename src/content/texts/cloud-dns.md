> [!definicao]
>
> O **Cloud DNS** traduz nomes, como `loja.example`, em endereços IP. Ele serve tanto para a **internet** quanto para os nomes **internos** da sua rede.

> [!analogia] A agenda do celular
>
> Você liga para "Mãe", não para um número. Se ela troca de número, muda **um** contato, e você continua ligando para "Mãe".
>
> A zona pública é a lista telefônica da cidade. A zona privada é a agenda da família: "Tia Lu" só faz sentido em casa.

```animacao
agenda-de-dentro-e-de-fora
```

## Os tipos de zona

| Zona | Quem recebe a resposta | Para |
| --- | --- | --- |
| **Pública** | O mundo | O seu site |
| **Privada** | As VPCs que você listar | `banco.interno.loja` |
| **Encaminhamento** | Pergunta a outro servidor | Nomes que o DNS do escritório conhece |
| **Peering** | Pergunta ao DNS de outra VPC | Centralizar nomes em uma rede só |

## Um site público

```hcl dns.tf
resource "google_dns_managed_zone" "publica" {
  name        = "loja-example"
  dns_name    = "loja.example."
  description = "Dominio publico da Loja"

  # assina as respostas, para ninguém falsificar
  dnssec_config {
    state = "on"
  }
}

resource "google_dns_record_set" "site" {
  managed_zone = google_dns_managed_zone.publica.name
  name         = "www.${google_dns_managed_zone.publica.dns_name}"
  type         = "A"
  ttl          = 300
  rrdatas      = [google_compute_global_address.site.address]
}

output "servidores_de_nome" {
  value = google_dns_managed_zone.publica.name_servers
}
```

> [!atencao] O ponto no final
>
> Em DNS, o nome completo termina com ponto: `loja.example.`. Sem ele, o Terraform recusa.

> [!atencao] A zona existe, e o site não abre
>
> Falta avisar o **registrador**, onde o domínio foi comprado. Copie os quatro servidores que saem em `servidores_de_nome` e coloque lá. Se ligou o DNSSEC, cadastre também o registro DS.

## Nomes internos

```hcl dns-privado.tf
resource "google_dns_managed_zone" "interna" {
  name       = "loja-interna"
  dns_name   = "interno.loja."
  visibility = "private"

  private_visibility_config {
    networks {
      network_url = google_compute_network.loja.id
    }
  }
}

resource "google_dns_record_set" "banco" {
  managed_zone = google_dns_managed_zone.interna.name
  name         = "banco.${google_dns_managed_zone.interna.dns_name}"
  type         = "A"
  ttl          = 60
  rrdatas      = ["10.10.64.9"]
}
```

A aplicação usa `banco.interno.loja`. No dia em que o banco mudar de endereço, muda **um** registro, e nenhuma aplicação.

## Escritório e nuvem se entendendo

```ramos
Quem precisa resolver o nome de quem?
A nuvem, nomes do escritório -> Zona de encaminhamento para o DNS da matriz
O escritório, nomes da nuvem -> Política de servidor de entrada
Uma VPC, nomes de outra VPC -> Zona de peering de DNS
```

As consultas que saem do Google chegam ao DNS do escritório vindas de `35.199.192.0/19`. Libere essa faixa no firewall de lá **e** ensine o roteador a devolver a resposta pelo túnel.

> [!dominio]
>
> O mesmo nome pode existir na zona pública e na privada, com respostas diferentes. Isso se chama **split-horizon**. De dentro da rede, a privada ganha. Cuidado: se a privada existe e **não** tem o registro pedido, a resposta é "não existe", e não a resposta pública.

> [!sim] Mudança de endereço sem susto
>
> Um dia antes, baixe o TTL para 60 segundos. Mude o registro. Quando estiver tranquilo, suba o TTL de volta.
