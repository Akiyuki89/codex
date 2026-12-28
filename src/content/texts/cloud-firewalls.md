> [!definicao]
>
> O **Cloud Firewall** é um **filtro na rede**, na frente dos seus Droplets. Ele só deixa passar o que uma **regra** permite. O resto é barrado antes de chegar ao servidor. Não custa nada.

> [!analogia] O porteiro com a lista
>
> Na festa, o **porteiro** fica no portão, não na sala. Quem está na lista entra. Quem não está vai embora sem nem ver a casa. O [firewall do Linux](/conceitos/firewall-no-linux) é diferente: é a tranca da porta da sala, já dentro do terreno.

```animacao
porteiro-com-a-lista-digitalocean
```

## Como uma regra é escrita

| Parte | Pergunta | Exemplo |
| --- | --- | --- |
| **Direção** | Entrando ou saindo? | entrada |
| **Protocolo** | Que tipo de conversa? | `tcp` |
| **Porta** | Em qual porta? | `443` |
| **Origem** | Vindo de quem? | todos, um IP, uma tag, um balanceador |

A resposta de uma conversa permitida volta sozinha. Por isso ele é chamado de **stateful**: ele se lembra de quem deixou entrar.

## Um firewall para o servidor web

```hcl firewall.tf
resource "digitalocean_firewall" "web" {
  name = "fw-web"
  tags = ["web"]

  inbound_rule {
    protocol         = "tcp"
    port_range       = "80"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "443"
    source_addresses = ["0.0.0.0/0", "::/0"]
  }

  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = ["198.51.100.7/32"]
  }

  outbound_rule {
    protocol              = "tcp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }

  outbound_rule {
    protocol              = "udp"
    port_range            = "1-65535"
    destination_addresses = ["0.0.0.0/0", "::/0"]
  }
}
```

`0.0.0.0/0` quer dizer “qualquer endereço IPv4” e `::/0`, “qualquer IPv6”. `198.51.100.7/32` é um endereço só: o seu.

## Aplicar por tag

A **tag** é uma etiqueta. O firewall acima vale para todo Droplet com a etiqueta `web`, inclusive os que ainda vão nascer. Sem tag, você pode indicar no máximo 10 Droplets, um por um.

```bash
doctl compute tag create web
doctl compute droplet tag quiosque-web --tag-name web
doctl compute firewall list
```

## Separe por papel

| Firewall | Quem entra |
| --- | --- |
| `fw-web` | O mundo em 80 e 443 |
| `fw-admin` | O seu IP em 22 |
| `fw-interno` | A tag `web` na porta 3000 da tag `api` |

Um Droplet pode ter vários firewalls, e as permissões se somam. Também dá para criar regra de **negar** (*deny*), útil contra um endereço abusivo. Quando as duas combinam, negar vence.

## Limites

- Até 50 regras, 10 Droplets indicados por nome e 5 tags em cada firewall.
- Não se aplica a **balanceador**: ele tem as próprias regras de permitir e negar.
- Não gera **registro** do que barrou.
- Regra nova não derruba conexão que já estava aberta.
- Banco gerenciado tem outra lista, a de [fontes confiáveis](/conceitos/conectar-ao-banco-na-digitalocean).

> [!sim] O porteiro e a tranca
>
> Use o Cloud Firewall como barreira principal e deixe o `ufw` como segunda. Atenção ao Docker, que publica portas por cima do `ufw`: o Cloud Firewall barra mesmo assim, porque está fora do servidor.

> [!nao] Abrir a porta do banco para o mundo
>
> Portas como 5432, 3306, 6379 e 27017 abertas são encontradas por robôs em pouco tempo. Banco fala só pela rede interna.

> [!atencao] Você se trancou para fora
>
> Se o seu IP de casa mudar, a regra do SSH deixa de valer. Troque o IP na regra pelo painel ou com o `doctl`, que falam com a API e não dependem do SSH. O Droplet Console também entra pela porta 22, então precisa de liberação própria.
