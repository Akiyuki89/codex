> [!definicao]
>
> O **cloud-init** é o programa que configura uma máquina na nuvem no **primeiro boot**. Ele vem nas imagens das principais distribuições.

Você entrega um arquivo YAML ao criar a máquina, no campo *user data*. Quando ela fica pronta, já tem usuário, pacotes e serviços.

```yaml user-data
#cloud-config
users:
  - name: ana
    groups: [sudo]
    shell: /bin/bash
    sudo: "ALL=(ALL) NOPASSWD:ALL"
    ssh_authorized_keys:
      - ssh-ed25519 AAAA... ana@notebook

package_update: true
packages: [nginx, ufw]

write_files:
  - path: /etc/sysctl.d/90-app.conf
    content: |
      net.core.somaxconn = 4096

runcmd:
  - sysctl --system
  - ufw allow OpenSSH
  - ufw allow 80/tcp
  - ufw --force enable
```

A primeira linha, `#cloud-config`, **é obrigatória** e precisa ser exatamente assim. Sem ela, o arquivo é ignorado.

## Validar antes

```bash
cloud-init schema -c user-data.yaml
```

## Não funcionou?

```bash
cloud-init status --long                  # terminou? com erro?
sudo less /var/log/cloud-init-output.log  # a saída dos comandos
sudo cloud-init query userdata            # o que a máquina recebeu
```

> [!sim] Espere terminar
>
> O SSH pode abrir antes de os pacotes estarem instalados. Em scripts, rode `cloud-init status --wait` antes do próximo passo.

> [!atencao] Só roda uma vez
>
> Mudar o *user data* depois não altera a máquina que já existe. Crie outra ou use uma ferramenta como o Ansible.

> [!nao] Segredos no user data
>
> Qualquer processo da máquina pode ler esse conteúdo no serviço de metadados. Guarde a senha em um cofre e dê à máquina uma identidade que permita buscá-la.
