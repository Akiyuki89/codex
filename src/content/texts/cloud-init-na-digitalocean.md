> [!definicao]
>
> O **cloud-init** é um programa que já vem nas imagens. No **primeiro boot**, ele lê um texto que você entregou na criação, o ***user data***, e prepara a máquina sozinho.

> [!analogia] O bilhete na geladeira da pousada
>
> O hóspede chega antes do dono. Na geladeira há um **bilhete**: “ligue a água, abra as janelas, a roupa de cama está no armário”. Ele cumpre tudo **uma vez**, e a casa fica pronta. Trocar o bilhete no dia seguinte não faz ninguém arrumar de novo.

```animacao
bilhete-da-pousada-digitalocean
```

## O bilhete

```yaml cloud-init.yaml
#cloud-config
package_update: true
packages:
  - nginx
  - unattended-upgrades

users:
  - name: ana
    groups: sudo
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - "ssh-ed25519 AAAA...troque-pela-sua ana@notebook"

write_files:
  - path: /etc/ssh/sshd_config.d/10-seguro.conf
    permissions: "0644"
    content: |
      PasswordAuthentication no
      PermitRootLogin prohibit-password

runcmd:
  - systemctl restart ssh
  - systemctl enable --now nginx
```

A primeira linha, `#cloud-config`, é obrigatória. Sem ela, o cloud-init não reconhece o formato. O texto também pode ser um script comum, começando por `#!/bin/bash`.

## Entregar

```bash
doctl compute droplet create web-1 \
  --region nyc3 \
  --image ubuntu-26-04-x64 \
  --size s-1vcpu-1gb \
  --user-data-file cloud-init.yaml \
  --wait
```

```hcl droplet.tf
resource "digitalocean_droplet" "web" {
  name      = "web-1"
  region    = "nyc3"
  image     = "ubuntu-26-04-x64"
  size      = "s-1vcpu-1gb"
  user_data = file("${path.module}/cloud-init.yaml")
}
```

No painel, o campo fica em **Additional Options**, **Startup scripts**.

## Terminou? Deu certo?

O Droplet aparece como **ativo** antes de o cloud-init acabar. Dentro dele:

```bash
cloud-init status --wait
sudo tail -n 50 /var/log/cloud-init-output.log
```

O primeiro comando espera o fim e diz se houve erro. O segundo mostra a saída de cada passo.

## O servidor pergunta sobre si mesmo

Todo Droplet alcança um endereço especial, que só existe ali dentro, e que responde quem ele é:

```bash
curl -s http://169.254.169.254/metadata/v1/region
curl -s http://169.254.169.254/metadata/v1/interfaces/public/0/ipv4/address
```

É a **API de metadados**. Um script usa isso para descobrir o próprio IP ou a região sem ninguém escrever o valor.

> [!sim] Pouco e certo
>
> Deixe o cloud-init com usuário, segurança e o mínimo para a próxima ferramenta entrar. O resto, que muda toda semana, fica melhor em [Ansible](/conceitos/ansible-na-digitalocean) ou contêiner.

> [!nao] Senha no user data
>
> O texto fica disponível em `/metadata/v1/user-data` para **qualquer processo** do servidor. Busque segredos no [Secrets Manager](/conceitos/secrets-manager-da-digitalocean) depois de ligar.

> [!atencao] No Terraform, mudar o bilhete troca a casa
>
> Alterar `user_data` **destrói e recria** o Droplet. Se a máquina guarda dados no disco, eles vão junto. Leia o plano, e guarde dados num [volume](/conceitos/volumes-da-digitalocean).
