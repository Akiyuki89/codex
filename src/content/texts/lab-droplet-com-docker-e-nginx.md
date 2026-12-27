> [!definicao]
>
> Aqui você cria um [Droplet](/conceitos/droplets) que **já nasce configurado**: usuário sem senha, firewall, Docker, Nginx. Depois põe uma aplicação em contêiner e liga o HTTPS. É a base de quase todo sistema pequeno hospedado em um servidor só.

## O que você vai montar

**O caminho de uma visita**

```fluxo
Visitante | https, porta 443
Cloud Firewall | só 22, 80 e 443
Nginx | cuida do certificado
Contêiner | ouve em 127.0.0.1:8080
```

```arvore
quiosque-vps/
  versoes.tf
  main.tf
  cloud-init.yaml
  servidor/
    compose.yaml
    quiosque.conf
```

## 1. A infraestrutura

```hcl versoes.tf
terraform {
  required_version = ">= 1.9"

  required_providers {
    digitalocean = {
      source  = "digitalocean/digitalocean"
      version = "~> 2.115"
    }
  }
}

provider "digitalocean" {}

variable "meu_ip" {
  type        = string
  description = "Seu endereço, para liberar o SSH. Exemplo: 198.51.100.7/32"
}

variable "nome_da_chave" {
  type    = string
  default = "notebook"
}
```

```hcl main.tf
data "digitalocean_ssh_key" "acesso" {
  name = var.nome_da_chave
}

resource "digitalocean_vpc" "lab" {
  name     = "lab-vps"
  region   = "nyc3"
  ip_range = "10.30.0.0/24"
}

resource "digitalocean_droplet" "servidor" {
  name       = "lab-vps"
  region     = "nyc3"
  size       = "s-1vcpu-2gb"
  image      = "ubuntu-26-04-x64"
  vpc_uuid   = digitalocean_vpc.lab.id
  ssh_keys   = [data.digitalocean_ssh_key.acesso.id]
  monitoring = true
  tags       = ["lab-vps"]
  user_data  = file("${path.module}/cloud-init.yaml")
}

resource "digitalocean_firewall" "servidor" {
  name        = "lab-vps"
  droplet_ids = [digitalocean_droplet.servidor.id]

  inbound_rule {
    protocol         = "tcp"
    port_range       = "22"
    source_addresses = [var.meu_ip]
  }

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

output "ip" {
  value = digitalocean_droplet.servidor.ipv4_address
}
```

## 2. A receita da primeira partida

```yaml cloud-init.yaml
#cloud-config
package_update: true
packages:
  - docker.io
  - docker-compose-v2
  - nginx
  - certbot
  - python3-certbot-nginx
  - unattended-upgrades

users:
  - name: ana
    groups: [sudo, docker]
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "ssh-ed25519 AAAA...troque-pela-sua ana@notebook"

write_files:
  - path: /etc/ssh/sshd_config.d/10-seguro.conf
    permissions: "0644"
    content: |
      PasswordAuthentication no
      PermitRootLogin no

runcmd:
  - systemctl restart ssh
  - systemctl enable --now docker nginx
  - install -d -o ana -g ana /srv/quiosque
```

Ponha a sua chave pública, a do arquivo `.pub`. Se errar aqui, você não entra, porque o acesso de `root` fica fechado. A saída seria destruir e criar de novo, o que neste laboratório custa dois minutos.

## 3. Criar

```bash
read -rs DIGITALOCEAN_TOKEN && export DIGITALOCEAN_TOKEN
export TF_VAR_meu_ip="198.51.100.7/32"
terraform init
terraform plan
terraform apply
ssh ana@"$(terraform output -raw ip)" cloud-init status --wait
```

O último comando espera a receita terminar. Só siga quando ele disser que acabou.

## 4. A aplicação

```yaml servidor/compose.yaml
services:
  site:
    image: nginx:1.29-alpine
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:80"
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://127.0.0.1/"]
      interval: 10s
      timeout: 3s
      retries: 3
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
```

O pedaço mais importante é `127.0.0.1:` na porta. Sem ele, o Docker abre a 8080 para fora, passando por cima do `ufw`. A imagem `nginx` faz o papel da sua aplicação: depois, troque pela sua.

O bloco `logging` impede que os registros encham o disco.

## 5. O Nginx da frente

```nginx servidor/quiosque.conf
server {
    listen 80;
    listen [::]:80;
    server_name quiosque.example.com;

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 60s;
    }
}
```

```bash
ip="$(terraform output -raw ip)"
scp servidor/* ana@"$ip":/srv/quiosque/
ssh ana@"$ip"

# dentro do Droplet
cd /srv/quiosque
docker compose up -d --wait
curl -I http://127.0.0.1:8080
sudo cp quiosque.conf /etc/nginx/sites-available/quiosque
sudo ln -s /etc/nginx/sites-available/quiosque /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Do seu computador, `curl -I http://IP_DO_DROPLET` deve responder `200`.

## 6. HTTPS

Aponte o [DNS](/conceitos/dns-na-digitalocean) do seu domínio para o IP e espere `dig +short` mostrar o endereço certo. Depois:

```bash
sudo certbot --nginx -d quiosque.example.com
sudo certbot renew --dry-run
```

O segundo comando testa a renovação automática sem gastar um certificado.

## 7. Provas

- [ ] De fora, `nc -zv IP_DO_DROPLET 8080` **não** conecta.
- [ ] Entrar com `ssh root@IP_DO_DROPLET` é recusado.
- [ ] Depois de `sudo reboot`, o site volta sozinho.
- [ ] O gráfico de memória aparece no painel.

## Limpar

```bash
terraform destroy
```

Se criou o registro de DNS à mão, apague-o também. Um nome apontando para um IP que agora é de outra pessoa é um risco.

## O próximo passo

Troque a imagem pela sua e publique pela [esteira do GitHub](/conceitos/deploy-no-droplet-com-github-actions). Ligue os [backups](/conceitos/backups-de-droplets) quando houver dados.

> [!atencao] Mudar o cloud-init recria a máquina
>
> O Terraform vê `user_data` diferente e troca o Droplet inteiro. Neste desenho, isso apaga os dados. Antes de guardar algo importante, ponha-os em um [volume](/conceitos/volumes-da-digitalocean) ou em um banco gerenciado.
