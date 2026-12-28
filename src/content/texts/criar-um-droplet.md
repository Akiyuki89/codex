> [!definicao]
>
> **Criar um Droplet** é responder seis perguntas: onde, de qual imagem, de que tamanho, em qual rede, com qual chave e com que nome. O resto tem um padrão que serve.

> [!analogia] A ficha da pizzaria
>
> Pelo balcão, pelo telefone ou pelo aplicativo, a pizzaria anota **a mesma ficha**: tamanho, sabor, borda, endereço. Muda quem preenche. Se você pede toda sexta a mesma coisa, o aplicativo com “**repetir pedido**” ganha. É aí que entra o Terraform.

```animacao
ficha-da-pizzaria-digitalocean
```

## Pelo painel

1. **Create**, **Droplets**.
2. **Região**: perto do público. Aqui, `NYC3`.
3. **Rede VPC**: a padrão da região serve para começar.
4. **Imagem**: Ubuntu LTS.
5. **Tamanho**: *Basic*, 1 GB.
6. **Autenticação**: *SSH Key*, com a [sua chave](/conceitos/chaves-ssh-na-digitalocean) marcada.
7. Deixe o **monitoramento** ligado e marque **IPv6**.
8. Dê um nome que diga a função, como `web-1`, e crie.

Em cerca de um minuto aparece o endereço IP.

## Pelo doctl

```bash
CHAVE=$(doctl compute ssh-key list --format FingerPrint --no-header | head -n 1)

doctl compute droplet create web-1 \
  --region nyc3 \
  --image ubuntu-26-04-x64 \
  --size s-1vcpu-1gb \
  --ssh-keys "$CHAVE" \
  --enable-monitoring \
  --enable-ipv6 \
  --tag-names web \
  --wait

doctl compute droplet get web-1 --format Name,PublicIPv4,Status
doctl compute ssh web-1
```

## Pelo Terraform

```hcl droplet.tf
data "digitalocean_ssh_key" "minha" {
  name = "notebook-da-ana"
}

resource "digitalocean_droplet" "web" {
  name       = "web-1"
  region     = "nyc3"
  image      = "ubuntu-26-04-x64"
  size       = "s-1vcpu-1gb"
  monitoring = true
  ipv6       = true
  backups    = true
  ssh_keys   = [data.digitalocean_ssh_key.minha.id]
  tags       = ["web"]

  backup_policy {
    plan    = "weekly"
    weekday = "SUN"
    hour    = 8
  }
}

output "entrar" {
  value = "ssh root@${digitalocean_droplet.web.ipv4_address}"
}
```

A hora da política é em **UTC**: 8 significa 5 da manhã em Brasília. Os valores aceitos são 0, 4, 8, 12, 16 e 20.

## O que marcar já na criação

| Opção | Por quê |
| --- | --- |
| Monitoramento | Sem ele, não há gráfico de memória nem alerta de disco |
| IPv6 | Ligar depois exige mexer na rede e reiniciar |
| Tag | O [firewall](/conceitos/cloud-firewalls) pega o servidor assim que ele nasce |
| VPC certa | [Mudar de rede](/conceitos/vpc-na-digitalocean) depois envolve recriar |

> [!sim] Confira antes de seguir
>
> Entrou por SSH? O gráfico apareceu no painel? O servidor está no firewall? Três olhadas de um minuto poupam uma tarde.

> [!nao] Nome `ubuntu-s-1vcpu-1gb-nyc3-01`
>
> É a sugestão do painel, e não conta para que ele serve. Daqui a um ano, com quinze servidores, ninguém terá coragem de apagar nenhum.

> [!atencao] Apague pelo mesmo caminho que criou
>
> Criou pelo Terraform? Destrua com `terraform destroy`. Se apagar no painel, o próximo `apply` percebe a falta e **cria outro**, e a conta continua.
