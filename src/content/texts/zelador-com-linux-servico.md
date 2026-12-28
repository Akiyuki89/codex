> [!definicao]
>
> Uma **unidade do systemd** é um contrato com o sistema: como ligar o programa, quando religá-lo, quanto ele pode gastar e no que pode tocar. O programa pode ter defeitos. O contrato segura o estrago.

> [!analogia] O quarto da criança
>
> Tomadas com protetor, quina com borracha, portãozinho na escada. Ninguém espera que a criança **nunca** suba na cadeira. Os pais preparam o quarto para o dia em que ela subir. O mural é a criança, e a unidade do systemd é o quarto.

```animacao
quarto-da-crianca-linux
```

## O programa

```py app/recados.py
"""Mural de recados do bairro. Só usa o que já vem no Python."""
import json, os, signal, socket, sqlite3, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

BANCO = os.path.join(os.environ["DADOS"], "recados.db")


def abrir():
    banco = sqlite3.connect(BANCO, timeout=5)
    banco.execute("PRAGMA journal_mode = WAL")
    return banco


def avisar_systemd(texto):
    """Fala com o systemd pelo endereço que ele deixou na variável NOTIFY_SOCKET."""
    if endereco := os.environ.get("NOTIFY_SOCKET"):
        with socket.socket(socket.AF_UNIX, socket.SOCK_DGRAM) as canal:
            canal.connect(endereco.replace("@", "\0", 1))
            canal.send(texto.encode())


class Pedido(BaseHTTPRequestHandler):
    def responder(self, status, dados):
        corpo = json.dumps(dados, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("content-type", "application/json; charset=utf-8")
        self.send_header("content-length", str(len(corpo)))
        self.end_headers()
        self.wfile.write(corpo)

    def do_GET(self):
        banco = abrir()
        if self.path == "/saude":
            self.responder(200, {"recados": banco.execute("SELECT count(*) FROM recados").fetchone()[0]})
        elif self.path == "/recados":
            linhas = banco.execute("SELECT id, texto FROM recados ORDER BY id DESC LIMIT 50")
            self.responder(200, [{"id": i, "texto": t} for i, t in linhas])
        else:
            self.responder(404, {"erro": "não existe"})
        banco.close()

    def do_POST(self):
        # Defeito deixado de propósito: aceita um recado de qualquer tamanho.
        texto = self.rfile.read(int(self.headers["content-length"])).decode()
        banco = abrir()
        with banco:
            novo = banco.execute("INSERT INTO recados (texto) VALUES (?)", (texto,)).lastrowid
        banco.close()
        self.responder(201, {"id": novo})

    def log_message(self, *_):
        pass


class Servidor(ThreadingHTTPServer):
    request_queue_size = 128  # o padrão é 5: numa rajada, o resto da fila fica na rua


def bater_ponto():
    while True:
        avisar_systemd("WATCHDOG=1")
        time.sleep(3)


banco = abrir()
banco.execute("CREATE TABLE IF NOT EXISTS recados (id INTEGER PRIMARY KEY, texto TEXT NOT NULL)")
banco.close()
servidor = Servidor(("127.0.0.1", int(os.environ["PORTA"])), Pedido)
signal.signal(signal.SIGTERM, lambda *_: threading.Thread(target=servidor.shutdown).start())
threading.Thread(target=bater_ponto, daemon=True).start()
avisar_systemd("READY=1")
servidor.serve_forever()
```

Há um defeito deixado de propósito em `do_POST`: um recado de 200 MB entra inteiro na memória. Programas reais têm defeitos assim, só que ninguém sabe onde estão.

## O contrato

