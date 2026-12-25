Prevenir não basta. Você também precisa saber **o que aconteceu**.

## O que já fica registrado

```bash
journalctl -u ssh | grep Accepted          # quem entrou e quando
journalctl _COMM=sudo --since today        # comandos com sudo
journalctl -u ssh | grep -i "invalid user" # nomes testados por robôs
```

## auditd — quem mexeu neste arquivo?

O **auditd** registra eventos direto do kernel. Você diz o que vigiar:

```text /etc/audit/rules.d/app.rules
-w /etc/passwd -p wa -k contas
-w /etc/sudoers -p wa -k sudo
-w /etc/minha-api.env -p rwa -k segredos
```

- **`-w`:** o arquivo ou a pasta.
- **`-p`:** os acessos: `r` leitura, `w` escrita e `a` mudança de permissão.
- **`-k`:** uma etiqueta para achar depois.

```bash
sudo augenrules --load
sudo ausearch -k segredos -i    # -i traduz os números em nomes
```

O registro guarda também o usuário **que fez login**. Assim, mesmo depois de um `sudo`, dá para saber quem era a pessoa.

> [!atencao] Vigiar tudo não ajuda
>
> Regras demais geram volume, pesam no disco e escondem o que importa. Comece por contas, sudo e segredos.

## Fail2ban — barrar quem insiste

O **Fail2ban** lê os logs e bloqueia por um tempo o IP que erra demais.

```ini /etc/fail2ban/jail.local
[sshd]
enabled = true
maxretry = 5
findtime = 10m
bantime = 1h
ignoreip = 127.0.0.1/8 10.0.0.0/8
```

Cinco erros em dez minutos bloqueiam o IP por uma hora.

```bash
sudo systemctl enable --now fail2ban
sudo fail2ban-client status sshd                  # quem está bloqueado
sudo fail2ban-client set sshd unbanip 203.0.113.7 # libera
```

> [!nao] Fail2ban como única defesa
>
> Um ataque vindo de milhares de IPs passa por ele. A defesa do SSH é chave sem senha. O Fail2ban só diminui o ruído.

## Mande os logs para fora

Quem vira root apaga os rastros da máquina. Envie uma cópia, em tempo real, para outro lugar em que o servidor só consegue **acrescentar**.
