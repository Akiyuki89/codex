> [!definicao]
>
> Um **balanceador de carga** (*load balancer*) recebe as visitas em **um endereço** e as **reparte** entre vários servidores. Ele testa cada um o tempo todo e para de mandar gente para quem não responde.

> [!analogia] O recepcionista do banco
>
> Na entrada há uma pessoa que olha os guichês e diz: “pode ir no 3”. Se o caixa 2 passou mal, ela não manda mais ninguém para lá, e o cliente nem fica sabendo. Um guichê novo abriu? Ela já inclui na conta.

```animacao
recepcionista-dos-guiches-digitalocean
```

## Os tipos

| Tipo | Distribui | Preço, em 27/12/2026 |
| --- | --- | --- |
| **Regional HTTP** | HTTP, HTTPS, HTTP/2 e HTTP/3, na região | US$ 12 por nó ao mês |
| **Regional de rede** (NLB) | TCP e UDP, sem abrir o conteúdo | US$ 15 por nó ao mês |
| **Global** | Entre regiões, e manda à mais próxima | A partir de US$ 15 ao mês |

O regional também pode ser **interno**: sem endereço público, só para a VPC.

**Nó** é cada máquina que faz o trabalho. Um nó aguenta até 10.000 pedidos por segundo. Com dois ou mais, a queda de um não derruba o balanceador.

## Criar

```hcl lb.tf
resource "digitalocean_loadbalancer" "publico" {
  name                   = "lb-quiosque"
  region                 = "nyc3"
  size_unit              = 2
  vpc_uuid               = digitalocean_vpc.quiosque.id
  droplet_tag            = "web"
  redirect_http_to_https = true

  forwarding_rule {
    entry_port       = 443
    entry_protocol   = "https"
    target_port      = 80
    target_protocol  = "http"
    certificate_name = digitalocean_certificate.quiosque.name
  }

  healthcheck {
    protocol                 = "http"
    port                     = 80
    path                     = "/saude"
    check_interval_seconds   = 10
    response_timeout_seconds = 5
    unhealthy_threshold      = 3
    healthy_threshold        = 5
  }
}
```

- `size_unit` é o número de nós.
- `droplet_tag` acha os servidores pela etiqueta. Por nome, o limite é 10.
- `forwarding_rule` diz: o que chega na 443 vai para a 80 do servidor.

## O teste de saúde

A cada 10 segundos ele visita `/saude`. Três falhas seguidas, e o servidor sai da roda. Cinco acertos, e ele volta. Uma boa rota de saúde responde rápido e diz se **aquele** servidor consegue trabalhar.

## O que o seu programa precisa saber

| Situação | Solução |
| --- | --- |
| O IP do visitante virou o do balanceador | Leia o cabeçalho `X-Forwarded-For` |
| A pessoa cai em um servidor diferente a cada clique | Guarde a sessão no [Valkey](/conceitos/valkey-na-digitalocean) |
| Preciso que ela volte sempre ao mesmo | *Sticky sessions*, por cookie |

## Limites

- **Não roteia por caminho**, cabeçalho ou cookie. `/api` para um lado e `/loja` para outro é trabalho do [Nginx](/conceitos/nginx-como-proxy-reverso), do App Platform ou da [Gateway API](/conceitos/gateway-api) no Kubernetes.
- Não aceita IP reservado nem Cloud Firewall. O `firewall` dele é um bloco próprio, com `allow` e `deny`.
- Não muda de VPC depois de criado.
- TLS só 1.2 e 1.3.

> [!sim] Feche a porta dos fundos
>
> Com o balanceador na frente, os Droplets não precisam aceitar visita do mundo. No firewall deles, troque `source_addresses` por `source_load_balancer_uids`.

> [!nao] Teste de saúde que consulta o banco
>
> Se o banco ficar lento, todos os servidores falham juntos, e o balanceador tira todos da roda. Uma lentidão vira queda total.

> [!atencao] Balanceador com um servidor atrás
>
> Ele não cria disponibilidade sozinho. Com um guichê só, o recepcionista apenas informa que está fechado. São no mínimo dois servidores e, de preferência, dois nós.
