> [!definicao]
>
> Um **autoscale pool** é um grupo de Droplets **iguais** que a DigitalOcean aumenta ou diminui sozinha, para manter o uso de processador ou memória perto da **meta** que você deu.

> [!analogia] Os caixas do supermercado
>
> Fila crescendo? O gerente abre **mais caixas**. Loja vazia? Fecha alguns, e deixa sempre **dois abertos**. Para isso funcionar, todo caixa precisa ser **igual**: qualquer atendente senta e trabalha. E ninguém guarda a própria carteira na gaveta do caixa.

```animacao
caixas-do-supermercado-digitalocean
```

## Como ele decide

Com 2 Droplets, meta de 80% de CPU e uso atual de 95%, a conta é:

```text
2 x (95 / 80) = 2,375  ->  arredonda para cima  ->  3 Droplets
```

Se houver meta de CPU **e** de memória, vale a que pedir mais máquinas. Entre uma mudança e outra, ele espera um tempo, o ***cooldown***, para não abrir e fechar caixa a cada minuto.

## Criar com balanceador

```hcl autoscale.tf
resource "digitalocean_droplet_autoscale" "web" {
  name = "web-pool"

  config {
    min_instances          = 2
    max_instances          = 6
    target_cpu_utilization = 0.6
    cooldown_minutes       = 5
  }

  droplet_template {
    region             = "nyc3"
    size               = "s-1vcpu-2gb"
    image              = "ubuntu-26-04-x64"
    vpc_uuid           = digitalocean_vpc.quiosque.id
    ssh_keys           = [data.digitalocean_ssh_key.minha.id]
    tags               = ["web"]
    user_data          = file("${path.module}/cloud-init.yaml")
    with_droplet_agent = true
  }
}

resource "digitalocean_loadbalancer" "web" {
  name        = "lb-web"
  region      = "nyc3"
  vpc_uuid    = digitalocean_vpc.quiosque.id
  droplet_tag = "web"

  forwarding_rule {
    entry_port      = 80
    entry_protocol  = "http"
    target_port     = 80
    target_protocol = "http"
  }

  healthcheck {
    port     = 80
    protocol = "http"
    path     = "/saude"
  }
}
```

A **tag** `web` faz a ligação: o Droplet nasce com ela, e o [balanceador](/conceitos/balanceadores-da-digitalocean) o encontra sozinho.

## O que muda no seu programa

| Antes, com um servidor | Agora |
| --- | --- |
| Sessão guardada na memória | [Valkey](/conceitos/valkey-na-digitalocean) ou banco |
| Foto enviada salva no disco | [Spaces](/conceitos/spaces) |
| Log em arquivo local | [Logs centralizados](/conceitos/logs-na-digitalocean) |
| Tarefa agendada no cron de cada um | Um lugar só, senão roda seis vezes |

## Limites

- Só entra com **chave SSH**, sem senha.
- O pool **não verifica a saúde** dos servidores. Quem faz isso é o balanceador, que para de mandar visitas ao doente. O doente continua lá, contando.
- Ao encolher, ele tira primeiro o **mais novo**. O servidor recebe um aviso de desligamento e tem 60 segundos para terminar.
- Mudou a receita? Ele cria todos os novos, espera o *cooldown* e só então apaga os velhos. Por um tempo, há o **dobro** de máquinas, e de custo.

> [!sim] Quando usar
>
> Aplicação sem estado, em Droplet, com movimento que varia. Se ela já está em contêiner, compare com a [escala do App Platform](/conceitos/escala-no-app-platform) e com o [DOKS](/conceitos/node-pools-no-doks).

> [!nao] Escalar o banco assim
>
> Dois bancos vazios iguais não dividem o mesmo dado. Banco cresce com [réplicas](/conceitos/standby-e-replicas-na-digitalocean) e máquina maior.

> [!atencao] Nascer leva tempo
>
> Entre a fila crescer e o caixa novo atender, passam o boot e o cloud-init. Instalar tudo nessa hora demora. Faça um [snapshot](/conceitos/snapshots-na-digitalocean) com os programas prontos, use-o como imagem e baixe um pouco a meta de CPU, para começar antes do aperto.
