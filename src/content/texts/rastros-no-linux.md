> [!definicao]
>
> No Linux, quase tudo é **arquivo de texto** em lugar conhecido. Investigar é saber **onde** olhar e o que cada arquivo prova. Aqui, a cópia do disco está em uma pasta chamada `evidencia/`, só para leitura.

> [!analogia] O acampamento abandonado
>
> O guarda chega e não há ninguém. Ele não sai chutando as cinzas. Olha de fora: a fogueira ainda morna, três marcas de barraca, um par de botas atrás da pedra. As botas **escondidas** interessam mais do que o lixo. Quem esconde botas pretende voltar.

```animacao
acampamento-abandonado
```

## Quem entrou?

O `wtmp` guarda entradas e saídas em formato próprio. O comando `last` lê o arquivo **da cópia**:

```bash
last -f evidencia/var/log/wtmp -i
```

```text saída
eva      pts/0        10.0.4.9         Mon Dec 28 08:02    gone - no logout
lia      pts/1        203.0.113.50     Mon Dec 28 03:12 - 03:34  (00:22)
eva      pts/0        10.0.4.9         Wed Dec 23 09:05 - 09:40  (00:35)
reboot   system boot  0.0.0.0          Sun Dec 20 07:01   still running
wtmp begins Sun Dec 20 07:01:00 2026
```

E o `auth.log` conta o resto, inclusive o que foi feito com `sudo`:

```bash
grep -E 'Accepted|COMMAND|new user' evidencia/var/log/auth.log | cut -c12-19,33-
```

```text saída
03:12:07 sshd[812]: Accepted password for lia from 203.0.113.50 port 50122 ssh2
03:15:30 sudo:      lia : TTY=pts/1 ; PWD=/home/lia ; USER=root ; COMMAND=/usr/bin/tee /etc/cron.d/atualiza
03:20:11 useradd[900]: new user: name=suporte2, UID=1002, GID=1002, home=/home/suporte2, shell=/bin/bash, from=/
08:02:44 sshd[1410]: Accepted publickey for eva from 10.0.4.9 port 51200 ssh2
```

No Red Hat e parecidos, o arquivo se chama `/var/log/secure`. Em sistemas novos, parte disso só existe no **journal**: leia com `journalctl --directory=evidencia/var/log/journal`.

## O que deixaram para voltar?

São sempre os mesmos lugares. Um roteiro que os percorre:

```py voltar.py
from pathlib import Path

R = Path("evidencia")

def diz(onde, o_que):
    print(f"{onde:<9} {o_que}")

for linha in (R / "etc/passwd").read_text().splitlines():
    nome, _, uid, *_, casca = linha.split(":")
    if uid == "0" and nome != "root":
        diz("CONTA", f"{nome} tem poder de root (uid 0)")

for arq in R.glob("home/*/.ssh/authorized_keys"):
    chaves = arq.read_text().splitlines()
    if len(chaves) > 1:
        diz("CHAVE", f"{arq.parts[2]} tem {len(chaves)} chaves: {', '.join(c.split()[-1] for c in chaves)}")

for arq in [R / "etc/crontab", *R.glob("etc/cron.d/*")]:
    diz("CRON", f"{arq.name}: {arq.read_text().strip()}")

for arq in R.glob("etc/systemd/system/*.service"):
    comando = next(l for l in arq.read_text().splitlines() if l.startswith("ExecStart="))[10:]
    if comando.startswith(("/tmp", "/dev/shm", "/var/tmp")) or "/." in comando:
        diz("SERVIÇO", f"{arq.name} roda {comando}")
```

O resultado:

```text saída
CONTA     backup2 tem poder de root (uid 0)
CHAVE     lia tem 2 chaves: lia@secretaria, root@srv
CRON      crontab: 17 * * * * root run-parts /etc/cron.hourly
CRON      atualiza: */10 * * * * root /usr/local/bin/atualiza
SERVIÇO   dbus-helper.service roda /tmp/.x/servico
```

Leia cada linha com calma:

- `backup2` com **uid 0** é um segundo root, com nome inocente.
- A Lia tem uma chave a mais, `root@srv`. O rótulo é um texto livre: não prova de quem é.
- O `crontab` é o do sistema. O `atualiza` chama um programa que ninguém conhece.
- `dbus-helper` parece coisa do sistema, e roda de uma pasta **escondida** em `/tmp`.

## O que mudou naquela noite?

A pergunta mais produtiva de todas. Arquivos modificados entre 3h e 4h:

```bash
find evidencia -type f -newermt '2026-12-28 03:00 -0300' ! -newermt '2026-12-28 04:00 -0300' \
  -printf '%TH:%TM  %P\n' | sort
```

```text saída
03:14  home/lia/.bash_history
03:15  etc/cron.d/atualiza
03:15  usr/local/bin/atualiza
03:18  etc/systemd/system/dbus-helper.service
03:18  home/lia/.ssh/authorized_keys
03:20  etc/passwd
```

Datas podem ser forjadas com `touch`. O disco guarda outra, a `ctime`, que esse comando não muda. Se a data de conteúdo é **anterior** à `ctime` por muito tempo, desconfie, e procure mais.

## Os programas do sistema são os originais?

Os pacotes trazem os hashes. Na cópia de um Debian ou Ubuntu:

```bash
dpkg --root=evidencia --verify
```

No Red Hat, `rpm -Va --root=/caminho/evidencia`. Saída vazia é boa notícia. Atenção: use o `dpkg` da **sua** máquina, e não o de dentro da evidência.

## O histórico do terminal

```text saída
#1798438460
ls /srv/matriculas
```

Só **um** comando. Pelo registro, sabemos que houve outros. O histórico é escrito quando a sessão **termina**, pode ser desligado e qualquer pessoa edita o próprio. Serve para confirmar, e nunca para dizer que algo **não** aconteceu.

## Onde mais

| Lugar | O quê |
| --- | --- |
| `/var/log/dpkg.log`, `/var/log/dnf.log` | programas instalados |
| `/var/log/nginx/`, `/var/log/apache2/` | acessos ao site |
| `~/.viminfo`, `~/.lesshst`, `~/.wget-hsts` | arquivos abertos, sites visitados |
| `/var/lib/docker/` | contêineres e seus registros |
| `/etc/ld.so.preload` | normalmente **não existe**; se existe, investigue |

- [ ] Entradas e horários
- [ ] Contas, uid 0 e chaves
- [ ] Cron, systemd e arquivos de perfil
- [ ] Mudanças na janela do incidente
- [ ] Verificação dos pacotes
- [ ] Buracos nos registros

> [!nao] Achar um e parar
>
> Aqui havia **cinco** jeitos de voltar: as contas `suporte2` e `backup2`, a chave, o cron e o serviço. Quem achasse só a conta mais visível deixaria os outros quatro. Veja [erradicar](/conceitos/erradicar-e-recuperar).

> [!atencao] Tenha um retrato de quando estava bem
>
> Rode o mesmo roteiro hoje, em cada servidor, e guarde. No dia ruim, comparar dois arquivos leva segundos.
