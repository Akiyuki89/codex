> [!definicao]
>
> **Fechar os caminhos** é reduzir o que uma conta comum, ou um serviço invadido, consegue fazer na máquina. O objetivo é que uma falha **pequena** continue pequena.

> [!analogia] A aula de química sem susto
>
> Um vidro vai quebrar. O professor sabe, só não sabe qual. Então cada experiência fica na sua capela, com vidro na frente e exaustor ligado. Os frascos são pequenos, e o armário dos ácidos fica trancado. Quando o vidro quebrou, na quinta, a turma ouviu um *tec*. E a aula continuou.

```animacao
aula-de-quimica
```

## A ordem que rende

| Passo | Fecha |
| --- | --- |
| 1. atualizar, inclusive o núcleo, e reiniciar | falhas conhecidas |
| 2. segredos com permissão mínima | o atalho mais usado |
| 3. revisar sudo, SUID, cron e capabilities | os empréstimos de poder |
| 4. isolar cada serviço | o alcance de uma invasão |
| 5. `nosuid`, `noexec`, `nodev` em pastas temporárias | o depósito do invasor |
| 6. registrar fora da máquina | o apagão das provas |

O primeiro passo fecha mais do que os outros cinco juntos. E é o que mais se adia, porque pede reinício. Marque um horário fixo no mês.

## Isolar um serviço

O systemd oferece dezenas de travas, e um comando que dá **nota**, de 0 (fechado) a 10 (aberto). O portal, como veio:

```ini antes.service
[Unit]
Description=Portal da escola

[Service]
ExecStart=/usr/bin/python3 /srv/portal/app.py
```

E depois:

```ini depois.service
[Unit]
Description=Portal da escola

[Service]
ExecStart=/usr/bin/python3 /srv/portal/app.py
User=portal
NoNewPrivileges=yes
CapabilityBoundingSet=
ProtectSystem=strict
ProtectHome=yes
ReadWritePaths=/srv/portal/enviados
PrivateTmp=yes
PrivateDevices=yes
ProtectKernelTunables=yes
ProtectKernelModules=yes
ProtectKernelLogs=yes
ProtectControlGroups=yes
ProtectClock=yes
ProtectHostname=yes
ProtectProc=invisible
RestrictNamespaces=yes
RestrictSUIDSGID=yes
RestrictRealtime=yes
RestrictAddressFamilies=AF_INET AF_INET6 AF_UNIX
LockPersonality=yes
SystemCallArchitectures=native
SystemCallFilter=@system-service
SystemCallFilter=~@privileged @resources
IPAddressDeny=any
IPAddressAllow=localhost 10.20.0.0/24
UMask=0077
```

O resultado:

```text saída
Overall exposure level for antes.service: 9.4 UNSAFE :-{
Overall exposure level for depois.service: 1.2 OK :-)
```

De “inseguro” para “ok”. O programa é **o mesmo**. O que mudou é o que ele alcança se alguém o invadir:

- não enxerga `/home`, e o resto do disco é só leitura;
- não ganha poder por SUID;
- não liga para a internet, o que atrapalha o [shell reverso](/conceitos/shell-reverso-entender-para-detectar);
- não carrega módulo no núcleo.

A nota mede **isolamento**, e não a qualidade do programa. Um portal com SQL injection e nota 1 continua com SQL injection. Só que o invasor fica em um quarto pequeno.

## Sem quebrar

**Uma trava por vez**

```fluxo
Copiar a unidade para homologação
Acrescentar três ou quatro linhas
Reiniciar e usar o sistema de verdade
Ler o registro: o que foi negado?
Ajustar, repetir, publicar
```

Ponha as linhas em um arquivo **à parte**, com `systemctl edit portal`. A atualização do pacote não apaga, e voltar atrás é remover um arquivo.

As que mais quebram: `MemoryDenyWriteExecute`, com Java, Node e outros que geram código enquanto rodam, e `SystemCallFilter`, com programas antigos. Deixe para o fim.

## Pastas temporárias

```text /etc/fstab
tmpfs  /tmp      tmpfs  rw,nosuid,nodev,noexec,size=1G  0 0
tmpfs  /dev/shm  tmpfs  rw,nosuid,nodev,noexec          0 0
```

O `noexec` impede executar **direto** o que foi baixado ali. Alguns instaladores reclamam. E um interpretador ainda lê o arquivo, então é um freio, e não um muro.

## E o núcleo

- [ ] `kernel.yama.ptrace_scope=1` ou mais: um processo não espia o outro.
- [ ] `kernel.kptr_restrict=2` e `kernel.dmesg_restrict=1`: menos pistas.
- [ ] `fs.protected_symlinks`, `protected_hardlinks` e `protected_regular` ligados. Costumam vir assim.
- [ ] AppArmor ou SELinux **ligado**, e não em modo de aviso esquecido.

## Conferir para sempre

Junte os exames dos artigos anteriores em um só, agendado, com saída vazia quando tudo está certo:

```bash confere.sh
n=0
avisa() { echo "ABERTO: $1"; n=$((n + 1)); }
sysctl -n fs.protected_symlinks 2>/dev/null | grep -qx 1 || avisa "protected_symlinks desligado"
find /etc/sudoers.d /etc/cron.d -type f -perm /022 2>/dev/null | grep -q . && avisa "arquivo gravável em sudoers.d ou cron.d"
awk -F: '$3 == 0 && $1 != "root"' /etc/passwd | grep -q . && avisa "outra conta com uid 0"
awk -F: '$2 == ""' /etc/shadow 2>/dev/null | grep -q . && avisa "conta sem senha"
grep -rqsE '^\s*PermitRootLogin\s+yes' /etc/ssh && avisa "root entra por ssh"
echo "$n itens abertos"
```

```text saída
0 itens abertos
```

Um exame que só fala quando algo abre é lido. Um relatório de oitenta páginas por semana, não. Para a versão completa, use as ferramentas que leem os [CIS Benchmarks](/conceitos/cis-benchmarks), como o Lynis e o OpenSCAP.

> [!nao] Nota sem rodar
>
> O `systemd-analyze` avaliou os arquivos, com a versão 255, sem iniciar o serviço. As travas de rede e de chamadas pedem teste no seu programa.

> [!atencao] Comece pelo pior
>
> Rode `systemd-analyze security` sem mais nada em um servidor e olhe os três de nota mais alta que **você** instalou. Os do sistema podem esperar.

## Fontes

- [systemd: `systemd-analyze security`](https://www.freedesktop.org/software/systemd/man/latest/systemd-analyze.html)
- [systemd: isolamento de execução](https://www.freedesktop.org/software/systemd/man/latest/systemd.exec.html)
