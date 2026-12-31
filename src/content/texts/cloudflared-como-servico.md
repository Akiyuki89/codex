> [!definicao]
>
> Rodar o `cloudflared` **como serviço** é entregar o programa ao **sistema operacional**. Ele passa a ligar sozinho quando a máquina liga, volta se cair e grava o que aconteceu. Sem isso, o site some quando você fecha o terminal.

> [!analogia] A luz do poste
>
> Ninguém acende o poste da rua à mão toda noite. Um **sensor** faz isso e, se a energia volta depois de uma queda, a lâmpada **reacende sozinha**. O comando no terminal é uma lanterna na sua mão. O serviço é o poste.

```animacao
poste-com-sensor-cloudflare
```

## Instalando no Linux

Para um túnel criado no painel, a página de instalação mostra o comando pronto, com o token:

```text no servidor
sudo cloudflared service install <TOKEN>
```

Para um túnel com arquivo de configuração:

```text no servidor
sudo cloudflared --config /etc/cloudflared/config.yml service install
sudo systemctl start cloudflared
```

Com `sudo`, a pasta pessoal passa a ser a do **root**. Por isso o caminho do arquivo vai escrito por inteiro. No Windows e no macOS o comando é parecido, e cada sistema usa o próprio gerenciador de serviços.

## O que foi criado

É um arquivo de **systemd**, o gerente de serviços do Linux. O principal dele, segundo a documentação:

```text /etc/systemd/system/cloudflared.service
[Service]
TimeoutStartSec=0
Type=notify
ExecStart=/usr/local/bin/cloudflared tunnel --loglevel info run --token <TOKEN>
Restart=on-failure
RestartSec=5s

[Install]
WantedBy=multi-user.target
```

| Linha | Quer dizer |
| --- | --- |
| `Type=notify` | O programa avisa quando está pronto de verdade |
| `Restart=on-failure` | Se cair com erro, ligue de novo |
| `RestartSec=5s` | Espere 5 segundos antes de tentar |
| `WantedBy=multi-user.target` | Ligue junto com a máquina |

O artigo sobre [systemd](/conceitos/systemd-e-servicos) explica cada parte.

## O religar, em miniatura

Este vigia faz o que o `Restart=on-failure` faz, com um programa que falha duas vezes antes de firmar:

```js frageis.mjs
import { existsSync, writeFileSync, readFileSync } from "node:fs";
const vezes = existsSync("vezes.txt") ? Number(readFileSync("vezes.txt")) + 1 : 1;
writeFileSync("vezes.txt", String(vezes));
if (vezes < 3) { console.log(`  tentativa ${vezes}: sem rede, saindo com erro`); process.exit(1); }
console.log(`  tentativa ${vezes}: conectado`);
```

```js vigia.mjs
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
rmSync("vezes.txt", { force: true });
let saiu;
do {
  saiu = spawnSync("node", ["frageis.mjs"], { stdio: "inherit" }).status;
  console.log(saiu === 0 ? "vigia: terminou bem, não religo" : "vigia: caiu, religando");
} while (saiu !== 0);
```

O resultado:

```text saída
  tentativa 1: sem rede, saindo com erro
vigia: caiu, religando
  tentativa 2: sem rede, saindo com erro
vigia: caiu, religando
  tentativa 3: conectado
vigia: terminou bem, não religo
```

## No dia a dia

| Quero | Comando |
| --- | --- |
| Ver se está de pé | `systemctl status cloudflared` |
| Ler os registros | `journalctl -u cloudflared -f` |
| Reiniciar | `sudo systemctl restart cloudflared` |
| Mudar uma opção | `sudo systemctl edit --full cloudflared.service` |

## Atualizando

Em dezembro de 2026, a Cloudflare dá suporte às versões lançadas no **último ano**. No Debian e no Ubuntu, instalado pelo repositório oficial:

```text no servidor
sudo apt-get update && sudo apt-get install --only-upgrade cloudflared
sudo systemctl restart cloudflared
```

O reinício **derruba as conexões** por alguns segundos. Para não ter pausa, rode [duas cópias](/conceitos/varias-copias-do-tunnel) em máquinas diferentes e atualize uma de cada vez.

> [!nao] Quanto de máquina
>
> A documentação sugere 4 GB de memória e 4 núcleos por cópia para quem tem tráfego alto, e estima uns 750 Mbps por cópia. Para um site pequeno, ele roda até num Raspberry Pi.

> [!atencao] O token aparece na lista de processos
>
> Escrito na linha de comando, o token pode ser lido por outros usuários da máquina com `ps`. Em servidor dividido, prefira a variável de ambiente `TUNNEL_TOKEN` num arquivo que só o root leia, ou um túnel com arquivo de credencial.
