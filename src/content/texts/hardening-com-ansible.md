> [!definicao]
>
> ***Hardening*** (endurecimento) é **fechar o que não se usa** num servidor: portas, usuários, programas e permissões. A referência mais conhecida são os **CIS Benchmarks**, listas de conferência escritas por especialistas para cada sistema.

> [!analogia] Trancar a casa antes de viajar
>
> Você confere as janelas, a porta dos fundos, o gás. Muda o esconderijo da chave. E, antes de bater a porta da frente, confere se a **chave está no bolso**. Quem esquece essa parte descobre como a casa ficou segura.

```animacao
chave-no-bolso-ansible
```

## O essencial numa receita

```yaml trancar.yml
- name: Trancar o servidor
  hosts: web1
  become: true
  vars:
    portas_publicas: ["80", "443"]
  tasks:
    - name: Programas antigos e inseguros não estão instalados
      ansible.builtin.apt:
        name: [telnet, rsh-client, nis]
        state: absent
        purge: true

    - name: O SSH segue as nossas regras
      ansible.builtin.copy:
        content: |
          PermitRootLogin no
          PasswordAuthentication no
          KbdInteractiveAuthentication no
          MaxAuthTries 3
          X11Forwarding no
          AllowUsers chef
        dest: /etc/ssh/sshd_config.d/00-seguranca.conf
        owner: root
        group: root
        mode: "0600"
        validate: /usr/sbin/sshd -t -f %s
      notify: Recarregar o SSH

    - name: O firewall está instalado
      ansible.builtin.apt:
        name: ufw
        update_cache: true
        cache_valid_time: 3600

    - name: A chave está no bolso, o SSH está liberado
      community.general.ufw:
        rule: limit
        port: "22"
        proto: tcp

    - name: As portas públicas estão liberadas
      community.general.ufw:
        rule: allow
        port: "{{ item }}"
        proto: tcp
      loop: "{{ portas_publicas }}"

    - name: Agora sim, o resto está fechado
      community.general.ufw:
        state: enabled
        policy: deny
        direction: incoming

  handlers:
    - name: Recarregar o SSH
      ansible.builtin.systemd_service:
        name: ssh
        state: reloaded

- name: Ainda consigo entrar?
  hosts: web1
  gather_facts: false
  tasks:
    - name: Esquecer a conexão aberta e entrar de novo
      ansible.builtin.meta: reset_connection

    - name: Provar a porta
      ansible.builtin.ping:
```

```bash
ansible-playbook trancar.yml
```

```text
TASK [Gathering Facts] ***
ok: [web1]
TASK [Programas antigos e inseguros não estão instalados] ***
ok: [web1]
TASK [O SSH segue as nossas regras] ***
changed: [web1]
TASK [O firewall está instalado] ***
changed: [web1]
TASK [A chave está no bolso, o SSH está liberado] ***
changed: [web1]
TASK [As portas públicas estão liberadas] ***
changed: [web1] => (item=80)
changed: [web1] => (item=443)
TASK [Agora sim, o resto está fechado] ***
changed: [web1]
RUNNING HANDLER [Recarregar o SSH] ***
changed: [web1]
TASK [Esquecer a conexão aberta e entrar de novo] ***
TASK [Provar a porta] ***
ok: [web1]
```

O último play **abre uma conexão nova**. Sem ele, a conexão antiga, ainda aberta, esconderia que você se trancou para fora.

```bash
ansible web1 -b -a "ufw status"
```

```text
web1 | CHANGED | rc=0 >>
Status: active

To                         Action      From
--                         ------      ----
22/tcp                     LIMIT       Anywhere
80/tcp                     ALLOW       Anywhere
443/tcp                    ALLOW       Anywhere
```

O `rule: limit` libera e também barra quem tenta entrar muitas vezes em pouco tempo.

## A ordem que salva

**Firewall sem susto**

```fluxo
Libere o SSH
Libere as portas do seu serviço
Só então negue o resto e ligue o firewall
Entre de novo, por uma conexão nova
```

Se você **negar primeiro**, a própria conexão do Ansible pode cair na tarefa seguinte. Mantenha uma segunda janela de SSH aberta enquanto testa, e tenha à mão o console da nuvem, que não depende da rede.

## Usuários e permissões

```yaml contas.yml
- name: Arrumar contas e permissões
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: Quem saiu da empresa não tem conta
      ansible.builtin.user:
        name: "{{ item }}"
        state: absent
        remove: true
      loop: [estagiario, consultor]

    - name: Os arquivos de senha têm a permissão certa
      ansible.builtin.file:
        path: "{{ item.arquivo }}"
        owner: root
        group: "{{ item.grupo }}"
        mode: "{{ item.modo }}"
      loop:
        - { arquivo: /etc/passwd, grupo: root, modo: "0644" }
        - { arquivo: /etc/shadow, grupo: shadow, modo: "0640" }
      loop_control:
        label: "{{ item.arquivo }}"

    - name: Procurar programas com poder de root que não conhecemos
      ansible.builtin.command: find /usr -xdev -perm -4000 -type f
      register: suid
      changed_when: false

    - name: Mostrar
      ansible.builtin.debug:
        msg: "{{ suid.stdout_lines }}"
```

```bash
ansible-playbook contas.yml
```

```text
    msg:
    - /usr/lib/dbus-1.0/dbus-daemon-launch-helper
    - /usr/lib/openssh/ssh-keysign
    - /usr/bin/umount
    - /usr/bin/su
    - /usr/bin/newgrp
    - /usr/bin/chfn
    - /usr/bin/mount
    - /usr/bin/gpasswd
    - /usr/bin/passwd
    - /usr/bin/chsh
    - /usr/bin/sudo
```

Essa lista mostra os programas **SUID**, que rodam como root para qualquer usuário. Guarde-a: um nome novo nela pede explicação. Veja [permissões no Linux](/conceitos/permissoes-no-linux).

## O CIS sem fanatismo

O CIS tem dois níveis: o **1**, que quase nunca atrapalha, e o **2**, mais rígido. São centenas de itens, e alguns quebram aplicações.

> [!sim] Um caminho sensato
>
> Comece pelo nível 1, em **ensaio**, num servidor de teste. Aplique por grupos de regras. Anote o que você decidiu **não** seguir, e por quê. Há roles prontas, como as do projeto `ansible-lockdown` e a collection `devsec.hardening`. Leia antes e desligue o que não couber.

> [!nao] Um erro comum
>
> Aplicar uma role de hardening inteira em produção numa sexta-feira. Ela desliga um recurso de que a sua aplicação depende, e ninguém sabe qual das trezentas tarefas foi.

> [!atencao] O Docker passa por cima do ufw
>
> As portas publicadas pelo Docker entram por regras próprias, **antes** das do `ufw`. Um contêiner com `-p 5432:5432` fica aberto para a internet, mesmo com o `ufw` negando tudo. Publique em `127.0.0.1:5432:5432` ou filtre no firewall da nuvem.
