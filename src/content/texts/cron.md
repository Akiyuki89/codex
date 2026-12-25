O **cron** executa comandos em horários definidos. É simples e está em quase todo servidor Linux.

```bash
crontab -e     # edita os agendamentos do seu usuário
crontab -l     # lista
```

> [!nao] Cuidado com crontab -r
>
> O `-r` apaga **todos** os agendamentos, sem confirmação, e fica ao lado do `-e` no teclado.

## A expressão

```text
┌───────── minuto (0-59)
│ ┌─────── hora (0-23)
│ │ ┌───── dia do mês (1-31)
│ │ │ ┌─── mês (1-12)
│ │ │ │ ┌─ dia da semana (0-7, 0 e 7 são domingo)
0 2 * * *  /opt/scripts/backup.sh
```

- **`0 2 * * *`:** todo dia às 2h.
- **`*/15 * * * *`:** a cada 15 minutos.
- **`30 8 * * 1-5`:** de segunda a sexta, às 8h30.
- **`0 0 1 * *`:** no dia 1º de cada mês.
- **`@reboot`:** quando a máquina inicia.

> [!atencao] Dia do mês e dia da semana juntos
>
> Se os dois forem preenchidos, basta **um** combinar. `0 9 13 * 5` roda todo dia 13 **e** toda sexta, e não só na sexta-feira 13.

## Funciona no terminal, falha no cron

O cron não lê o seu `.bashrc`. O shell é o `sh`, a pasta é a sua pasta pessoal, e o `PATH` é outro: o Node instalado com o NVM, por exemplo, não é encontrado.

```bash
0 2 * * * /usr/bin/node /opt/jobs/relatorio.js >> /var/log/relatorio.log 2>&1
```

Use caminhos completos e guarde a saída. Sem isso, o erro vai para um e-mail local que ninguém lê, ou se perde.

O sinal `%` tem significado especial no crontab. Escreva `\%`, como em `date +\%F`.

## Uma execução por vez

Se a tarefa demora mais do que o intervalo, a próxima começa com a anterior ainda rodando. O `flock` impede:

```bash
*/5 * * * * flock -n /run/lock/sync.lock /opt/jobs/sync.sh
```

Com `-n`, quem chega depois desiste na hora e termina com código 1.

## Antes de confiar

- **Fuso:** confira com `timedatectl`. É a causa clássica de "o cron não rodou".
- **Alerta:** saiba quando a tarefa **não** rodou. Um aviso só de erro não pega isso.
- **Vários servidores:** o mesmo cron em três máquinas roda três vezes. Use uma trava compartilhada ou um agendador central.
- **Conferir:** veja as execuções com `journalctl -u cron --since today`. No Fedora e no RHEL, o nome é `crond`.
