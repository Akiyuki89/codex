> [!definicao]
>
> Às vezes não há módulo para o que você precisa, e é hora de rodar um **comando solto**. Há quatro módulos para isso: **`command`**, **`shell`**, **`raw`** e **`script`**. Nenhum deles sabe conferir antes de agir: quem ensina é você.

> [!analogia] O pedido por escrito e o pedido falado
>
> Ao `command` você entrega um **papel** com o nome do programa e as opções, e ele segue ao pé da letra. Com o `shell`, você **conversa**: ele entende gírias, atalhos e “depois disso, faça aquilo”. A conversa resolve mais coisas e também dá margem a mal-entendidos.

```animacao
papel-ou-conversa-ansible
```

## Quem faz o quê

| Módulo | Entende `\|`, `>`, `&&`, `$VAR`? | Precisa de Python lá? | Use para |
| --- | --- | --- | --- |
| `command` | Não | Sim | O padrão, um programa com opções |
| `shell` | Sim | Sim | Quando o pipe é indispensável |
| `script` | O script decide | Não | Um arquivo `.sh` que já existe na sua máquina |
| `raw` | Sim | Não | Instalar o Python, equipamento sem Python |

O mesmo comando, dois resultados:

```bash
ansible web1 -m ansible.builtin.command -a "echo bom dia | wc -w"
ansible web1 -m ansible.builtin.shell -a "echo bom dia | wc -w"
```

```text
web1 | CHANGED | rc=0 >>
bom dia | wc -w
web1 | CHANGED | rc=0 >>
2
```

Para o `command`, a barra vertical é só mais um pedaço de texto para o `echo` repetir. O `shell` a entendeu como “passe adiante”.

## Já feito? Não repita

O comando solto roda **toda vez**. Com **`creates`** você diz: “se este arquivo já existe, nem comece”:

```yaml banco.yml
- name: Comandos que sabem se comportar
  hosts: db1
  become: true
  gather_facts: false
  tasks:
    - name: Criar o arquivo de dados uma única vez
      ansible.builtin.command:
        cmd: dd if=/dev/zero of=/srv/dados.bin bs=1M count=5
        creates: /srv/dados.bin

    - name: Perguntar a versão do Python
      ansible.builtin.command: python3 --version
      register: python_versao
      changed_when: false

    - name: Ajustar o limite só se estiver diferente
      ansible.builtin.shell: |
        set -o pipefail
        if grep -q '^limite=100$' /etc/cantina.conf 2>/dev/null; then
          echo igual
        else
          echo 'limite=100' > /etc/cantina.conf
          echo mudei
        fi
      args:
        executable: /bin/bash
      register: limite
      changed_when: "'mudei' in limite.stdout"
```

```bash
ansible-playbook banco.yml | grep -E 'TASK|^ok|^changed|^skip|ok='
echo "--- segunda vez ---"
ansible-playbook banco.yml | grep -E 'TASK|^ok|^changed|^skip|ok='
```

```text
TASK [Criar o arquivo de dados uma única vez] ***
changed: [db1]
TASK [Perguntar a versão do Python] ***
ok: [db1]
TASK [Ajustar o limite só se estiver diferente] ***
changed: [db1]
db1                        : ok=3    changed=2    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
--- segunda vez ---
TASK [Criar o arquivo de dados uma única vez] ***
ok: [db1]
TASK [Perguntar a versão do Python] ***
ok: [db1]
TASK [Ajustar o limite só se estiver diferente] ***
ok: [db1]
db1                        : ok=3    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Três comandos, três jeitos de se comportar:

- **`creates`** olha um arquivo. O `removes` faz o contrário: só roda se o arquivo **existir**.
- **`changed_when: false`** serve para perguntas, que nunca mudam nada.
- **`changed_when` com uma condição** lê a resposta e decide.

Na segunda vez, `changed=0`. O texto do `shell` precisou de nove linhas para fazer o que o módulo `lineinfile` faz em três. É por isso que a primeira regra é procurar um módulo.

## O módulo que você deveria usar

| Em vez de | Use |
| --- | --- |
| `apt-get install -y nginx` | `ansible.builtin.apt` |
| `systemctl restart nginx` | `ansible.builtin.systemd_service` |
| `mkdir`, `chmod`, `chown`, `ln -s`, `rm` | `ansible.builtin.file` |
| `curl -O` | `ansible.builtin.get_url` |
| `echo linha >> arquivo` | `ansible.builtin.lineinfile` |
| `git clone` | `ansible.builtin.git` |

## Levar um script pronto

```bash saudacao.sh
#!/bin/bash
echo "Olá de $(hostname), recebi: $1"
```

```bash
ansible web1 -m ansible.builtin.script -a "saudacao.sh cardapio" | grep -m1 "Olá"
```

```text
        Olá de web1, recebi: cardapio
```

O arquivo sai da sua máquina, roda no servidor e é apagado. Bom para uma migração única. Se virar rotina, transforme em tarefas.

## O raw, para o primeiro dia

Uma imagem mínima de Linux às vezes vem sem Python, e quase nenhum módulo funciona. O `raw` manda o texto direto pelo SSH:

```bash
ansible web1 -b -m ansible.builtin.raw -a "test -e /usr/bin/python3 && echo 'já tem Python'"
```

```text
web1 | CHANGED | rc=0 >>
já tem Python
Shared connection to web1 closed.
```

Num playbook, ele vai num play com `gather_facts: false`, porque a coleta de dados também precisa do Python.

## Argumentos com espaço

Prefira a lista `argv`: cada item é um argumento, e não há o que o terminal interpretar errado.

```yaml
- name: Criar a pasta com espaço no nome
  ansible.builtin.command:
    argv:
      - mkdir
      - -p
      - /srv/Fotos da Ana
    creates: /srv/Fotos da Ana
```

> [!nao] Perigo de verdade
>
> Nunca monte um `shell` com valor que veio de fora: `shell: "rm -rf /dados/{{ pasta }}"`. Se `pasta` vier vazia, apaga tudo. Se vier com `; reboot`, desliga a máquina. Use um módulo, o `argv` ou, no mínimo, o filtro `quote`.

> [!atencao] O pipe esconde erro
>
> Em `comando_ruim | tee log`, o resultado que conta é o do **último**, e o erro do primeiro some. Por isso o `set -o pipefail` do exemplo, que exige o `bash` no lugar do `sh`. O [ansible-lint](/conceitos/ansible-lint) cobra isso de você.
