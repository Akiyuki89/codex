## No Linux

Use o repositório oficial. O pacote `docker.io` da distribuição costuma ficar para trás. No Ubuntu:

```bash
sudo apt update && sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

```bash
sudo tee /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "$VERSION_CODENAME")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
EOF
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io \
  docker-buildx-plugin docker-compose-plugin
```

O serviço já fica ligado. Se precisar: `sudo systemctl enable --now docker`.

## No Windows

1. Instale o WSL 2: `wsl --install`.
2. Instale o **Docker Desktop** e deixe o motor WSL 2 ligado.
3. Em *Settings → Resources → WSL integration*, ligue a sua distribuição.

> [!sim] Guarde o projeto dentro do Linux
>
> Em `~/projetos`, e não em `/mnt/c`. O acesso aos arquivos do Windows a partir do WSL é bem mais lento, e a recarga automática pode não perceber as mudanças.

## No macOS

Instale o **Docker Desktop** para o seu processador, Apple Silicon ou Intel. Nos Macs com Apple Silicon, as imagens são `arm64`.

## Conferir

```bash
docker version          # cliente e servidor respondem?
docker compose version  # plugin do Compose
docker buildx version   # plugin de build
docker run --rm hello-world
```

O `hello-world` testa o caminho inteiro: baixar a imagem, criar o container e mostrar a saída.

## Sem sudo

Se aparecer `permission denied` no `docker.sock`, seu usuário não está no grupo `docker`:

```bash
sudo usermod -aG docker "$USER"
# saia da sessão e entre de novo
```

> [!atencao] Esse grupo vale como root
>
> Quem está nele pode montar o disco inteiro da máquina em um container. No seu notebook, tudo bem. Em um servidor com várias pessoas, considere o [modo rootless](/conceitos/docker-rootless).

> [!nao] `docker-compose` com hífen
>
> Essa é a versão 1, em Python, aposentada desde 2023. Hoje o comando é `docker compose`, com espaço.
