> [!definicao]
>
> Todo Droplet comum recebe um **IP público**, o seu número na internet. O **IP reservado** (*reserved IP*) é um número que fica **com você**, e não com o servidor: dá para movê-lo para outro Droplet da mesma região. Até 2022 ele se chamava **Floating IP**.

> [!analogia] O número de telefone da pizzaria
>
> Se o número fosse do aparelho, trocar de aparelho faria todo cliente ligar para o vazio. Com o número **da pizzaria**, ela troca de aparelho e o cliente nem percebe. O IP reservado é o número da loja.

```animacao
numero-da-pizzaria-digitalocean
```

## Os endereços de um Droplet

| Endereço | Quem alcança | Muda? |
| --- | --- | --- |
| IPv4 público | O mundo | Só se o Droplet for destruído |
| IPv4 privado (`10.x`) | A sua VPC | Só com outro Droplet |
| IPv6 público | Quem tem IPv6 | Só se o Droplet for destruído |
| **IP reservado** | O mundo | Não: é seu até você devolver |

## Reservar e mover

```hcl ip.tf
resource "digitalocean_reserved_ip" "quiosque" {
  region = "nyc3"
}

resource "digitalocean_reserved_ip_assignment" "quiosque" {
  ip_address = digitalocean_reserved_ip.quiosque.ip_address
  droplet_id = digitalocean_droplet.web.id
}
```

Separar o endereço da ligação ajuda: trocar de servidor mexe só na segunda parte, e o número continua o mesmo.

```bash
doctl compute reserved-ip create --region nyc3
doctl compute reserved-ip-action assign 203.0.113.25 386734086
```

O Droplet mantém também o IP original. Os dois funcionam.

## Quanto custa

Preços de 27/12/2026.

| Item | Preço |
| --- | --- |
| IP público do Droplet | Incluído |
| IP reservado, em uso | Sem custo |
| IP reservado, parado | US$ 5 por mês |
| IPv6 | Sem custo |

## IPv6

O mundo ficou sem números IPv4 novos. O **IPv6** é o formato seguinte, bem maior, como `2001:db8::10`. Ele é opcional no Droplet:

```bash
doctl compute droplet create quiosque-web --region nyc3 --size s-1vcpu-2gb \
  --image ubuntu-26-04-x64 --ssh-keys 12345678 --enable-ipv6
```

Cada Droplet recebe 16 endereços. Se ativar, repita no firewall as regras para `::/0` e crie o registro `AAAA` no [DNS](/conceitos/dns-na-digitalocean). Imagem própria não aceita IPv6, e ele não funciona na rede privada.

## Limites do IP reservado

- Um por Droplet, e três por conta no começo.
- Só dentro da mesma região.
- Não vai para balanceador nem para nó do DOKS.
- E-mail por SMTP é bloqueado nele, e não há DNS reverso.

Empresas com faixa própria de IPv4 podem trazê-la para a DigitalOcean, no recurso **BYOIP** (*bring your own IP*), a partir de um `/24`.

> [!sim] Antes de um balanceador
>
> Para um servidor só, aponte o DNS para o IP reservado. Trocar de máquina vira uma ação de segundos, sem esperar o DNS se espalhar.

> [!nao] Chamar isso de alta disponibilidade
>
> O número não muda de servidor por conta própria. Sem um programa que perceba a queda e faça a troca, ele só ajuda na troca manual.

> [!atencao] O IP liberado a um parceiro
>
> Se um banco ou fornecedor só aceita chamadas de um endereço, cuidado: por padrão, o Droplet **sai** para a internet com o IP original, não com o reservado. Para ter um endereço de saída fixo em várias máquinas, use o [NAT gateway](/conceitos/droplets-privados-e-nat-gateway).
