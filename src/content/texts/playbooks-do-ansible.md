> [!definicao]
>
> Um **playbook** é um arquivo YAML com a receita completa: **em quem** aplicar, **com que poder** e **que passos** seguir. Ele contém um ou mais ***plays***. Cada play liga um grupo de servidores a uma lista de **tarefas**.

> [!analogia] O roteiro da peça
>
> O diretor escreve: “Cena 1, com os **músicos**: entram, afinam, tocam. Cena 2, com os **atores**: entram, falam, saem.” O roteiro inteiro é o *playbook*. Cada cena é um *play*, com o seu elenco. Cada ação é uma *task*.

```animacao
roteiro-da-peca-ansible
```

## Uma receita com duas cenas

```yaml site.yml
- name: Cena 1, preparar o banco
  hosts: banco
  become: true
  tasks:
    - name: A pasta dos dados existe
      ansible.builtin.file:
        path: /srv/dados
        state: directory
        mode: "0700"

- name: Cena 2, preparar os servidores web
  hosts: web
  become: true
  vars:
    titulo: Cantina da Ana
  tasks:
    - name: A pasta do site existe
      ansible.builtin.file:
        path: /srv/site
        state: directory
        mode: "0755"

    - name: A página inicial está escrita
      ansible.builtin.copy:
        content: "<h1>{{ titulo }}</h1>\n"
        dest: /srv/site/index.html
        mode: "0644"
```

```bash
ansible-playbook site.yml
```

```text
PLAY [Cena 1, preparar o banco] ************************************************

TASK [Gathering Facts] *********************************************************
ok: [db1]

TASK [A pasta dos dados existe] ************************************************
changed: [db1]

PLAY [Cena 2, preparar os servidores web] **************************************

TASK [Gathering Facts] *********************************************************
ok: [web2]
ok: [web1]

TASK [A pasta do site existe] **************************************************
changed: [web1]
changed: [web2]

TASK [A página inicial está escrita] *******************************************
changed: [web1]
changed: [web2]

PLAY RECAP *********************************************************************
db1                        : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

## As palavras do play

| Palavra | Responde |
| --- | --- |
| `name` | O que esta cena faz? |
| `hosts` | Em [quem](/conceitos/patterns-do-ansible)? |
| `remote_user` | Entro com que usuário? |
| `become` | Preciso ser [administrador](/conceitos/become-no-ansible)? |
| `gather_facts` | Colho a [ficha](/conceitos/facts-do-ansible) antes? |
| `vars`, `vars_files` | Com que [valores](/conceitos/variaveis-no-ansible)? |
| `tasks` | Que passos? |
| `handlers` | O que fazer só [se algo mudar](/conceitos/handlers-no-ansible)? |
| `roles` | Que [kits prontos](/conceitos/roles-no-ansible) usar? |

## Quem anda com quem

O Ansible faz a **tarefa 1 em todos** os servidores do grupo, espera, e só então vai para a tarefa 2. Se um servidor falha, ele **sai da fila** até o fim, e os outros seguem:

```yaml um-falha.yml
- name: Um tropeça, o outro segue
  hosts: web
  gather_facts: false
  tasks:
    - name: Passo que falha no web1
      ansible.builtin.command: test "{{ inventory_hostname }}" = web2
      changed_when: false

    - name: Passo seguinte
      ansible.builtin.debug:
        msg: cheguei
```

```bash
ansible-playbook um-falha.yml
```

```text
TASK [Passo seguinte] **********************************************************
ok: [web2] =>
    msg: cheguei

PLAY RECAP *********************************************************************
web1                       : ok=0    changed=0    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0
web2                       : ok=2    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

O `web1` não aparece no segundo passo. O programa termina com código de erro, e assim o CI percebe.

## O programa ansible-playbook

| Opção | Faz |
| --- | --- |
| `--syntax-check` | Só confere a escrita |
| `--list-tasks`, `--list-hosts` | Mostra o que rodaria, e em quem |
| `--check --diff` | [Ensaia](/conceitos/check-mode-no-ansible) sem mudar |
| `--limit web1` | Só neste servidor |
| `-e versao=2.4.0` | Passa um valor |
| `-i inventarios/producao` | Escolhe o inventário |
| `-v` a `-vvvv` | Conta mais detalhes |

```bash
ansible-playbook site.yml --list-tasks
```

```text
playbook: site.yml

  play #1 (banco): Cena 1, preparar o banco	TAGS: []
    tasks:
      A pasta dos dados existe	TAGS: []

  play #2 (web): Cena 2, preparar os servidores web	TAGS: []
    tasks:
      A pasta do site existe	TAGS: []
      A página inicial está escrita	TAGS: []
```

## Um nome que ajuda

| Nome ruim | Nome bom |
| --- | --- |
| (sem nome) | O nginx está instalado |
| Rodar comando | A chave do repositório foi baixada |
| Task 3 | A página inicial está escrita |

Escreva o nome como **o estado que você quer**. Quando a tarefa falhar, a frase já dirá o que falta.

> [!nao] Um erro comum
>
> Um play só, `hosts: all`, com cinquenta tarefas cheias de `when`. Separe em plays por grupo. Quem lê entende a história, e quem roda pode pular uma cena.

> [!atencao] Uma receita não precisa ser um arquivo gigante
>
> O caminho natural é começar com tarefas soltas, dividir em plays e, quando algo se repetir em dois projetos, transformar em [role](/conceitos/roles-no-ansible). Comece pequeno e só divida quando doer.
