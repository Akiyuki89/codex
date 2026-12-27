> [!definicao]
>
> O **`ansible.cfg`** é o arquivo de **ajustes** do Ansible: onde está o inventário, com que usuário entrar, quantos servidores atender por vez. Dois comandos ajudam: o **`ansible-config`** mostra os ajustes em vigor, e o **`ansible-doc`** é o manual dos módulos.

> [!analogia] O bilhete na geladeira
>
> Há um bilhete na porta da geladeira, outro na gaveta e um terceiro na recepção do prédio. Você lê **o primeiro que achar** e para por aí. Não junta os três. Se alguém falar com você na hora, a fala vale mais que o bilhete.

```animacao
bilhete-na-geladeira-ansible
```

## Qual arquivo vale

O Ansible procura nesta ordem e **para no primeiro**:

1. O caminho na variável de ambiente `ANSIBLE_CONFIG`.
2. `ansible.cfg` na **pasta atual**.
3. `~/.ansible.cfg`, na sua pasta pessoal.
4. `/etc/ansible/ansible.cfg`.

Guarde um `ansible.cfg` **dentro de cada projeto**, no Git. Assim, todo mundo roda igual.

## Um arquivo comentado

```ini ansible.cfg
[defaults]
inventory = inventario.yml
remote_user = chef
interpreter_python = auto_silent
forks = 20
callback_result_format = yaml

[ssh_connection]
pipelining = true
```

| Ajuste | Para quê |
| --- | --- |
| `inventory` | Dispensa o `-i` em todo comando |
| `remote_user` | Com que usuário entrar no servidor |
| `interpreter_python` | Procura o Python sem avisar a cada vez |
| `forks` | Quantos servidores atender ao mesmo tempo (o padrão é 5) |
| `callback_result_format` | Mostra resultados em YAML, mais legível que JSON |
| `pipelining` | [Menos viagens](/conceitos/ansible-mais-rapido) por tarefa |

## O que está valendo agora

```bash
ansible-config dump --only-changed 2> /dev/null
```

```text
CONFIG_FILE() = /projeto/ansible.cfg
DEFAULT_FORKS(/projeto/ansible.cfg) = 20
DEFAULT_HOST_LIST(/projeto/ansible.cfg) = ['/projeto/inventario.yml']
DEFAULT_REMOTE_USER(/projeto/ansible.cfg) = chef
INTERPRETER_PYTHON(/projeto/ansible.cfg) = auto_silent

CALLBACK:
========

default:
_______
result_format(/projeto/ansible.cfg) = yaml

minimal:
_______
result_format(/projeto/ansible.cfg) = yaml

CONNECTION:
==========

ssh:
___
pipelining(/projeto/ansible.cfg) = True
remote_user(/projeto/ansible.cfg) = chef
```

Entre parênteses vem **a origem** de cada valor. É a primeira coisa a olhar quando um ajuste parece ignorado.

O `2> /dev/null` esconde avisos sobre peças antigas do próprio Ansible, que não dizem respeito ao seu projeto.

Quase todo ajuste tem também uma variável de ambiente, e ela **vence o arquivo**:

```bash
ANSIBLE_FORKS=50 ansible-config dump --only-changed 2> /dev/null | grep FORKS
```

```text
DEFAULT_FORKS(env: ANSIBLE_FORKS) = 50
```

## O manual no terminal

```bash
ansible-doc ansible.builtin.file 2> /dev/null | grep -A 24 '^EXAMPLES'
```

```text
EXAMPLES:
- name: Change file ownership, group and permissions
  ansible.builtin.file:
    path: /etc/foo.conf
    owner: foo
    group: foo
    mode: '0644'

- name: Change file group using gid
  ansible.builtin.file:
    path: /etc/bar.conf
    group: "1000"

- name: Give insecure permissions to an existing file
  ansible.builtin.file:
    path: /work
    owner: root
    group: root
    mode: '1777'

- name: Create a symbolic link
  ansible.builtin.file:
    src: /file/to/link/to
    dest: /path/to/symlink
    owner: foo
```

- **`ansible-doc nome`** — o manual completo, com exemplos no fim.
- **`ansible-doc -s nome`** — só os argumentos, prontos para copiar.
- **`ansible-doc -l`** — a lista de todos os módulos instalados.
- **`ansible-doc -t lookup -l`** — a lista de um tipo de plugin: `lookup`, `filter`, `callback`, `connection`.

Procurar um módulo de que você só lembra um pedaço:

```bash
ansible-doc -l ansible.builtin 2>/dev/null | grep -i file | head -6
```

```text
ansible.builtin.assemble               Assemble configuration files from fr...
ansible.builtin.blockinfile            Insert/update/remove a text block su...
ansible.builtin.copy                   Copy files to remote locations
ansible.builtin.fetch                  Fetch files from remote nodes
ansible.builtin.file                   Manage files and file properties
ansible.builtin.find                   Return a list of files based on spec...
```

## Criar um arquivo do zero

```bash
ansible-config init --disabled > ansible.cfg
```

Ele escreve **todos** os ajustes que existem, desligados por comentário. Serve para consulta. No seu projeto, deixe só as linhas que você entende.

> [!nao] Um erro comum
>
> Rodar o playbook de outra pasta. O Ansible procura o `ansible.cfg` na pasta **em que você está**, e não na do playbook. Sem achar o arquivo, ele também não acha o inventário e avisa que só existe o `localhost`.

> [!atencao] Pasta aberta para todos
>
> Se a pasta do projeto puder ser escrita por qualquer usuário, o Ansible **ignora** o `ansible.cfg` de lá e avisa. É proteção: outra pessoa poderia plantar um arquivo com comandos maldosos. Acontece muito no WSL, em pastas do Windows (`/mnt/c`). Mova o projeto para dentro do Linux ou aponte com `ANSIBLE_CONFIG`.
