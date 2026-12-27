> [!definicao]
>
> Um **comando ad hoc** (latim para “só para isto”) é uma tarefa **única**, dada direto no terminal com o programa `ansible`. Não há arquivo e não fica registro.

> [!analogia] Gritar da porta da cozinha
>
> “Quem está com o forno ligado?” Todos respondem de uma vez, e pronto. Ninguém escreve uma receita para isso. Já a feijoada de sábado, que se repete toda semana, merece ir para o caderno.

```animacao
grito-da-porta-ansible
```

## A forma

```text
ansible   web   -m ansible.builtin.command   -a "uptime"   -b
          alvo      módulo                       argumentos    como root
```

| Parte | Diz |
| --- | --- |
| alvo | Um nome, um grupo ou um [padrão](/conceitos/patterns-do-ansible) |
| `-m` | O módulo. Sem ele, vale o `command` |
| `-a` | Os argumentos: um comando ou pares `chave=valor` |
| `-b` | Virar administrador, com o [become](/conceitos/become-no-ansible) |

## O primeiro: ping

```bash
ansible web -m ansible.builtin.ping
```

```text
web1 | SUCCESS =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: false
    ping: pong
web2 | SUCCESS =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: false
    ping: pong
```

Apesar do nome, não é o `ping` da rede. Ele prova o caminho inteiro: a conexão SSH abriu, o usuário entrou e o Python do servidor respondeu.

## Perguntar

```bash
ansible all -a "uptime -s"
ansible web1 -m ansible.builtin.stat -a "path=/etc/hostname get_checksum=false" | grep -E "exists|size|mode"
```

```text
web2 | CHANGED | rc=0 >>
2026-12-27 03:51:22
web1 | CHANGED | rc=0 >>
2026-12-27 03:51:22
db1 | CHANGED | rc=0 >>
2026-12-27 03:51:22
        block_size: 4096
        exists: true
        mode: '0644'
        size: 5
```

O `CHANGED` do `uptime` assusta, mas nada mudou. O módulo `command` não sabe o que o seu programa fez, então avisa por precaução. O [próximo artigo](/conceitos/command-ou-shell-no-ansible) explica.

## Agir

```bash
ansible web -b -m ansible.builtin.file -a "path=/srv/fotos state=directory mode=0755"
```

```text
web1 | CHANGED =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: true
    gid: 0
    group: root
    mode: '0755'
    owner: root
    path: /srv/fotos
    size: 4096
    state: directory
    uid: 0
web2 | CHANGED =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: true
    gid: 0
    group: root
    mode: '0755'
    owner: root
    path: /srv/fotos
    size: 4096
    state: directory
    uid: 0
```

Rode de novo e virá `SUCCESS` no lugar de `CHANGED`: com um módulo de verdade, a [idempotência](/conceitos/idempotencia-no-ansible) também vale aqui.

Não tem certeza? Ensaie com `--check`, que diz o que mudaria sem mudar:

```bash
ansible web1 -b -m ansible.builtin.file -a "path=/srv/fotos state=absent" --check
```

```text
web1 | CHANGED =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: true
    gid: 0
    group: root
    mode: '0755'
    owner: root
    path: /srv/fotos
    size: 4096
    state: directory
    uid: 0
```

## Escolher o formato da resposta

- **`-o`** — uma linha por servidor, boa para passar no `grep`. Está marcada para sair numa versão futura.
- **`-v`** até **`-vvvv`** — cada letra conta mais detalhes.
- **`callback_result_format = yaml`**, no `ansible.cfg` — troca o JSON por YAML, como nesta trilha.
- **`-f 20`** — fala com 20 servidores por vez, em vez de 5.

## Quando parar de gritar

| Situação | Use |
| --- | --- |
| “Quanto espaço tem no disco de todos?” | Ad hoc |
| “Reinicie o nginx dos três, agora” | Ad hoc |
| Você digitou o mesmo comando pela segunda vez | [Playbook](/conceitos/playbooks-do-ansible) |
| Alguém vai perguntar “o que foi feito aqui?” | Playbook |

> [!nao] Um erro comum
>
> Esquecer as aspas em volta do `-a`. O terminal separa as palavras, e o Ansible recebe só a primeira. Escreva `-a "df -h /"`, e não `-a df -h /`.

> [!atencao] Um grito para todos é um grito para todos
>
> `ansible all -b -a "reboot"` desliga a casa inteira de uma vez, inclusive o banco. Antes de agir em grupo, confira a lista com `--list-hosts` e comece por **um** servidor.
