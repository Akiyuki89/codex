> [!definicao]
>
> O **firewall** decide quais pacotes entram e saem da máquina, com base em origem, destino, protocolo, porta e estado da conexão.

Os firewalls atuais são ***stateful***: lembram das conexões abertas. Por isso dá para negar toda a entrada e, mesmo assim, receber a resposta do que você pediu.

## Quem é quem

- **nftables:** o mecanismo atual do kernel.
- **iptables:** a interface antiga. Em sistemas atuais, costuma traduzir as regras para o nftables.
- **ufw:** interface simples, comum no Ubuntu.
- **firewalld:** interface por zonas, comum no Fedora e no RHEL.

Escolha **uma** ferramenta e fique nela. Misturar duas gera regras que ninguém entende. Para ver o resultado final, seja qual for a ferramenta: `sudo nft list ruleset`.

## ufw em cinco passos

A regra de base é negar tudo na entrada e abrir só o necessário.

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow OpenSSH          # antes de ligar!
sudo ufw allow 443/tcp
sudo ufw enable
```

> [!nao] Ligar o firewall sem liberar o SSH
>
> Você ativa, a sessão cai e o acesso acabou. Libere o SSH **antes** e abra uma segunda conexão para testar. Tenha também um caminho alternativo, como o console do provedor.

## Manutenção

```bash
sudo ufw status numbered                       # lista com números
sudo ufw delete 3                              # apaga a regra 3
sudo ufw allow from 10.0.0.0/8 to any port 5432 proto tcp  # só a rede interna
sudo ufw limit OpenSSH                         # segura tentativas repetidas
```

O `limit` bloqueia quem abrir 6 ou mais conexões em 30 segundos.

## O Docker passa por cima do ufw

> [!atencao] Porta publicada é porta aberta
>
> Com `-p 5432:5432`, o Docker cria as próprias regras, e o `ufw deny 5432` **não** bloqueia. Publique só para a máquina local: `-p 127.0.0.1:5432:5432`.

## Não conecta: é o firewall?

1. O serviço está ouvindo? `sudo ss -tlnp`
2. Funciona de dentro? `curl http://127.0.0.1:3000`
3. A regra existe? `sudo ufw status`
4. E na nuvem? O *security group* também precisa liberar.

O firewall não substitui autenticação, TLS nem validação dos dados. Ele só decide **quem chega à porta**.
