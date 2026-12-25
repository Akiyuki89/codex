```ramos
Quem é root?
Docker comum: o daemon, sempre
Com USER: o daemon, mas não a aplicação
Rootless: ninguém
```

## Instalar

```bash
sudo apt install -y uidmap docker-ce-rootless-extras
dockerd-rootless-setuptool.sh install
systemctl --user enable --now docker
sudo loginctl enable-linger "$USER"   # continua depois do logout
docker context use rootless
```

```bash
docker info --format '{{.SecurityOptions}}'   # deve citar rootless
```

## O que muda

| | Efeito |
| --- | --- |
| **Portas abaixo de 1024** | Precisam de um ajuste no sistema |
| **Limites de memória e CPU** | Precisam de cgroup v2 e systemd |
| **Rede** | Um pouco mais lenta |
| **Dados** | Ficam em `~/.local/share/docker` |
| **`--privileged`** | Só dá os poderes daquele usuário |

> [!sim] Quando vale
>
> Servidor com várias pessoas, máquina de CI compartilhada, ambiente com exigência de segurança.

> [!atencao] O UID muda de novo
>
> O root de dentro é você do lado de fora, e o usuário 1000 de dentro vira um número alto. Pastas montadas podem dar `permission denied`.
