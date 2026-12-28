> [!definicao]
>
> O **primeiro acesso** é a hora de fechar o que vem aberto demais: login de `root`, senha, portas e pacotes desatualizados. Esse processo se chama ***hardening***, ou blindagem.

> [!analogia] O primeiro dia do quiosque novo
>
> Você recebe as chaves do quiosque às oito da manhã. Antes de vender o primeiro suco: troca o **cadeado**, fecha a **janela dos fundos**, dá ao ajudante uma chave que **não abre o cofre** e vê se o **extintor** está na validade. Só então abre.

```animacao
abrir-o-quiosque-digitalocean
```

## 1. Entrar e atualizar

```bash
ssh root@203.0.113.10
```

Na primeira vez, o SSH mostra uma impressão digital e pergunta se você confia. Digite `yes`. Depois:

```bash
apt update && apt upgrade -y
```

Se aparecer aviso de que precisa reiniciar, use `reboot` e entre de novo.

## 2. Criar um usuário comum

`root` pode tudo, inclusive destruir tudo por um erro de digitação. No dia a dia, use outro:

```bash
adduser ana
usermod -aG sudo ana
rsync --archive --chown=ana:ana ~/.ssh /home/ana
```

A última linha copia a sua chave para o novo usuário. **Abra outra janela** e teste, sem fechar a primeira:

```bash
ssh ana@203.0.113.10
sudo whoami
```

Se responder `root`, o `sudo` funciona.

## 3. Fechar a porta da senha

```bash
sudo tee /etc/ssh/sshd_config.d/10-seguro.conf > /dev/null <<'FIM'
PasswordAuthentication no
PermitRootLogin no
FIM

sudo sshd -t && sudo systemctl restart ssh
```

O `sshd -t` confere o arquivo **antes** de reiniciar. Um erro ali, sem essa checagem, deixaria você do lado de fora. Teste de novo em outra janela.

## 4. Correções automáticas

```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

O sistema passa a instalar sozinho as correções de segurança.

## 5. O portão de fora

No painel ou no Terraform, ponha um [Cloud Firewall](/conceitos/cloud-firewalls) que aceite só:

| Porta | Para quem |
| --- | --- |
| 22 (SSH) | O **seu** endereço IP |
| 80 e 443 (site) | Todos |

Ele fica **fora** do servidor. O tráfego recusado nem chega.

## 6. Quem está ouvindo?

```bash
sudo ss -tulpn
```

Cada linha é um programa esperando conexão. Banco de dados em `0.0.0.0` está aberto para fora; em `127.0.0.1`, só para a própria máquina.

- [ ] Entro como `ana`, com chave
- [ ] `root` e senha recusados
- [ ] Correções automáticas ligadas
- [ ] Firewall com o mínimo
- [ ] [Backup](/conceitos/backups-de-droplets) e [alerta de disco](/conceitos/alertas-na-digitalocean) ligados

> [!sim] Fez à mão uma vez? Escreva
>
> Passe estes passos para o [cloud-init](/conceitos/cloud-init-na-digitalocean) ou para o [Ansible](/conceitos/hardening-com-ansible). O segundo servidor leva um minuto, e fica igual.

> [!nao] `ufw` com Docker, achando que protege
>
> O Docker escreve as próprias regras e publica portas **por cima** do `ufw`. O Cloud Firewall não sofre disso, porque está fora da máquina.

> [!atencao] O console do navegador depende da porta 22
>
> O *Droplet Console* do painel também entra por SSH. Se o firewall só aceita o seu IP, ele deixa de abrir. Para emergência existe outro caminho, o [console de recuperação](/conceitos/recuperar-um-droplet).
