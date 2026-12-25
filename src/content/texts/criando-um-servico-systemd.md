Um arquivo `.service` diz ao systemd como rodar a sua aplicação: com qual usuário, em qual pasta e o que fazer se ela cair.

```animacao
systemd-reinicia-servico
```

## O arquivo

```ini /etc/systemd/system/minha-api.service
[Unit]
Description=Minha API
Wants=network-online.target
After=network-online.target

[Service]
User=app
WorkingDirectory=/opt/minha-api
EnvironmentFile=/etc/minha-api.env
ExecStart=/usr/bin/node server.js
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target
```

- **`User`:** a conta que roda o programa. Nunca use root sem necessidade.
- **`ExecStart`:** o comando, com o **caminho completo** do programa.
- **`Restart`:** `on-failure` reinicia quando o processo falha, e não quando você o para.
- **`WantedBy`:** diz em que momento do boot ele entra. É o que o `enable` usa.

`After` só define a **ordem**. Quem pede que o outro seja iniciado é o `Wants` ou o `Requires`. Por isso as duas linhas da rede aparecem juntas.

## Ativar

```bash
sudo systemctl daemon-reload            # relê os arquivos
sudo systemctl enable --now minha-api   # inicia e habilita
systemctl status minha-api
journalctl -u minha-api -f              # logs ao vivo
```

> [!atencao] Mudou o arquivo?
>
> Rode `daemon-reload` **e** `restart`. Sem o primeiro, o systemd continua usando a versão antiga e só mostra um aviso.

## Segredos

Não escreva senhas no `.service`, que qualquer usuário da máquina consegue ler. Use um arquivo à parte, legível só pelo root. O systemd lê o arquivo antes de trocar para o usuário `app`.

```bash
sudo install -m 600 /dev/null /etc/minha-api.env
sudoedit /etc/minha-api.env
```

## Quando ele não para de cair

O systemd desiste depois de 5 inícios em 10 segundos, e o status mostra *Start request repeated too quickly*. Isso é bom: evita esconder um erro de configuração.

```bash
journalctl -u minha-api -n 50 --no-pager   # descubra o motivo
sudo systemctl reset-failed minha-api      # zera a contagem
sudo systemctl start minha-api
```

Com o `RestartSec=2` do exemplo, os reinícios ficam espaçados e o limite não chega a ser atingido. O serviço tenta para sempre, então tenha um alerta.

## Um pouco mais de proteção

Estas linhas limitam o que o processo alcança. Coloque em `[Service]`:

```ini
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes
```

Com `ProtectSystem=strict`, o sistema de arquivos fica só para leitura. Libere as pastas em que a aplicação grava, por exemplo com `ReadWritePaths=/var/lib/minha-api`.

> [!sim] Confira antes de subir
>
> `systemd-analyze verify arquivo.service` aponta erros de escrita, e `systemd-analyze security minha-api` mostra o que ainda dá para restringir.
