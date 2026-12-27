> [!definicao]
>
> **Facts** (fatos) são informações que o Ansible **descobre** em cada servidor antes de começar: qual Linux é, quanta memória tem, que endereço usa. A tarefa *Gathering Facts*, que aparece no topo de toda execução, é essa coleta.

> [!analogia] A ficha do consultório
>
> Antes da consulta, você preenche a ficha: nome, idade, alergias. O médico não adivinha: **lê a ficha** e decide. Se você voltar amanhã, ninguém pede tudo de novo, porque a ficha ficou **guardada na gaveta**.

```animacao
ficha-do-consultorio-ansible
```

## Ler a ficha

```bash
ansible web1 -m ansible.builtin.setup -a "filter=ansible_distribution*"
```

```text
web1 | SUCCESS =>
    ansible_facts:
        ansible_distribution: Debian
        ansible_distribution_cpe_name: null
        ansible_distribution_file_parsed: true
        ansible_distribution_file_path: /etc/os-release
        ansible_distribution_file_variety: Debian
        ansible_distribution_major_version: '13'
        ansible_distribution_minor_version: '8'
        ansible_distribution_release: trixie
        ansible_distribution_version: '13.8'
        discovered_interpreter_python: /usr/bin/python3.13
    changed: false
```

O módulo `setup` é quem faz a coleta. Sem o `filter`, são centenas de linhas.

Dentro da receita, os dados ficam em **`ansible_facts`**, **sem** o prefixo `ansible_`:

```yaml ficha.yml
- name: Ler a ficha
  hosts: web1
  tasks:
    - name: Resumo do servidor
      ansible.builtin.debug:
        msg:
          - "{{ ansible_facts['distribution'] }} {{ ansible_facts['distribution_major_version'] }}"
          - "família {{ ansible_facts['os_family'] }}, gerenciador {{ ansible_facts['pkg_mgr'] }}"
          - "nome {{ ansible_facts['hostname'] }}"
          - "processador {{ ansible_facts['architecture'] }}"
```

```bash
ansible-playbook ficha.yml
```

```text
    msg:
    - Debian 13
    - família Debian, gerenciador apt
    - nome web1
    - processador x86_64
```

| Fact | Traz |
| --- | --- |
| `distribution`, `distribution_major_version` | Debian, 13 |
| `os_family` | `Debian`, `RedHat`: bom para escolher o caminho |
| `memtotal_mb`, `processor_vcpus` | Memória e processadores |
| `default_ipv4.address` | O endereço principal |
| `mounts` | Os discos montados e o espaço |
| `date_time.iso8601` | A hora no servidor |

> [!nao] O jeito antigo vai sair
>
> Muito exemplo usa `ansible_distribution`, solto. Ainda funciona, com aviso, e **deixa de funcionar** no ansible-core 2.24. Escreva `ansible_facts['distribution']`.

## Pedir só o que precisa

A coleta acontece em **todo play** e em **todo servidor**. Três jeitos de gastar menos:

```yaml rapido.yml
- name: Sem ficha nenhuma
  hosts: web
  gather_facts: false
  tasks: []

- name: Só o básico
  hosts: web
  gather_facts: true
  gather_subset:
    - "!all"
    - min
  tasks:
    - name: O que veio
      ansible.builtin.debug:
        msg: "{{ ansible_facts | length }} dados, memória: {{ ansible_facts['memtotal_mb'] | default('não coletada') }}"
```

```bash
ansible-playbook rapido.yml --limit web1
```

```text
    msg: '59 dados, memória: não coletada'
```

O terceiro jeito é guardar.

## Guardar na gaveta

No `ansible.cfg`:

```ini ansible.cfg
[defaults]
inventory = inventario.yml
remote_user = chef
interpreter_python = auto_silent
gathering = smart
fact_caching = ansible.builtin.jsonfile
fact_caching_connection = .facts
fact_caching_timeout = 3600
callback_result_format = yaml
```

`smart` quer dizer “só colete se ainda não tiver”. A ficha fica num arquivo por servidor, válida por uma hora:

```bash
ansible-playbook ficha.yml > /dev/null
ls .facts
ansible-playbook ficha.yml
```

```text
s1_web1
TASK [Resumo do servidor] ***
ok: [web1] =>
    msg:
    - Debian 13
    - família Debian, gerenciador apt
    - nome web1
    - processador x86_64
```

Na segunda vez, a tarefa *Gathering Facts* **não aparece**. O cache também permite que um play sobre o `web` leia dados do `db1` sem visitá-lo. Para uma equipe inteira, dá para guardar num Redis.

## A sua própria ficha

O que só você sabe do servidor, deixe escrito nele. Um arquivo `.fact` em `/etc/ansible/facts.d` entra na coleta:

```yaml crachá.yml
- name: Deixar uma ficha no servidor
  hosts: web1
  tasks:
    - name: A pasta existe
      become: true
      ansible.builtin.file:
        path: /etc/ansible/facts.d
        state: directory
        mode: "0755"

    - name: A ficha está escrita
      become: true
      ansible.builtin.copy:
        content: '{"time": "vendas", "sala": 12}'
        dest: /etc/ansible/facts.d/loja.fact
        mode: "0644"

    - name: Reler a ficha
      ansible.builtin.setup:
        filter: ansible_local

    - name: Usar
      ansible.builtin.debug:
        msg: "Este servidor é do time {{ ansible_facts['ansible_local']['loja']['time'] }}"
```

```bash
ansible-playbook crachá.yml
```

```text
    msg: Este servidor é do time vendas
```

> [!atencao] Ficha velha engana
>
> Com o cache ligado, trocar o endereço do servidor não muda a ficha guardada. Depois de mexer em rede ou em sistema, rode uma vez com `--flush-cache`.
