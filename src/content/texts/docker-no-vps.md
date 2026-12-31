> [!definicao]
>
> O **Docker** roda cada programa em um **contêiner**, com tudo que ele precisa dentro. No VPS, você instala o Docker e mais nada: nem Node, nem Postgres.

> [!analogia] O porto
>
> O navio não quer saber se a carga é café ou geladeira: tudo vem em **contêineres** do mesmo tamanho. O porto só precisa do guindaste.

```animacao
porto-de-conteineres-vps
```

## Instalar

```bash
sudo apt update
sudo apt install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
sudo nano /etc/apt/sources.list.d/docker.sources
```

```text /etc/apt/sources.list.d/docker.sources
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: noble
Components: stable
Signed-By: /etc/apt/keyrings/docker.asc
```

`noble` é o Ubuntu 24.04. Descubra o seu com `. /etc/os-release && echo $VERSION_CODENAME`.

```bash
sudo apt update
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo docker run --rm hello-world
```

Escolheu o Ubuntu **com Docker** na Hostinger? Pule tudo isso.

## Sem sudo

```bash
sudo usermod -aG docker deploy
```

Saia e entre de novo. Quem está nesse grupo consegue virar root pela porta do Docker, então trate como administrador.

## Rodar a API do Recados

```bash
cd ~/recados/api
docker build -t recados-api .
docker run -d --name recados-api --restart unless-stopped \
  -p 127.0.0.1:3000:3000 --env-file .env recados-api
docker logs -f recados-api
```

| Opção | Por quê |
| --- | --- |
| `-d` | Roda ao fundo |
| `--restart unless-stopped` | Religa ao cair e ao reiniciar a máquina |
| `-p 127.0.0.1:3000:3000` | Só o Nginx da própria máquina alcança |

Dentro do contêiner, a API precisa ouvir em `0.0.0.0`. Se o `.env` diz `HOST=127.0.0.1`, tire a linha. Quem protege agora é o `127.0.0.1` do `-p`.

## Os três sustos

| Susto | Remédio |
| --- | --- |
| O banco estava exposto na internet | Porta em `127.0.0.1`, ou nenhuma |
| Os dados sumiram ao recriar | Volume para `/var/lib/postgresql/data` |
| Disco cheio | `docker system df` e depois `docker image prune` |

> [!sim] Limite o log
>
> Em `/etc/docker/daemon.json`, ponha `{ "log-driver": "local" }` e reinicie o Docker. O padrão cresce sem limite.

> [!nao] `docker system prune -a --volumes` sem ler
>
> Apaga volumes sem uso, e o banco pode estar em um contêiner parado naquele momento.

> [!atencao] Um projeto com três partes pede Compose
>
> Três comandos `docker run` compridos viram um arquivo só. É o próximo tópico.
