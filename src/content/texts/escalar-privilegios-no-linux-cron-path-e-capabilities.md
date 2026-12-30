> [!definicao]
>
> Uma tarefa do **cron** roda sozinha, muitas vezes como root. O **PATH** é a lista de pastas onde o sistema procura programas. As **capabilities** são pedaços do poder do root dados a um arquivo. Nos três, o risco é alguém sem poder influenciar algo que roda **com** poder.

> [!analogia] A receita na parede da padaria
>
> Às quatro da manhã, o padeiro faz o que está escrito na folha da parede, meio dormindo. Quem alcança a parede escolhe o pão do dia. Não foi preciso ter a chave da cozinha, nem saber fazer pão. Bastou uma caneta, na véspera.

```animacao
receita-na-parede
```

## Cron: a corrente inteira

A tarefa aponta para um script. Alguém confere a permissão do script e fica tranquilo. Só que é preciso conferir **quatro** coisas:

1. o arquivo da tarefa;
2. o script que ela chama;
3. **cada pasta** do caminho. Quem grava na pasta pode trocar o arquivo;
4. o que o script chama por dentro.

```py cron.py
import os
import re
import stat
from pathlib import Path

BASE = Path.cwd()

def mexivel(p):
    s = p.stat()
    return s.st_uid != 0 or s.st_mode & (stat.S_IWGRP | stat.S_IWOTH)

for l in open("tarefas"):
    script = Path(l.split()[6])
    nota = []
    for p in (script, *script.parents):
        if p == BASE:                                    # no servidor real, suba até a raiz
            break
        if mexivel(p):
            nota.append(f"outros alteram {p.relative_to(BASE)}")
    for n, linha in enumerate(script.read_text().splitlines(), 1):
        prog = re.match(r"([\w.-]+)(\s|$)", linha)
        if prog and prog[1] not in {"cd", "echo", "exit", "set", "if", "then", "fi"}:
            nota.append(f"linha {n} chama '{prog[1]}' sem caminho completo")
    print(f"{script.relative_to(BASE)!s:<22}{'; '.join(nota) or 'ok'}")
```

O resultado:

```text saída
cr/bom/copia.sh       ok
cr/aberta/limpa.sh    outros alteram cr/aberta
cr/bom/relatorio.sh   linha 3 chama 'gerar-relatorio' sem caminho completo
```

O `limpa.sh` está com a permissão perfeita e mora em uma pasta aberta. Quem pode gravar na pasta **renomeia** o original e põe outro no lugar. Esse é o erro que as revisões mais perdem.

## PATH: quem é “gerar-relatorio”?

Quando se escreve só o nome, o sistema procura nas pastas do PATH, **em ordem**, e usa o primeiro que achar:

```bash
PATH=$PWD/pa/usuario:$PWD/pa/sistema:$PATH gerar
PATH=$PWD/pa/sistema:$PWD/pa/usuario:$PATH gerar
$PWD/pa/sistema/gerar
```

```text saída
sou o do usuário
sou o do sistema
sou o do sistema
```

Mesmo comando, programas diferentes. Se a primeira pasta aceita gravação de outros, eles escolhem o que o root executa. As regras:

- em script de root, **caminho completo**, ou um `PATH=` fixo na primeira linha;
- nunca `.` (a pasta atual) no PATH;
- nenhuma pasta gravável no PATH do root. Confira:

```bash
sudo -i sh -c 'echo $PATH' 2>/dev/null | tr : '\n' | while read -r d; do
  if [ -d "$d" ]; then stat -L -c '%A %U %n' "$d"; fi
done
```

```text saída
drwxr-xr-x root /usr/local/sbin
drwxr-xr-x root /usr/local/bin
drwxr-xr-x root /usr/sbin
drwxr-xr-x root /usr/bin
drwxr-xr-x root /sbin
drwxr-xr-x root /bin
```

Todas do root, sem gravação para outros. Está certo.

## Capabilities: root em fatias

O poder do root foi dividido em cerca de quarenta pedaços. É ótimo: um servidor web pode abrir a porta 80 com **um** pedaço, sem ser root. O problema é que alguns pedaços valem o inteiro:

| Pedaço | Permite | Risco em um programa geral |
| --- | --- | --- |
| `cap_net_bind_service` | porta abaixo de 1024 | baixo |
| `cap_net_raw` | pacotes crus | médio |
| `cap_dac_read_search` | ler qualquer arquivo | **alto** |
| `cap_setuid` | trocar de usuário | **total** |
| `cap_sys_admin` | dezenas de coisas | **total** |

O exame, com um arquivo plantado e inofensivo:

```bash caps.sh
getcap -r /usr /opt "$PWD" 2>/dev/null | while read -r f c; do
  case "$c" in
    *setuid*|*sys_admin*|*dac_*|*sys_ptrace*) n="REVISAR JÁ" ;;
    *) n="conferir motivo" ;;
  esac
  echo "$n: $(basename "$f") $c"
done
```

```text saída
conferir motivo: gst-ptp-helper cap_net_bind_service,cap_net_admin,cap_sys_nice=ep
REVISAR JÁ: hora cap_dac_read_search=ep
```

O primeiro resultado veio com um pacote do sistema, um auxiliar de vídeo com três pedaços. O segundo foi plantado. Uma capability alta em um interpretador, como Python ou Perl, equivale a entregar a máquina.

Prefira dar o pedaço ao **serviço**, no systemd, e não ao arquivo: `AmbientCapabilities=CAP_NET_BIND_SERVICE`, com `CapabilityBoundingSet=` limitando o resto.

## Perceber

- mudança em `/etc/cron*`, `/var/spool/cron` e unidades do systemd;
- alteração em script que o root executa, feita por outro usuário;
- uso de `setcap`;
- programa do root rodando a partir de `/tmp`, `/home` ou de uma pasta gravável.

- [ ] Exame da corrente inteira, toda semana.
- [ ] Scripts de root em `/usr/local/sbin`, do root, `755`.
- [ ] Lista de capabilities com motivo.
- [ ] Tarefa agendada sem dono vai embora.

> [!nao] Tudo em uma pasta
>
> As tarefas foram lidas, e não agendadas. As marcas foram postas em uma cópia do `date` e removidas em seguida.

> [!atencao] Siga uma tarefa até o fim
>
> Escolha a tarefa mais antiga do servidor e abra tudo o que ela chama. Costuma aparecer uma pasta de alguém que saiu há três anos.

## Fontes

- [Manual: capabilities](https://man7.org/linux/man-pages/man7/capabilities.7.html)
- [ATT&CK: cron](https://attack.mitre.org/techniques/T1053/003/)
