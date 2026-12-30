> [!definicao]
>
> O **sudo** permite rodar um programa como administrador, conforme regras. O **SUID** é uma marca no arquivo: **qualquer um** que o execute roda com o poder do dono. Nos dois, se o programa faz mais do que se imaginava, o poder vai junto.

> [!analogia] O avô que emprestou a caminhonete “só para buscar areia”
>
> A regra era clara: *só para areia*. Só que a caminhonete anda para qualquer lado, e a chave abre também o portão do sítio. O neto buscou a areia. Depois, já que estava com ela, foi à praia. O avô emprestou uma **viagem**. Entregou um **veículo**.

```animacao
caminhonete-do-avo
```

## O sudo, lido com desconfiança

Uma regra parece pequena porque cita **um** programa. A pergunta certa: *o que mais esse programa sabe fazer?*

| Regra permite | Parece | Também faz |
| --- | --- | --- |
| um editor de texto | editar um arquivo | abrir outros e chamar programas |
| `less`, `man` | ler | chamar programas |
| `find`, `awk`, `tar` | procurar, filtrar, guardar | executar outros comandos |
| `systemctl` | reiniciar um serviço | com uma unidade gravável, qualquer coisa |
| um script seu | uma tarefa | o que estiver escrito nele **hoje** |

Existe um catálogo público dessas capacidades, o **GTFOBins**. Quem ataca consulta. Use do outro lado: se um programa da sua lista de sudo está lá, a regra vale como **administrador completo**.

Um exame das regras:

```py sudoers.py
import re

FAZ_MAIS = {"vim", "vi", "nano", "less", "man", "find", "awk", "tar", "python3", "perl", "env", "tee", "cp"}
GRAVAVEIS = {"/srv/scripts/copia.sh"}                     # veio de: find <pasta> -perm /g=w,o=w

for l in open("regras"):
    m = re.match(r"(\S+)\s+\S+=\(\S+\)\s*(NOPASSWD:)?\s*(.+)", l.strip())
    if not m:
        continue
    quem, sem_senha, cmd = m.groups()
    prog = cmd.split()[0].rsplit("/", 1)[-1]
    notas = []
    if cmd == "ALL":
        notas.append("poder total")
    if prog in FAZ_MAIS:
        notas.append(f"{prog} chama outros programas: vale como poder total")
    if "*" in cmd:
        notas.append("curinga aceita ../ e mais de um argumento")
    if cmd.split()[0] in GRAVAVEIS:
        notas.append("script que outros podem alterar")
    if sem_senha and notas:
        notas.append("e sem senha")
    print(f"{quem:<8}{cmd[:44]:<46}{'; '.join(notas) or 'ok'}")
```

O resultado:

```text saída
regras: parsed OK
eva     ALL                                           poder total
leo     /usr/bin/systemctl restart portal             ok
lia     /usr/bin/vim /etc/portal/avisos.txt           vim chama outros programas: vale como poder total; e sem senha
backup  /srv/scripts/copia.sh                         script que outros podem alterar; e sem senha
davi    /usr/bin/cat /var/log/portal/*                curinga aceita ../ e mais de um argumento
suporte ALL                                           poder total; e sem senha
```

O `visudo -c` aprovou o arquivo: a **sintaxe** está certa. Ele não julga a ideia.

Os consertos:

- **Lia** precisa editar um arquivo. Use `sudoedit`, que abre uma cópia no editor **dela**, sem o poder. Ou dê ao grupo dela permissão no arquivo, e tire o sudo da história.
- **Davi** precisa ler registros. Grupo `adm`, ou uma lista de permissões na pasta. Sem curinga.
- **backup**: o script passa a pertencer ao root, com permissão `755`, e a pasta também.
- **suporte**: conta de pessoa, com senha e segundo fator. Contas genéricas não respondem “quem foi?”.

## O SUID

Alguns programas precisam dele. O `passwd` muda um arquivo que só o root escreve. A lista de um Ubuntu enxuto cabe em uma tela:

```bash
find / -xdev -perm -4000 -type f -printf '%f\n' 2>/dev/null | sort | paste -sd' '
```

```text saída
chfn chsh dbus-daemon-launch-helper gpasswd mount newgrp passwd polkit-agent-helper-1 ssh-keysign su sudo umount
```

Guarde essa lista. O exame é a **diferença**. Um arquivo novo, plantado para o teste, com um programa que só diz a hora:

```bash suid.sh
find / -xdev -perm -4000 -type f 2>/dev/null | sort > agora.txt
[ -f base.txt ] || cp agora.txt base.txt
comm -13 base.txt agora.txt | while read -r f; do
  echo "NOVO $f  dono $(stat -c %U "$f"), pacote: $(dpkg -S "$f" 2>/dev/null | cut -d: -f1 || true)"
done
```

```text saída
NOVO /opt/lab/hora  dono root, pacote: 
```

“Pacote” vazio quer dizer que nenhum programa instalado o reconhece. Um SUID **sem pacote** é prioridade máxima: ou é um atalho de alguém da equipe, ou é [persistência](/conceitos/persistencia-onde-o-invasor-se-esconde).

Para reduzir:

- [ ] tirar a marca do que ninguém usa: `chmod u-s`. Em servidor, `chfn` e `chsh` costumam sobrar;
- [ ] montar `/tmp`, `/home` e `/dev/shm` com `nosuid`;
- [ ] serviços com `NoNewPrivileges=yes`: para eles, o SUID deixa de funcionar;
- [ ] **nunca** pôr SUID em script ou em cópia de um shell.

## E as falhas do próprio sudo

Em 2025, o [CVE-2025-32463](/conceitos/vulnerabilidade-conhecida-do-cve-ao-laboratorio) dava poder total a quem nem estava nas regras. A auditoria perfeita não cobre isso. Atualizar, sim.

## Perceber

- uso de sudo por quem nunca usou, ou de um programa da lista “faz mais”;
- processo do **root** cujo pai é um editor ou um `less`;
- mudança em `/etc/sudoers` e `/etc/sudoers.d`;
- arquivo que **ganhou** a marca SUID: o auditd vê o `chmod`.

No ATT&CK, *Abuse Elevation Control Mechanism*. Para o lado ofensivo, há salas de escalada de privilégios no TryHackMe e no Hack The Box, em máquinas próprias.

> [!nao] Regras de exemplo
>
> O arquivo foi conferido, e não instalado. O SUID plantado mostrava a hora e foi removido na mesma linha. O catálogo é citado para revisão, e o artigo não traz os comandos dele.

> [!atencao] Pergunte para que serve
>
> Leia o sudoers em voz alta com o time: “a Lia pode editar os avisos”. Agora leia o que está escrito. Quando as duas frases não batem, há trabalho a fazer.

## Fontes

- [sudo: manual do sudoers](https://www.sudo.ws/docs/man/sudoers.man/)
- [ATT&CK: Setuid e Setgid](https://attack.mitre.org/techniques/T1548/001/)
