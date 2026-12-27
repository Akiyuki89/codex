> [!definicao]
>
> O **Uptime** faz pedidos ao seu endereço de tempos em tempos, a partir de até quatro lugares do mundo. Se ninguém responder, se a resposta demorar ou se o certificado estiver perto de vencer, você recebe um aviso.

> [!analogia] Os amigos que testam a campainha
>
> De dentro de casa, a campainha parece ótima: você nunca a toca. Peça a **amigos de bairros diferentes** para tocarem de vez em quando. Se um não consegue chegar, talvez seja a rua dele. Se **nenhum** consegue, o problema é na sua porta.

```animacao
vizinhos-que-ligam-digitalocean
```

## Por que testar de fora

O gráfico do servidor pode estar lindo com o site fora do ar. O domínio venceu, o [DNS](/conceitos/dns-na-digitalocean) mudou, o [firewall](/conceitos/cloud-firewalls) fechou a porta, o certificado expirou. Nada disso aparece na CPU. Só quem vem de fora percebe.

## Criar

```hcl uptime.tf
resource "digitalocean_uptime_check" "site" {
  name    = "quiosque-saude"
  target  = "https://quiosque.example.com/saude"
  type    = "https"
  regions = ["us_east", "us_west", "eu_west"]
}

resource "digitalocean_uptime_alert" "caiu" {
  name     = "site-fora-do-ar"
  check_id = digitalocean_uptime_check.site.id
  type     = "down_global"
  period   = "2m"

  notifications {
    email = ["plantao@example.com"]
  }
}

resource "digitalocean_uptime_alert" "certificado" {
  name       = "certificado-vencendo"
  check_id   = digitalocean_uptime_check.site.id
  type       = "ssl_expiry"
  comparison = "less_than"
  threshold  = 14
  period     = "2m"

  notifications {
    email = ["plantao@example.com"]
  }
}
```

## Os quatro avisos

| Tipo | Avisa quando | Use |
| --- | --- | --- |
| `down_global` | Todas as regiões falham | Sempre, no canal urgente |
| `down` | Alguma região falha | No canal do time |
| `latency` | A resposta passa de tantos milissegundos | Com folga: a medida inclui a distância |
| `ssl_expiry` | Faltam tantos dias para o certificado vencer | Sempre, com 14 dias |

```bash
doctl monitoring uptime list
doctl monitoring uptime alert list ID_DO_TESTE
```

## Que endereço testar

- A página inicial pode vir pronta da [CDN](/conceitos/cdn-do-spaces) e continuar no ar com a API morta. Teste também a API.
- Uma rota como `/saude` que faz uma consulta curta no banco mostra se o conjunto funciona. Ela é diferente da rota que o balanceador usa: se o banco cair, você não quer que o balanceador tire **todas** as máquinas do ar.
- Também dá para testar um IP com `ping`. O serviço só usa IPv4.

## Limites e preço em 27/12/2026

O primeiro teste do mês é grátis; os outros custam US$ 1 cada. Cabem 100 testes por time e 5 alertas por teste. As regiões são leste e oeste dos Estados Unidos, Europa e leste da Ásia. Não há ponto na América do Sul: a demora medida é maior que a dos seus clientes no Brasil.

> [!atencao] Ele não segue o caminho do cliente
>
> O teste sabe se a página responde, e não se o botão de pagar funciona. Para o caminho inteiro, crie um teste automatizado que faça um pedido de mentira de hora em hora.

> [!sim] Aviso por outro caminho
>
> Se o e-mail do time usa o mesmo domínio e o mesmo DNS que caiu, o aviso não chega. Ponha também o Slack ou um endereço de outro provedor.
