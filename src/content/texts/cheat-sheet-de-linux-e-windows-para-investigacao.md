> [!definicao]
>
> **Triagem** é a primeira olhada: poucos minutos para decidir se há algo errado e quanto. Esta cola serve para ela. Uma investigação formal começa pela [cadeia de custódia](/conceitos/cadeia-de-custodia).

> [!analogia] A chegada do bombeiro à casa
>
> Antes de qualquer mangueira, ele olha: há alguém dentro? Onde está quente? O gás está ligado? Que porta foi forçada? São quatro perguntas, na mesma ordem, em toda casa. A ordem existe porque algumas respostas desaparecem com a água.

```animacao
chegada-do-bombeiro
```

## Antes de digitar

```bash
mkdir -p /mnt/externo/caso-12
script -a /mnt/externo/caso-12/tela.txt    # grava tudo o que aparece
date --iso-8601=seconds; hostname; id
```

No PowerShell, `Start-Transcript -Path E:\caso-12\tela.txt` faz o mesmo papel.

## Quem está aqui?

| Pergunta | Linux | Windows (PowerShell) |
| --- | --- | --- |
| quem está conectado | `w` | `query user` |
| últimas entradas | `last -Fw \| head` | `Get-WinEvent -FilterHashtable @{LogName='Security';Id=4624} -MaxEvents 50` |
| entradas que falharam | `lastb -Fw \| head` | o mesmo, com `Id=4625` |
| quem é administrador | `getent group sudo` | `Get-LocalGroupMember Administrators` |
| contas com poder total | `awk -F: '$3==0' /etc/passwd` | `Get-LocalUser \| ? Enabled` |

Em Windows em português, o grupo se chama `Administradores`.

## O que está rodando?

| Pergunta | Linux | Windows |
| --- | --- | --- |
| árvore de processos | `ps -eo pid,ppid,user,lstart,cmd --forest` | `Get-CimInstance Win32_Process \| select ProcessId,ParentProcessId,CommandLine` |
| quem fala com a rede | `ss -tnp` | `Get-NetTCPConnection -State Established` |
| quem escuta | `ss -ltnp` | `Get-NetTCPConnection -State Listen` |
| de onde veio o programa | `ls -l /proc/PID/exe` | `(Get-Process -Id PID).Path` |
| programa apagado e ainda vivo | `ls -l /proc/*/exe 2>/dev/null \| grep deleted` | não há equivalente direto |

A última do Linux vale uma demonstração. Copiei um programa inofensivo, rodei e apaguei o arquivo:

```bash
cp /usr/bin/sleep ./relogio
./relogio 60 &
rm relogio
ls -l /proc/$!/exe | awk '{print $9, $10, $11, $12}'
```

```text saída
/proc/PID/exe -> /caso/relogio (deleted)
```

O `(deleted)` não prova nada sozinho, já que uma atualização causa o mesmo. Mas pede uma explicação. Enquanto o processo vive, dá para recuperar o arquivo copiando `/proc/PID/exe`.

## O que volta sozinho?

| Lugar | Linux | Windows |
| --- | --- | --- |
| serviços | `systemctl list-unit-files --state=enabled` | `Get-CimInstance Win32_Service \| select Name,PathName,StartMode` |
| tarefas | `ls -la /etc/cron.* /var/spool/cron; systemctl list-timers` | `Get-ScheduledTask \| ? State -ne Disabled` |
| ao entrar | `~/.bashrc`, `~/.profile`, `/etc/profile.d` | chaves `Run` e `RunOnce` do registro |
| chaves de acesso | `cat ~/.ssh/authorized_keys` | `administrators_authorized_keys` em `C:\ProgramData\ssh` |

No Windows, o **Autoruns**, da Sysinternals, junta tudo isso em uma tela e confere as assinaturas.

## O que mudou?

| Pergunta | Linux | Windows |
| --- | --- | --- |
| arquivos das últimas 24 h | `find /etc /usr/local /var/www -mtime -1 -type f -ls` | `gci C:\inetpub -Recurse -File \| ? LastWriteTime -gt (Get-Date).AddDays(-1)` |
| arquivo do sistema alterado | `dpkg -V` ou `rpm -Va` | `sfc /verifyonly` |
| programas com poder emprestado | `find / -xdev -perm -4000 -type f` | não se aplica |
| resumo de um arquivo | `sha256sum arquivo` | `Get-FileHash arquivo` |

O `dpkg -V` compara cada arquivo com o que o pacote instalou. Alterei um, de propósito, para mostrar:

```bash
dpkg -V cantina
```

```text saída
??5??????   /usr/bin/cantina
```

O `5` quer dizer que o resumo do conteúdo mudou. Silêncio quer dizer que está tudo como o pacote instalou: o outro arquivo dele, sem alteração, nem aparece.

## Os registros

| Pergunta | Linux | Windows |
| --- | --- | --- |
| um serviço, desde ontem | `journalctl -u ssh --since yesterday` | `Get-WinEvent -FilterHashtable @{LogName='System';StartTime=(Get-Date).AddDays(-1)}` |
| uso de poder administrativo | `journalctl _COMM=sudo` | evento 4672 |
| programas iniciados | `ausearch -m EXECVE -ts today` (com auditd) | evento 4688, ou Sysmon 1 |
| o registro foi apagado? | tamanho zero, buracos de horário | evento **1102** |

A lista completa está em [eventos do Windows que importam](/conceitos/eventos-do-windows-que-importam).

## Sinais que pedem uma segunda olhada

- programa rodando de `/tmp`, `/dev/shm` ou `AppData\Local\Temp`;
- nome parecido com o oficial: `svch0st`, `kworker` sem colchetes;
- Word ou navegador abrindo um terminal;
- conta de serviço com sessão interativa;
- conexão constante, de tempos em tempos, para um endereço sem nome.

Nenhum é prova. Dois juntos pedem para seguir a [confirmação de incidente](/conceitos/confirmar-um-incidente).

## Não faça

- [ ] Reiniciar “para ver se resolve”: a memória se perde.
- [ ] Instalar ferramentas no disco suspeito.
- [ ] Entrar com a conta de administrador do domínio: a senha fica ali.
- [ ] Apagar o arquivo estranho antes de copiar e tirar o resumo.

> [!nao] O que rodei
>
> Os comandos de Linux com saída nesta página rodaram em contêiner. Os do Windows vêm da documentação, sem execução aqui.

> [!atencao] Faça em um dia calmo
>
> Rode a lista em uma máquina saudável e guarde. Sem saber como é o normal, tudo parece suspeito às 3h da manhã.

## Fontes

- [Microsoft: Get-WinEvent](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.diagnostics/get-winevent)
- [Sysinternals Autoruns](https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns)
- [NIST SP 800-86](https://csrc.nist.gov/pubs/sp/800/86/final)
