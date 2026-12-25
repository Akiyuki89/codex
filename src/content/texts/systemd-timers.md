Um **timer** é o agendador do systemd. Dá um pouco mais de trabalho para criar do que o cron, e em troca você ganha logs, status e controle.

## Dois arquivos

O `.service` diz **o que** fazer. O `.timer`, de mesmo nome, diz **quando**.

```ini /etc/systemd/system/limpeza.service
[Unit]
Description=Limpa arquivos antigos

[Service]
Type=oneshot
User=app
ExecStart=/opt/scripts/limpeza.sh
```

```ini /etc/systemd/system/limpeza.timer
[Unit]
Description=Limpeza todo dia

[Timer]
OnCalendar=*-*-* 02:00:00
Persistent=true
RandomizedDelaySec=10min

[Install]
WantedBy=timers.target
```

- **`Persistent`:** se a máquina estava desligada na hora, roda assim que ela ligar.
- **`RandomizedDelaySec`:** espalha o início, para cem servidores não começarem juntos.
- **`Type=oneshot`:** a tarefa roda e termina.

Habilite o **timer**, e não o serviço:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now limpeza.timer
systemctl list-timers                # próximas execuções
sudo systemctl start limpeza         # roda agora, para testar
journalctl -u limpeza                # o que aconteceu
```

## Confira a expressão

```bash
systemd-analyze calendar 'Mon..Fri 08:30'
```

```text Resultado
Normalized form: Mon..Fri *-*-* 08:30:00
    Next elapse: Thu 2026-12-24 08:30:00 UTC
       From now: 15h left
```

Também dá para contar a partir de um evento: `OnBootSec=5min` ou `OnUnitActiveSec=1h`.

## Timer ou cron?

| | Cron | Timer |
| --- | --- | --- |
| **Criar** | Uma linha | Dois arquivos |
| **Logs** | Você cuida | No `journalctl` |
| **Execução dupla** | Precisa do `flock` | Não acontece: é a mesma unit |
| **Máquina desligada** | Perde a execução | `Persistent=true` recupera |
| **Limites de CPU e memória** | Não | Sim |

> [!sim] Na prática
>
> Tarefa simples e pessoal: cron. Tarefa importante de um servidor: timer.
