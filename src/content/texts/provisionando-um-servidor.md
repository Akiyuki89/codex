> [!definicao]
>
> **Provisionar** não é só ligar a máquina. É definir sistema, disco, rede, acessos, atualizações, backup, monitoramento e quem pode alterar a configuração.

## A sequência

```fluxo
1. Definir: função, região, CPU, memória, disco e meta de disponibilidade
2. Acesso: usuário individual com chave SSH
3. Atualizar: pacotes e correções automáticas
4. Proteger: firewall, SSH, fuso e relógio
5. Instalar: o runtime, com a versão fixada
6. Rodar: a aplicação como serviço do systemd
7. Publicar: deploy versionado e healthcheck
8. Garantir: backup testado e monitoramento
```

## Do zero ao ar

Os comandos abaixo são para o Ubuntu. Comece como o usuário que veio na imagem.

```bash Acesso
sudo adduser ana
sudo usermod -aG sudo ana
sudo install -d -m 700 -o ana -g ana /home/ana/.ssh
sudo install -m 600 -o ana -g ana ana.pub /home/ana/.ssh/authorized_keys
# teste em outra janela antes de continuar: ssh ana@servidor
```

```bash Sistema
sudo apt update && sudo apt upgrade -y
sudo apt install -y ufw unattended-upgrades nginx
sudo timedatectl set-timezone UTC
timedatectl                       # o relógio está sincronizado?
[ -f /var/run/reboot-required ] && sudo reboot
```

```bash Firewall
sudo ufw default deny incoming
sudo ufw allow OpenSSH
sudo ufw allow 'Nginx Full'
sudo ufw enable
```

```bash Aplicação
sudo useradd --system --no-create-home --shell /usr/sbin/nologin app
sudo mkdir -p /opt/minha-api
sudoedit /etc/systemd/system/minha-api.service
sudo systemctl daemon-reload
sudo systemctl enable --now minha-api
```

O arquivo do serviço, o proxy e o endurecimento do SSH têm artigos próprios nesta trilha.

> [!sim] Servidor em UTC
>
> Com todos no mesmo fuso, comparar logs de máquinas diferentes fica fácil. Converta para o horário local só na hora de mostrar ao usuário.

## Está pronto?

- O serviço volta sozinho depois de um `sudo reboot`. **Teste de verdade.**
- O processo não roda como root.
- `ss -tulpn` só mostra as portas esperadas.
- O healthcheck responde de fora, com HTTPS.
- Os logs têm rotação.
- Um backup já foi restaurado.
- Existe um alerta para quando a máquina parar.
- Outra pessoa consegue repetir tudo com o que está escrito.

> [!nao] O servidor que só uma pessoa sabe montar
>
> Fez à mão uma vez, para aprender. Na segunda, escreva um script, um cloud-init ou um playbook.
