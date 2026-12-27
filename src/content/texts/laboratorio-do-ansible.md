> [!definicao]
>
> Para aprender Ansible você precisa de **servidores para estragar**. Este laboratório cria três, chamados `web1`, `web2` e `db1`, e mais uma máquina chamada `controle`, de onde você dará as ordens. Tudo roda no seu computador, com o [Docker](/tecnologias/docker).

> [!analogia] A cozinha de brinquedo
>
> Criança aprende a cozinhar com panelinhas de plástico: o gesto é o mesmo, e ninguém se queima. Quando a bagunça fica grande, vira-se a caixa e começa de novo. Aqui, virar a caixa é um comando.

```animacao
cozinha-de-brinquedo-ansible
```

## O que você vai criar

```arvore
ansible-lab
├── Dockerfile
├── compose.yml
├── chave
├── chave.pub
└── projeto
    ├── ansible.cfg
    └── inventario.yml
```

Crie a pasta e um par de chaves SSH só para o estudo:

```bash
mkdir -p ansible-lab/projeto && cd ansible-lab
ssh-keygen -t ed25519 -N "" -C laboratorio -f chave
```

## As duas imagens

```dockerfile Dockerfile
# ---- o servidor de mentira ----
FROM debian:13-slim AS servidor
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      systemd systemd-sysv dbus openssh-server python3 python3-apt sudo ca-certificates \
 && useradd --create-home --shell /bin/bash chef \
 && echo 'chef ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/chef
COPY --chown=chef:chef chave.pub /home/chef/.ssh/authorized_keys
CMD ["/sbin/init"]

# ---- a máquina de controle ----
FROM python:3.14-slim AS controle
RUN apt-get update \
 && apt-get install -y --no-install-recommends openssh-client git \
 && pip install --no-cache-dir ansible==15.1.0 ansible-lint==26.11.1
ENV PYTHONWARNINGS=ignore
COPY chave /root/.ssh/id_ed25519
WORKDIR /projeto
CMD ["sleep", "infinity"]
```

O servidor traz o que uma máquina Linux de verdade teria: o **systemd**, que cuida dos serviços, o **SSH**, o **Python** e um usuário chamado `chef`, que pode virar administrador com `sudo`.

## Os quatro contêineres

```yaml compose.yml
x-servidor: &servidor
  build: { context: ., target: servidor }
  security_opt: ["writable-cgroups=true"]
  tmpfs: [/run, /tmp]
  mem_limit: 512m

services:
  web1: { <<: *servidor, hostname: web1 }
  web2: { <<: *servidor, hostname: web2 }
  db1: { <<: *servidor, hostname: db1 }

  controle:
    build: { context: ., target: controle }
    hostname: controle
    volumes: ["./projeto:/projeto"]
```

O `writable-cgroups=true` deixa o systemd funcionar dentro do contêiner sem dar a ele o controle da sua máquina. Essa opção pede um Docker recente, da versão 28 em diante.

## O caderno do chef

Dois arquivos na pasta `projeto`. O primeiro guarda os ajustes:

```ini projeto/ansible.cfg
[defaults]
inventory = inventario.yml
remote_user = chef
interpreter_python = auto_silent
callback_result_format = yaml
```

O segundo é a lista de servidores:

```yaml projeto/inventario.yml
web:
  hosts:
    web1:
    web2:
banco:
  hosts:
    db1:
```

## Ligar e dizer olá

```bash
docker compose up -d --build
docker compose exec controle bash
```

Agora você está **dentro** da máquina de controle, na pasta `/projeto`. Apresente os servidores ao SSH, para ele aceitar as conexões:

```bash
ssh-keyscan -q web1 web2 db1 >> ~/.ssh/known_hosts
ansible all -m ansible.builtin.ping
```

```text
web2 | SUCCESS =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: false
    ping: pong
db1 | SUCCESS =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: false
    ping: pong
web1 | SUCCESS =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: false
    ping: pong
```

Três `pong`, laboratório pronto. A partir daqui, os comandos da trilha rodam sempre nesta pasta. Edite os arquivos pelo seu editor, em `projeto`, e rode dentro do contêiner.

## Virar a caixa e começar de novo

```bash
docker compose up -d --force-recreate web1 web2 db1
docker compose down
```

O primeiro comando devolve os três servidores ao estado inicial. O segundo desliga tudo. Seu caderno continua na pasta `projeto`.

> [!nao] Só para estudar
>
> Os três servidores nascem da mesma imagem, com a **mesma identidade SSH** e com `sudo` sem senha. Num servidor de verdade, isso seria um descuido grave.

> [!atencao] O que é o PYTHONWARNINGS no Dockerfile
>
> Ele esconde um aviso da biblioteca de criptografia do Python, que aparece a cada comando e não muda nada para nós. Fora do laboratório, deixe os avisos visíveis: um deles pode ser importante.
