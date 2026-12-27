> [!definicao]
>
> Boa parte da configuração de um servidor é **arquivo no lugar certo**, com o **dono** certo e a **permissão** certa. Cada módulo faz um pedaço desse trabalho.

> [!analogia] O carteiro e o inspetor
>
> O **carteiro** entrega o pacote na sua porta (`copy`) ou leva um seu embora (`fetch`). O **inspetor** só olha e anota: “existe, é azul, pesa dois quilos” (`stat`). O **zelador** cuida da casa: abre um quarto, troca a fechadura, joga fora o que venceu (`file`, `find`).

```animacao
carteiro-e-inspetor-ansible
```

## Qual módulo

| Você quer | Módulo |
| --- | --- |
| Criar pasta, atalho, mudar dono ou permissão, apagar | `file` |
| Levar um arquivo pronto ou um texto curto | `copy` |
| Levar um arquivo com lacunas | [`template`](/conceitos/templates-do-ansible) |
| Trazer do servidor para cá | `fetch` |
| Saber se existe, tamanho, permissão | `stat` |
| Achar vários por nome, idade, tamanho | `find` |
| Mudar **uma linha** de um arquivo | [`lineinfile`](/conceitos/lineinfile-e-blockinfile) |
| Compactar | `community.general.archive` |
| Levar uma pasta com milhares de arquivos | `ansible.posix.synchronize` |

## Uma visita completa

```text arquivos/aviso.txt
Fechado às segundas.
```

```yaml arquivos.yml
- name: Cuidar dos arquivos da cantina
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: A pasta existe, com dono e permissão
      ansible.builtin.file:
        path: /srv/cantina
        state: directory
        owner: www-data
        group: www-data
        mode: "0750"

    - name: O aviso está lá
      ansible.builtin.copy:
        src: arquivos/aviso.txt
        dest: /srv/cantina/aviso.txt
        owner: www-data
        group: www-data
        mode: "0640"
        backup: true

    - name: O atalho aponta para a pasta
      ansible.builtin.file:
        src: /srv/cantina
        dest: /cantina
        state: link

    - name: Olhar o aviso
      ansible.builtin.stat:
        path: /srv/cantina/aviso.txt
      register: aviso

    - name: Contar o que viu
      ansible.builtin.debug:
        msg: "existe: {{ aviso.stat.exists }}, {{ aviso.stat.size }} bytes, permissão {{ aviso.stat.mode }}, dono {{ aviso.stat.pw_name }}"
```

```bash
ansible-playbook arquivos.yml
```

```text
TASK [A pasta existe, com dono e permissão] ***
changed: [web1]
TASK [O aviso está lá] ***
changed: [web1]
TASK [O atalho aponta para a pasta] ***
changed: [web1]
TASK [Olhar o aviso] ***
ok: [web1]
TASK [Contar o que viu] ***
ok: [web1] =>
    msg: 'existe: True, 22 bytes, permissão 0640, dono www-data'
```

- **`backup: true`** guarda uma cópia com data antes de trocar o arquivo.
- **`content:`** no lugar de `src:` escreve um texto direto da receita.

## A permissão entre aspas

Permissão no Linux é um número em **base 8**, como `0644`. Se você escrever `mode: 644`, sem aspas e sem o zero, o YAML entende o número comum 644, que em base 8 é `1204`:

```bash
ansible web1 -b -m ansible.builtin.copy -a '{"content": "oi", "dest": "/tmp/torto", "mode": 644}' > /dev/null
ansible web1 -b -a "stat -c %a /tmp/torto"
```

```text
web1 | CHANGED | rc=0 >>
1204
```

O arquivo ficou com uma permissão sem sentido. Escreva sempre `mode: "0644"`. Se o assunto é novo, leia [permissões no Linux](/conceitos/permissoes-no-linux).

## Achar e limpar

```yaml faxina.yml
- name: Jogar fora os registros com mais de 30 dias
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: Procurar os velhos
      ansible.builtin.find:
        paths: /var/log/cantina
        patterns: "*.log"
        age: 30d
      register: velhos

    - name: Apagar cada um
      ansible.builtin.file:
        path: "{{ item.path }}"
        state: absent
      loop: "{{ velhos.files }}"
      loop_control:
        label: "{{ item.path }}"
```

```bash
ansible-playbook faxina.yml
```

```text
TASK [Procurar os velhos] ***
ok: [web1]
TASK [Apagar cada um] ***
changed: [web1] => (item=/var/log/cantina/velho.log)
changed: [web1] => (item=/var/log/cantina/antigo.log)
```

O `find` só **procura**, e quem apaga é o `file`. Dá para rodar com `--check` e ver a lista antes de perder qualquer coisa.

## Trazer para cá

```bash
ansible web -m ansible.builtin.fetch -a "src=/etc/hostname dest=trazidos/"
find trazidos -type f
```

```text
trazidos/web1/etc/hostname
trazidos/web2/etc/hostname
```

O `fetch` cria uma pasta por servidor, para um não apagar o do outro.

## Compactar

```yaml compactar.yml
- name: Guardar a pasta num arquivo só
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: Compactar a cantina
      community.general.archive:
        path: /srv/cantina
        dest: /var/backups/cantina.tgz
        format: gz
        mode: "0600"
```

```bash
ansible-playbook compactar.yml | grep ok=
ansible web1 -b -a "tar tzf /var/backups/cantina.tgz"
```

```text
web1                       : ok=1    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
cantina/aviso.txt
```

> [!nao] Um erro comum
>
> Pôr `recurse: true` com `mode: "0755"` numa pasta cheia de arquivos. Todos os arquivos viram **executáveis**. Use letras: `mode: u=rwX,g=rX,o=`. O **X maiúsculo** só dá execução ao que é pasta.

> [!atencao] Barra no fim muda tudo
>
> Em `copy`, `src: site/` leva **o que há dentro** da pasta. Sem a barra, `src: site` leva **a própria pasta**. É a mesma regra do `rsync`.