```text systemd/recados.service
[Unit]
Description=Mural de recados do bairro
After=network.target
# Cinco quedas em um minuto: pare de insistir e chame alguém.
StartLimitIntervalSec=60
StartLimitBurst=5
OnFailure=zelador-aviso@%n.service

[Service]
Type=notify
User=recados
EnvironmentFile=/etc/zelador/servidor.conf
ExecStart=/usr/bin/python3 /opt/recados/recados.py
StateDirectory=recados
StateDirectoryMode=0750
Restart=on-failure
RestartSec=1
# Sem isto, o OnFailure dispararia a cada queda, e não só na desistência.
RestartMode=direct
# Sem bater o ponto por dez segundos, o programa travou.
WatchdogSec=10

# Quanto ele pode usar
MemoryMax=128M
MemorySwapMax=0
TasksMax=64
CPUWeight=200

# O que ele pode tocar
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectKernelLogs=yes
ProtectControlGroups=yes
ProtectClock=yes
ProtectHostname=yes
ProtectProc=invisible
RestrictAddressFamilies=AF_INET AF_UNIX
RestrictNamespaces=yes
RestrictRealtime=yes
RestrictSUIDSGID=yes
LockPersonality=yes
MemoryDenyWriteExecute=yes
CapabilityBoundingSet=
SystemCallArchitectures=native
SystemCallFilter=@system-service
SystemCallFilter=~@privileged @resources
IPAddressDeny=any
IPAddressAllow=localhost
UMask=0077

[Install]
WantedBy=multi-user.target
```

São quatro promessas:

| Se o programa… | O systemd… | Linhas |
| --- | --- | --- |
| Cair | Religa em um segundo | `Restart`, `RestartSec` |
| Travar sem cair | Percebe em dez segundos e religa | `Type=notify`, `WatchdogSec` |
| Exagerar na memória | Mata só ele | `MemoryMax`, `MemorySwapMax` |
| Cair sem parar | Desiste e chama alguém | `StartLimit…`, `OnFailure` |

## Travar é pior que cair

Um programa que caiu some da lista, e qualquer um nota. Um que **travou** continua lá, com cara de saudável, sem responder ninguém.

O ponto batido resolve. A cada três segundos, `bater_ponto` manda `WATCHDOG=1` por um canal que o systemd abriu. Dez segundos sem ponto, e o systemd conclui que ali não há mais ninguém. No teste, congelamos o programa com `kill -STOP`, e ele voltou sozinho.

O ponto tem um limite. Aqui ele sai de uma *thread* própria: prova que o processo está vivo, e não que cada pedido é bem atendido. Num sistema maior, bata o ponto só depois de uma consulta de verdade ao banco.

## O que ele pode tocar

O bloco final fecha portas que o mural nunca usa. `ProtectSystem=strict` deixa o disco inteiro só para leitura, menos a pasta de `StateDirectory`. `SystemCallFilter` limita os pedidos que ele pode fazer ao kernel. `IPAddressDeny=any` impede que um invasor use o programa para falar com o mundo.

O systemd dá uma nota de exposição, de 0 a 10, em que menos é melhor:

```bash
systemd-analyze security recados
```

```text
→ Overall exposure level for recados.service: 1.1 OK :-)
```

O mesmo programa, numa unidade que só tem `ExecStart`, recebeu **9,6 UNSAFE**.

## Quem recebe o chamado

```text systemd/zelador-aviso@.service
[Unit]
Description=Avisa que %i desistiu

[Service]
Type=oneshot
ExecStart=/usr/local/sbin/zelador-avisar "%i desistiu de tentar" "Veja: journalctl -u %i -n 50"
```

O `@` no nome faz dela um molde. `zelador-aviso@recados.service` recebe o nome no lugar do `%i`, e o mesmo arquivo serve para todos os serviços.

```bash passos/30-servico.sh
# shellcheck shell=bash
reiniciar=nao
colocar 644 app/recados.py /opt/recados/recados.py && reiniciar=sim
colocar 644 systemd/zelador-aviso@.service /etc/systemd/system/zelador-aviso@.service && reiniciar=sim
colocar 644 systemd/recados.service /etc/systemd/system/recados.service && reiniciar=sim

if [[ $reiniciar == sim ]]; then
  systemctl daemon-reload
  systemctl enable -q recados
  systemctl restart recados
fi
ligar recados.service
```

> [!nao] Descobrir o RestartMode no pior dia
>
> Esperávamos **um** aviso depois de cinco quedas. O teste mostrou um aviso **por queda**: no modo padrão, o serviço passa pelo estado de falha a cada volta, e o `OnFailure` dispara em todas. `RestartMode=direct`, que chegou no systemd 254, pula esse estado. Só percebemos porque havia um teste contando avisos.

> [!atencao] O MemoryMax é um cinto, não um conserto
>
> Quem estava usando o mural no momento da morte recebeu um erro. O limite protegeu o servidor e os outros programas. O defeito continua lá, à sua espera no [fim do projeto](/conceitos/zelador-com-linux-testes-e-entrega).
