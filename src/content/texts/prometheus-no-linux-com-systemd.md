> [!definicao]
>
> O **systemd** é o programa do Linux que liga, vigia e religa os outros. Instalar o Prometheus com ele é copiar o programa para o lugar certo e escrever um **arquivo de serviço**, que diz ao systemd como cuidar dele.

> [!analogia] Contratar um porteiro
>
> Você entrega o **uniforme** (um usuário só dele), mostra **quais portas pode abrir** e quais não, combina o **turno** (começa quando o prédio abre) e deixa a regra: se passar mal, **volte ao posto em 5 segundos**. O arquivo de serviço é esse contrato.

```animacao
contrato-do-porteiro
```

## Quando escolher este caminho

- O servidor não tem Docker, e você não quer instalar só para isso.
- O monitoramento deve continuar de pé mesmo se o Docker travar.
- É uma máquina só, dedicada a vigiar as outras.

## 1. Baixar e conferir

```bash
cd /tmp
curl -sLO https://github.com/prometheus/prometheus/releases/download/v3.17.0/prometheus-3.17.0.linux-amd64.tar.gz
curl -sLO https://github.com/prometheus/prometheus/releases/download/v3.17.0/sha256sums.txt
sha256sum --check --ignore-missing sha256sums.txt
```

```text saída
prometheus-3.17.0.linux-amd64.tar.gz: OK
```

A **soma SHA-256** é a impressão digital do arquivo. Se um único byte mudou no caminho, ela não bate, e o comando avisa.

## 2. Usuário e pastas

```bash
useradd --system --no-create-home --shell /usr/sbin/nologin prometheus

tar xzf prometheus-3.17.0.linux-amd64.tar.gz
cd prometheus-3.17.0.linux-amd64
install -m 755 prometheus promtool /usr/local/bin/
install -d -o prometheus -g prometheus /var/lib/prometheus
install -D -m 644 prometheus.yml /etc/prometheus/prometheus.yml
```

Rode como administrador, com `sudo`. O usuário `prometheus` não tem senha nem consegue entrar na máquina. Se alguém invadir o programa, encontra um usuário que não pode quase nada.

| Pasta | O que guarda |
| --- | --- |
| `/usr/local/bin` | os programas |
| `/etc/prometheus` | a configuração |
| `/var/lib/prometheus` | o histórico |

## 3. O arquivo de serviço

```ini /etc/systemd/system/prometheus.service
[Unit]
Description=Prometheus
Wants=network-online.target
After=network-online.target

[Service]
User=prometheus
ExecStart=/usr/local/bin/prometheus \
  --config.file=/etc/prometheus/prometheus.yml \
  --storage.tsdb.path=/var/lib/prometheus \
  --web.listen-address=127.0.0.1:9090
ExecReload=/bin/kill -HUP $MAINPID
Restart=on-failure
RestartSec=5

# o que ele não precisa, ele não recebe
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
PrivateDevices=yes
ReadWritePaths=/var/lib/prometheus

[Install]
WantedBy=multi-user.target
```

- **`After`** espera a rede.
- **`ExecReload`** ensina o `systemctl reload` a pedir a releitura da configuração.
- **`Restart=on-failure`** religa após uma queda. Se você o desligar, fica desligado.
- **`ProtectSystem=strict`** deixa o disco inteiro como só leitura, menos a pasta em `ReadWritePaths`.

## 4. Ligar

```bash
systemctl daemon-reload
systemctl enable --now prometheus
systemctl status prometheus --no-pager
```

```text saída
● prometheus.service - Prometheus
     Loaded: loaded (/etc/systemd/system/prometheus.service; enabled; preset: enabled)
     Active: active (running) since Tue 2026-12-29 22:47:34 UTC; 22s ago
   Main PID: 321 (prometheus)
      Tasks: 19 (limit: 18994)
     Memory: 33.5M (peak: 36.2M)
        CPU: 228ms
```

`enable` faz ligar junto com a máquina. `--now` liga já.

O arquivo que veio no pacote pede para o Prometheus vigiar a **si mesmo**. É um bom primeiro teste:

```bash
curl -s 'localhost:9090/api/v1/query?query=up' | jq -c '.data.result[]'
```

```json saída
{"metric":{"__name__":"up","app":"prometheus","instance":"localhost:9090","job":"prometheus"},"value":[1798584476.629,"1"]}
```

## 5. Ele volta mesmo?

Derrubamos o processo de propósito, sem aviso:

```bash
systemctl kill --signal=KILL prometheus
sleep 7
systemctl show prometheus -p ActiveState -p NRestarts
```

```text saída
NRestarts=1
ActiveState=active
```

Voltou sozinho, e o contador de reinícios mostra que houve uma queda.

## Quando não liga

O motivo está quase sempre no diário do serviço:

```bash
journalctl -u prometheus -n 20 --no-pager
```

Os três mais comuns:

- **`permission denied`** em `/var/lib/prometheus`: a pasta não é do usuário `prometheus`.
- **`address already in use`**: outra coisa usa a porta 9090.
- **erro no YAML**: rode `promtool check config /etc/prometheus/prometheus.yml`, que diz a linha.

## Atualizar depois

Baixe a versão nova, confira a soma, troque os dois arquivos em `/usr/local/bin` e reinicie. Leia antes as notas da versão. O histórico continua onde estava.

E o pacote do Ubuntu, com `apt install prometheus`? Funciona e já cria o serviço, mas costuma trazer uma versão bem mais antiga.

> [!nao] Rodar como root
>
> Funciona e parece mais fácil. Mas uma falha em um programa que lê dados de toda a rede entregaria a máquina inteira.

> [!atencao] Como eu vejo a tela, se ela só escuta em 127.0.0.1?
>
> Faça um túnel por SSH a partir do seu computador: `ssh -L 9090:localhost:9090 servidor`. Depois abra `localhost:9090` no navegador. Para a equipe toda, coloque um proxy com senha na frente.
