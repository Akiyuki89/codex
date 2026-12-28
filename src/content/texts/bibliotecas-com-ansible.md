> [!definicao]
>
> Uma **frota** é um grupo de servidores que fazem o mesmo trabalho e precisam ser **iguais**. Igual não é um estado que se alcança uma vez: é algo que se confere e se conserta todos os dias.

> [!analogia] A banda marcial
>
> Vinte músicos, o mesmo uniforme e o mesmo passo. De longe, um só com a meia errada estraga o desfile. Antes de sair, o maestro passa a fila **em revista** e acerta o que estiver torto. Não veste todo mundo de novo: mexe **só na meia**.

```animacao
banda-marcial-ansible
```

## O que vamos manter

Uma rede de bibliotecas publica o catálogo do acervo. O leitor bate na porta de entrada, e ela reparte as visitas entre os servidores do catálogo.

| Ambiente | Porta de entrada | Servidores do catálogo |
| --- | --- | --- |
| Homologação | 1 | 2 |
| Produção | 1 | 8 |

São **doze** servidores de verdade no nosso laboratório, cada um num contêiner com systemd e SSH. O título fala em vinte porque a passagem de oito para vinte é trocar `[01:08]` por `[01:20]` no inventário. As medições deste módulo foram feitas com doze.

## Os quatro perigos

| Perigo | O que dá errado | Como resolvemos |
| --- | --- | --- |
| Servidor diferente dos irmãos | Alguém ajustou “só um” à mão em março | Rodar de novo conserta, e a conferência denuncia |
| Senha no repositório | Quem copia o projeto leva a chave | Cofre cifrado, com uma senha por ambiente |
| Versão ruim em todos | Um comando derruba os oito de uma vez | Ondas, com volta automática |
| Conferência lenta | Demora tanto que ninguém roda | Quatro ajustes medidos |

## As pastas

```arvore
bibliotecas/
├── ansible.cfg
├── preparar.sh  # cria os cofres
├── site.yml  # como tudo deve ficar
├── atualizar.yml  # troca de versão em ondas
├── de-uma-vez.yml  # o jeito ingênuo, para comparar
├── tarefas/
│   └── balanceador.yml
├── inventarios/
│   ├── homologacao/
│   └── producao/
├── roles/
│   ├── base/
│   ├── catalogo/
│   └── balanceador/
├── versoes/  # o programa, uma pasta por versão
├── laboratorio/
├── medir/
└── testes/
```

## O laboratório

```dockerfile laboratorio/Dockerfile
# Um Debian recém-criado, como o provedor entrega: SSH, Python e um usuário com a sua chave.
FROM debian:13-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends systemd systemd-sysv dbus openssh-server python3 sudo ca-certificates \
 && useradd --create-home --shell /bin/bash automacao \
 && echo 'automacao ALL=(ALL) NOPASSWD: ALL' >/etc/sudoers.d/automacao
COPY chave.pub /home/automacao/.ssh/authorized_keys
RUN chown -R automacao: /home/automacao/.ssh && chmod 700 /home/automacao/.ssh
STOPSIGNAL SIGRTMIN+3
CMD ["/sbin/init"]
```

```dockerfile laboratorio/mesa.Dockerfile
# A mesa de trabalho: de onde os comandos saem.
FROM python:3-alpine
ARG QUEM=1000
RUN apk add --no-cache bash openssh-client openssl \
 && pip install --no-cache-dir ansible-core==2.22.1 ansible-lint==26.11.1 \
 && adduser -D -u "$QUEM" mesa \
 && printf 'Host *\n  IdentityFile /rede/laboratorio/chave\n  StrictHostKeyChecking accept-new\n' \
      >/etc/ssh/ssh_config.d/treino.conf
ENV PYTHONWARNINGS=ignore
USER mesa
WORKDIR /rede
CMD ["sleep", "infinity"]
```

