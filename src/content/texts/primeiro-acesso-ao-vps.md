> [!definicao]
>
> **SSH** é o programa que abre um terminal em outro computador, com a conversa cifrada. O **root** é o usuário que pode tudo, inclusive apagar o sistema.

> [!analogia] A chave-mestra do prédio
>
> O zelador tem a chave que abre tudo, mas não anda com ela no bolso. Usa a chave comum e pega a mestra **só quando precisa**. Perder a comum é chato. Perder a mestra é desastre.

```animacao
chave-mestra-vps
```

## 1. Entrar

```bash
ssh root@203.0.113.10
```

Na primeira vez, ele pergunta se você confia na máquina. Digite `yes`. No Windows, use o PowerShell: o comando é o mesmo.

## 2. Atualizar

```bash
apt update && apt upgrade -y
reboot
```

O `reboot` derruba a conexão. Espere um minuto e entre de novo.

## 3. Criar o seu usuário

```bash
adduser deploy
usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy
```

A terceira linha copia a sua chave para o usuário novo.

## 4. Testar em outra janela

**Não feche** a janela do root. Abra outra:

```bash
ssh deploy@203.0.113.10
sudo whoami
```

Precisa responder `root`. Só continue se funcionou.

## 5. Fechar para senhas

```bash
sudo nano /etc/ssh/sshd_config.d/00-seguranca.conf
```

```text /etc/ssh/sshd_config.d/00-seguranca.conf
PasswordAuthentication no
PermitRootLogin no
```

```bash
sudo sshd -t && sudo systemctl restart ssh
```

O `sshd -t` confere a escrita do arquivo. O nome começa com `00` porque vale a **primeira** definição lida, e o Ubuntu costuma trazer outro arquivo que religa a senha.

Teste mais uma vez em outra janela antes de fechar tudo.

## 6. Atualizações sozinhas

```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

Responda **Yes**. As correções de segurança passam a entrar sem você.

## Fiquei do lado de fora

O painel da Hostinger tem um **Web console**: um terminal no navegador que entra sem SSH. Conserte o arquivo por ali. Existe também o botão de reiniciar a configuração do SSH, em **Settings**.

> [!sim] Um atalho no seu computador
>
> Em `~/.ssh/config`: `Host vps`, `HostName 203.0.113.10` e `User deploy`, uma por linha. Depois, só `ssh vps`.

> [!nao] Trabalhar como root
>
> Um `rm` no lugar errado apaga o sistema, e um programa invadido ganha a máquina inteira.

> [!atencao] "Permission denied (publickey)"
>
> A sua chave não está no usuário que você tentou. Confira o nome e o arquivo `/home/deploy/.ssh/authorized_keys`.
