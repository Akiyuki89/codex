> [!definicao]
>
> O **Network Load Balancer** distribui conexões **TCP e UDP** sem entender o conteúdo. Existem dois tipos: o **passthrough**, que só aponta o caminho, e o **proxy**, que fica no meio da conversa.

> [!analogia] Guarda de trânsito ou tradutor
>
> O **passthrough** é o guarda: aponta a rua e sai de cena, e o motorista vai sozinho. O **proxy** é o tradutor: todos falam com ele, e ele repete para o outro lado.
>
> Com o guarda, o servidor vê **quem** chegou. Com o tradutor, vê só o tradutor.

```animacao
guarda-ou-tradutor
```

## Lado a lado

| | Passthrough | Proxy |
| --- | --- | --- |
| Protocolos | TCP, **UDP** e outros | Só TCP |
| O servidor vê o IP do cliente | Sim | Não, a menos que use PROXY protocol |
| A resposta volta por ele | Não: vai direto ao cliente | Sim |
| Criptografia no balanceador | Não | Sim, no global |
| Alcance | Regional, na prática | Global ou regional |

A resposta direta tem nome: **direct server return**. Como o balanceador não carrega o tráfego de volta, ele não vira gargalo em vídeo e jogos.

## Um servidor de jogo em UDP

```hcl nlb.tf
resource "google_compute_region_health_check" "jogo" {
  name   = "jogo"
  region = "southamerica-east1"

  # a verificação é por TCP: não existe verificação de saúde em UDP
  tcp_health_check {
    port = 8080
  }
}

resource "google_compute_region_backend_service" "jogo" {
  name                  = "jogo"
  region                = "southamerica-east1"
  protocol              = "UDP"
  load_balancing_scheme = "EXTERNAL"
  health_checks         = [google_compute_region_health_check.jogo.id]

  # o mesmo jogador cai sempre no mesmo servidor
  session_affinity = "CLIENT_IP"

  backend {
    group          = google_compute_region_instance_group_manager.jogo.instance_group
    balancing_mode = "CONNECTION"
  }
}

resource "google_compute_forwarding_rule" "jogo" {
  name                  = "jogo"
  region                = "southamerica-east1"
  ip_protocol           = "UDP"
  ports                 = ["7777"]
  load_balancing_scheme = "EXTERNAL"
  backend_service       = google_compute_region_backend_service.jogo.id
}
```

Aqui `EXTERNAL` está certo: no passthrough, esse é o nome do esquema atual.

> [!atencao] O firewall precisa liberar o mundo
>
> No passthrough, o pacote chega com o IP **do cliente**, e não com o do balanceador. A regra de firewall tem de aceitar esses IPs na porta do jogo, além das faixas da verificação de saúde.

> [!atencao] O servidor recebe o pacote endereçado ao IP do balanceador
>
> As imagens do Google já aceitam. Em uma imagem própria, sem o agente do Google, a VM descarta o pacote, e nada funciona.

## Interno, para dentro da rede

O passthrough interno dá um IP fixo a um conjunto de máquinas: um cluster de banco, um proxy, um firewall de outro fabricante. Com `allow_global_access = true`, clientes de outras regiões também o alcançam.

```ramos
Qual dos dois?
UDP -> Passthrough
O servidor precisa do IP real do cliente -> Passthrough
Quero criptografia no balanceador ou um IP global -> Proxy
É HTTP -> Nenhum: use o Application Load Balancer
```