```bash laboratorio/abrir.sh
#!/usr/bin/env bash
# Doze servidores de treino e uma mesa de trabalho, todos contêineres.
set -euo pipefail
cd "$(dirname "$0")/.."
rede=${PROJETO:-bibliotecas}
rotulo=(--label codex=lab)

[[ -f laboratorio/chave ]] || ssh-keygen -q -t ed25519 -N '' -C treino -f laboratorio/chave
mkdir -p laboratorio/.obra && cp laboratorio/chave.pub laboratorio/.obra/
docker build -q "${rotulo[@]}" -t "$rede-servidor" -f laboratorio/Dockerfile laboratorio/.obra
docker build -q "${rotulo[@]}" -t "$rede-mesa" --build-arg QUEM="$(id -u)" -f laboratorio/mesa.Dockerfile laboratorio/.obra

docker network inspect "$rede" &>/dev/null ||
  docker network create "${rotulo[@]}" ${SUBREDE:+--subnet "$SUBREDE"} "$rede" >/dev/null
ligar() { # NOME opções…
  docker rm -f "$rede-$1" &>/dev/null || true
  docker run -d "${rotulo[@]}" --name "$rede-$1" --hostname "$1" --network "$rede" --network-alias "$1" \
    --memory 192m "${@:2}" >/dev/null
}
servidor=(--cgroupns private --security-opt writable-cgroups=true --cap-add SYS_ADMIN
  --tmpfs /run --tmpfs /run/lock --tmpfs /tmp "$rede-servidor")
for nome in catalogo-0{1..8} catalogo-h{1,2} porta-h; do ligar "$nome" "${servidor[@]}"; done
ligar porta-1 -p "${ENDERECO:-127.0.0.1:8080}:8080" "${servidor[@]}"
ligar mesa --memory 1g -v "$PWD:/rede" "$rede-mesa"
echo "Entre com: docker exec -it $rede-mesa bash"
```

A “mesa” é um contêiner só para rodar o Ansible. Assim você não instala nada no computador, e todo mundo do time usa **a mesma versão**. O `SYS_ADMIN` deixa o systemd isolar os serviços dentro dos contêineres. Servidores de verdade não precisam dele.

```bash
laboratorio/abrir.sh
docker exec -it bibliotecas-mesa bash
./preparar.sh
ansible-playbook site.yml                              # homologação, o padrão
ansible-playbook -i inventarios/producao site.yml
```

O fim da segunda linha, rodada em produção pela segunda vez:

```text
catalogo-07                : ok=13   changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
catalogo-08                : ok=13   changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
porta-1                    : ok=7    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

`changed=0` em todos é a frase mais importante deste projeto. Ela diz que os servidores **já eram** o que os arquivos descrevem.

## O programa que elas servem

As versões 1.0.0 e 1.1.0 diferem no número e na ordem da lista. A 1.2.0 tem um defeito de propósito, que você vai conhecer na [atualização em ondas](/conceitos/bibliotecas-com-ansible-ondas).

```py versoes/1.1.0/catalogo.py
"""Catálogo da rede de bibliotecas, versão 1.1.0."""
import json, os, signal, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

VERSAO = "1.1.0"
LIVROS = ["Vidas Secas", "Quarto de Despejo", "A Hora da Estrela"]


class Pedido(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        if self.path == "/saude":
            status, dados = 200, {"versao": VERSAO, "ambiente": os.environ["AMBIENTE"]}
        else:
            status, dados = 200, {"livros": sorted(LIVROS)}
        corpo = json.dumps(dados, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("content-length", str(len(corpo)))
        self.send_header("x-versao", VERSAO)
        self.end_headers()
        self.wfile.write(corpo)

    def log_message(self, *_):
        pass


class Servidor(ThreadingHTTPServer):
    request_queue_size = 128


servidor = Servidor(("", int(os.environ["PORTA"])), Pedido)
signal.signal(signal.SIGTERM, lambda *_: threading.Thread(target=servidor.shutdown).start())
servidor.serve_forever()
```

> [!nao] Produção como padrão
>
> O `ansible.cfg` aponta para a homologação. Quem esquecer o `-i` acerta o ambiente de treino. Se o padrão fosse a produção, o esquecimento custaria caro.

> [!atencao] Contêiner não é servidor
>
> Eles dividem o kernel da mesma máquina, ligam em um segundo e têm rede perfeita. Servem para provar a lógica. Kernel, disco e rede ruim só aparecem em máquinas de verdade, que é o papel da homologação.
