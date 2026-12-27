> [!definicao]
>
> O **do-agent** é um programa que roda dentro do [Droplet](/conceitos/droplets) e envia medidas ao [Insights](/conceitos/digitalocean-insights). De fora, a DigitalOcean enxerga processador, rede e disco lido. Quanto da **memória** está ocupado e quanto **espaço** sobra, só dá para ver de dentro.

> [!analogia] O zelador que mora no prédio
>
> Da calçada, você vê luz acesa e gente entrando. Não vê se a caixa-d'água está no fim. Para isso há um **zelador que mora lá dentro** e liga para a administradora a cada minuto com os números. Ele olha os medidores, e não a sua correspondência.

```animacao
medir-de-dentro-digitalocean
```

## Pôr ao criar

```bash
doctl compute droplet create web-01 --region nyc3 \
  --size s-1vcpu-2gb --image ubuntu-26-04-x64 \
  --ssh-keys "$ID_DA_CHAVE" --enable-monitoring
```

```hcl droplet.tf
resource "digitalocean_droplet" "quiosque" {
  name       = "quiosque-01"
  region     = "nyc3"
  size       = "s-1vcpu-2gb"
  image      = "ubuntu-26-04-x64"
  vpc_uuid   = digitalocean_vpc.quiosque.id
  ssh_keys   = [data.digitalocean_ssh_key.minha.id]
  monitoring = true
}
```

Ponha `monitoring = true` em todo Droplet, desde o primeiro. Não custa nada.

## Pôr em um Droplet que já existe

Baixe o instalador, leia e só então rode:

```bash
curl -sSL https://repos.insights.digitalocean.com/install.sh -o /tmp/install.sh
less /tmp/install.sh
sudo bash /tmp/install.sh
systemctl status do-agent
```

Funciona em Ubuntu, Debian, Fedora, CentOS e parecidos. Os gráficos novos levam alguns minutos para aparecer.

## O que ele mostra

| Medida | O que quer dizer | Preocupe-se quando |
| --- | --- | --- |
| Memória | Quanto está em uso | Passa de 90% por muito tempo |
| Disco | Quanto espaço foi ocupado | Passa de 80% |
| Carga (load) | Quantas tarefas querem o processador | Fica acima do número de vCPUs |

A carga tem três números: média de 1, 5 e 15 minutos. Se o de 1 é alto e o de 15 é baixo, começou agora. O contrário indica que já está passando. O artigo sobre [CPU e load average](/conceitos/cpu-e-load-average) explica com calma.

## Se não aparece nada

1. O serviço está rodando? `systemctl status do-agent`.
2. O que ele reclama? `journalctl -u do-agent -n 50`.
3. O Droplet consegue sair para a internet na porta 443? Um [Cloud Firewall](/conceitos/cloud-firewalls) sem regra de saída bloqueia o agente. Em um [Droplet privado](/conceitos/droplets-privados-e-nat-gateway), falta o NAT.

> [!atencao] Desligar o agente cega os alertas
>
> Um alerta de memória em uma máquina sem agente não dispara: ele não recebe número nenhum. Depois de trocar um Droplet, confira se o novo aparece no gráfico.

> [!nao] Descobrir o disco cheio pelo cliente
>
> É a queda mais comum e mais evitável de um servidor sozinho. O registro cresce, o disco lota e o banco para. O alerta de disco em 80% dá dias de folga para resolver.
