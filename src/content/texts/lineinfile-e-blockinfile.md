> [!definicao]
>
> Nem sempre o arquivo é seu: o `/etc/hosts` e o `sshd_config` já vêm prontos, e outros programas mexem neles. **`lineinfile`** cuida de **uma linha**, **`blockinfile`** cuida de um **trecho**, e **`replace`** troca um texto **onde ele aparecer**.

> [!analogia] Corretivo, bilhete e carimbo
>
> Numa agenda que é de todos, você passa **corretivo** numa linha e escreve por cima (`lineinfile`). Ou cola um **bilhete** com as bordas marcadas, “começa aqui, termina aqui” (`blockinfile`). Reescrever a agenda inteira só vale se ela for sua (`template`).

```animacao
corretivo-na-agenda-ansible
```

## Uma linha

```yaml porta.yml
- name: Mexer numa agenda que é de todos
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: Ninguém entra como root pelo SSH
      ansible.builtin.lineinfile:
        path: /etc/ssh/sshd_config
        regexp: '^#?PermitRootLogin'
        line: PermitRootLogin no
        validate: /usr/sbin/sshd -t -f %s
```

```bash
ansible-playbook porta.yml --diff
ansible-playbook porta.yml | grep ok=
```

```text
--- before: /etc/ssh/sshd_config
+++ after: /etc/ssh/sshd_config
 # Authentication:

 #LoginGraceTime 2m
-#PermitRootLogin prohibit-password
+PermitRootLogin no
 #StrictModes yes
 #MaxAuthTries 6
 #MaxSessions 10
changed: [web1]
web1                       : ok=1    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=1    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Leia assim: “ache a linha que começa com `PermitRootLogin`, com ou sem `#` na frente, e deixe-a deste jeito”.

- **`regexp`** acha a linha **antiga**. É um [molde](/conceitos/regex-no-sql).
- **`line`** é como ela deve ficar, **inteira**.
- **`validate`** testa o arquivo novo antes de trocar.

Se o molde não achar ninguém, a linha entra **no fim** do arquivo. Para escolher o lugar, há `insertafter` e `insertbefore`.

## O molde que esquece o depois

O `regexp` precisa casar com a linha **antes e depois** da mudança. Compare:

```yaml torto.yml
- name: Um molde bom e um ruim
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: Só acha a linha comentada
      ansible.builtin.lineinfile:
        path: /etc/ruim.conf
        regexp: '^#limite'
        line: "limite = {{ valor }}"
        create: true
        mode: "0644"

    - name: Acha com ou sem comentário
      ansible.builtin.lineinfile:
        path: /etc/bom.conf
        regexp: '^#?limite'
        line: "limite = {{ valor }}"
        create: true
        mode: "0644"
```

```bash
ansible-playbook torto.yml -e valor=10 > /dev/null
ansible-playbook torto.yml -e valor=20 > /dev/null
ansible web1 -m ansible.builtin.shell -a "head /etc/ruim.conf /etc/bom.conf"
```

```text
web1 | CHANGED | rc=0 >>
==> /etc/ruim.conf <==
limite = 10
limite = 20

==> /etc/bom.conf <==
limite = 20
```

O primeiro deixou **duas** linhas brigando. O segundo trocou a que havia.

## Um trecho inteiro

```yaml vizinhos.yml
- name: Anotar os vizinhos
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: O bloco dos vizinhos está em dia
      ansible.builtin.blockinfile:
        path: /etc/vizinhos.conf
        create: true
        mode: "0644"
        marker: "# {mark} VIZINHOS (Ansible)"
        block: |
          banco = db1
          reserva = web2
```

```bash
ansible-playbook vizinhos.yml > /dev/null
ansible web1 -a "cat /etc/vizinhos.conf"
```

```text
web1 | CHANGED | rc=0 >>
# BEGIN VIZINHOS (Ansible)
banco = db1
reserva = web2
# END VIZINHOS (Ansible)
```

As marcas *BEGIN* e *END* são as bordas do bilhete. Na próxima execução, o Ansible acha as bordas e troca só o miolo. O que houver fora delas fica intocado.

Vai pôr **dois** blocos no mesmo arquivo? Dê um `marker` diferente a cada um. Com o mesmo marcador, o segundo apaga o primeiro.

## Todas as ocorrências

```yaml
- name: O domínio antigo virou o novo
  ansible.builtin.replace:
    path: /etc/nginx/sites-available/loja
    regexp: 'antigo\.exemplo\.com'
    replace: novo.exemplo.com
```

## Qual usar

```ramos
De quem é o arquivo?
Todo meu -> template
Do sistema, muda uma linha -> lineinfile
Do sistema, muda um trecho -> blockinfile
O programa lê uma pasta .d -> copy de um arquivo novo
```

> [!sim] A pasta .d é o melhor caminho
>
> Muitos programas leem uma pasta inteira, como `/etc/ssh/sshd_config.d/` ou `/etc/sudoers.d/`. Crie ali um arquivo **só seu**, com `copy`, e não toque no original. A atualização do sistema não encontra conflito.

> [!nao] Um erro comum
>
> Fazer dez `lineinfile` no mesmo arquivo. Fica lento, cada um grava o arquivo inteiro, e ninguém sabe como ele termina. Passou de três linhas, use `template` ou uma pasta `.d`.

> [!atencao] Arquivo com estrutura não é texto
>
> Em JSON, YAML, INI e XML, contar linhas dá errado. Para INI há `community.general.ini_file`, para XML, `community.general.xml`, e para TOML ou JSON o mais seguro é gerar o arquivo todo a partir de uma variável, com `to_nice_json`.
