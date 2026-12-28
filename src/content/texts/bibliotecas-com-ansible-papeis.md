> [!definicao]
>
> Uma tarefa **idempotente** descreve um resultado: “este arquivo tem este conteúdo”. O Ansible olha, compara e age só se houver diferença. Repetir dez vezes dá no mesmo que fazer uma.

> [!analogia] O jardineiro com a foto
>
> O dono deu ao jardineiro uma **foto do jardim pronto**. Todo dia ele compara: grama alta? Corta. Roseira no lugar? Não encosta. Quem recebe uma lista de ordens (“plante uma roseira”) termina a semana com **sete roseiras**.

```animacao
jardineiro-com-a-foto-ansible
```

## A base de todo servidor

```yaml roles/base/tasks/main.yml
- name: Pacotes de todo servidor
  ansible.builtin.apt:
    name: "{{ base_pacotes }}"
    install_recommends: false
    update_cache: true
    cache_valid_time: 86400

- name: Regras do SSH
  ansible.builtin.copy:
    src: 10-rede.conf
    dest: /etc/ssh/sshd_config.d/10-rede.conf
    mode: "0644"
    validate: /usr/sbin/sshd -t -f %s
  notify: Recarregar o SSH

- name: Pasta de ajustes do diário
  ansible.builtin.file:
    path: /etc/systemd/journald.conf.d
    state: directory
    mode: "0755"

- name: Teto do diário do sistema
  ansible.builtin.template:
    src: diario.conf.j2
    dest: /etc/systemd/journald.conf.d/rede.conf
    mode: "0644"
  notify: Reiniciar o diário
```

```text roles/base/files/10-rede.conf
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
X11Forwarding no
MaxAuthTries 3
```

```jinja roles/base/templates/diario.conf.j2
[Journal]
SystemMaxUse={{ base_diario_maximo }}
```

```yaml roles/base/defaults/main.yml
base_pacotes: [curl, python3, unattended-upgrades]
base_diario_maximo: 100M
```

```yaml roles/base/handlers/main.yml
- name: Recarregar o SSH
  ansible.builtin.systemd_service:
    name: ssh
    state: reloaded

- name: Reiniciar o diário
  ansible.builtin.systemd_service:
    name: systemd-journald
    state: restarted
```

`validate` é um seguro barato. O Ansible grava o arquivo novo ao lado, roda o comando com `%s` no lugar do nome, e só troca se der certo. Um erro de digitação no SSH não tranca oito servidores.

## O catálogo

```yaml roles/catalogo/tasks/main.yml
- name: Usuário do programa
  ansible.builtin.user:
    name: catalogo
    system: true
    shell: /usr/sbin/nologin
    create_home: false

- name: Pasta da versão
  ansible.builtin.file:
    path: /opt/catalogo/versoes/{{ catalogo_versao }}
    state: directory
    mode: "0755"

- name: Programa da versão
  ansible.builtin.copy:
    src: "{{ playbook_dir }}/versoes/{{ catalogo_versao }}/catalogo.py"
    dest: /opt/catalogo/versoes/{{ catalogo_versao }}/catalogo.py
    mode: "0644"
  notify: Reiniciar o catálogo

- name: Configuração com o segredo
  ansible.builtin.template:
    src: catalogo.env.j2
    dest: /etc/catalogo.env
    owner: root
    group: root
    mode: "0600"
  no_log: true
  notify: Reiniciar o catálogo

- name: Serviço
  ansible.builtin.template:
    src: catalogo.service.j2
    dest: /etc/systemd/system/catalogo.service
    mode: "0644"
  notify: Reiniciar o catálogo

- name: Apontar para a versão
  ansible.builtin.file:
    src: versoes/{{ catalogo_versao }}
    dest: /opt/catalogo/atual
    state: link
  notify: Reiniciar o catálogo

- name: Serviço ligado agora e depois de reiniciar
  ansible.builtin.systemd_service:
    name: catalogo
    enabled: true
    state: started
    daemon_reload: true

- name: Reiniciar já, se algo mudou
  ansible.builtin.meta: flush_handlers

- name: A versão certa está respondendo
  ansible.builtin.uri:
    url: http://127.0.0.1:{{ catalogo_porta }}/saude
    return_content: true
  register: catalogo_saude
  until: catalogo_saude.json.versao | default('') == catalogo_versao
  retries: 10
  delay: 1
  check_mode: false
  when: not ansible_check_mode
```

```yaml roles/catalogo/handlers/main.yml
- name: Reiniciar o catálogo
  ansible.builtin.systemd_service:
    name: catalogo
    state: restarted
    daemon_reload: true
```

```yaml roles/catalogo/defaults/main.yml
catalogo_porta: 8000
```

```jinja roles/catalogo/templates/catalogo.service.j2
# {{ ansible_managed }}
[Unit]
Description=Catálogo da rede de bibliotecas
After=network.target

[Service]
User=catalogo
EnvironmentFile=/etc/catalogo.env
ExecStart=/usr/bin/python3 /opt/catalogo/atual/catalogo.py
Restart=on-failure
RestartSec=1
MemoryMax=96M
NoNewPrivileges=yes
ProtectSystem=strict
ProtectHome=yes
PrivateTmp=yes

[Install]
WantedBy=multi-user.target
```

Siga a ordem e repare no fim:

1. A versão nova vai para `versoes/1.1.0`, **ao lado** da anterior.
2. O link `atual` passa a apontar para ela. É uma troca instantânea.
3. `flush_handlers` reinicia já, em vez de esperar o fim da role.
4. A última tarefa pergunta ao serviço **que versão ele é**. “O systemd disse que ligou” não basta.

A pasta anterior continua no servidor. É ela que torna a volta rápida, e quem usa isso é a [atualização em ondas](/conceitos/bibliotecas-com-ansible-ondas).

> [!nao] command e shell por hábito
>
> `command: ln -sfn …` funciona e **sempre** diz “mudou”. Aí o serviço reinicia toda vez, e o `changed=0` perde o sentido. Procure antes o módulo que descreve o resultado. Se não houver, use `changed_when`, como fazemos com o `socat`.

> [!atencao] O Ansible não apaga o que você esqueceu
>
> Tirar uma tarefa da role **não desfaz** o que ela fez. O arquivo antigo fica no servidor para sempre. Para remover, escreva a remoção: `state: absent`. Depois de rodar em toda parte, apague a tarefa.
