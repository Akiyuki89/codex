Há dois lugares para procurar: o **journal** do systemd e os arquivos em `/var/log`.

## journalctl

Tudo o que um serviço do systemd escreve na saída vai para o journal.

```bash
journalctl -u nginx                    # de um serviço
journalctl -u nginx -f                 # ao vivo
journalctl -u nginx -n 100 --no-pager  # as últimas 100 linhas
journalctl -u nginx --since "1 hour ago"
journalctl --since "2026-11-08 09:00" --until "2026-11-08 10:00"
journalctl -p err -b                   # erros desde o último boot
journalctl -b -1                       # do boot anterior
journalctl -k                          # só mensagens do kernel
```

As opções se combinam: `journalctl -u minha-api -p err --since today`.

> [!sim] A máquina reiniciou sozinha?
>
> `journalctl -b -1 -e` abre o fim do log do boot anterior: as últimas coisas que aconteceram antes de cair.

## Arquivos em /var/log

- **`syslog`:** mensagens gerais, no Ubuntu.
- **`auth.log`:** logins e uso do sudo.
- **`nginx/`:** acessos e erros do nginx.
- **`apt/`:** o que foi instalado e quando.

No RHEL, os dois primeiros se chamam `messages` e `secure`. O Debian e o Fedora atuais usam só o journal, então esses dois arquivos podem nem existir.

## Não deixe encher o disco

Um log sem limite enche o disco e derruba o banco junto com a aplicação.

### No journal

```bash
journalctl --disk-usage              # quanto ocupa
sudo journalctl --vacuum-size=500M   # reduz para 500 MB
```

Para um limite fixo, use `SystemMaxUse=500M` em `/etc/systemd/journald.conf`.

### Em arquivos

O **logrotate** guarda os antigos, comprime e apaga os vencidos.

```text /etc/logrotate.d/minha-api
/var/log/minha-api/*.log {
    daily
    rotate 14
    compress
    delaycompress
    missingok
    notifempty
    copytruncate
}
```

---

O `copytruncate` copia e esvazia o arquivo original. Ele evita reiniciar a aplicação, mas pode perder as linhas escritas durante a cópia. Teste a regra com `sudo logrotate -d /etc/logrotate.d/minha-api`, que só simula.

> [!nao] O que nunca deve ir para o log
>
> Senhas, tokens, chaves, número de cartão e dados pessoais que não são necessários. O log é copiado, enviado para outros sistemas e lido por muita gente.

Em aplicações, escreva **logs estruturados** em JSON, com horário e fuso, nível e um identificador da requisição.
