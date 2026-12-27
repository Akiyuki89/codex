> [!definicao]
>
> Depois de instalado, o servidor precisa de **rotina**: programas que ligam sozinhos, tarefas agendadas, relógio certo, discos montados, registros que não enchem o disco e **cópias de segurança**. Cada item tem o seu módulo.

> [!analogia] O zelador do prédio
>
> Ele acende as luzes às seis, acerta o relógio da portaria, leva o lixo antes que transborde e guarda uma cópia das chaves **em outro endereço**. Ninguém nota o trabalho dele. Só notam no dia em que ele falta.

```animacao
zelador-do-predio-ansible
```

## O seu programa como serviço

```ini roles/zelador/templates/loja.service.j2
[Unit]
Description=Loja da cantina
After=network-online.target
Wants=network-online.target

[Service]
User=loja
WorkingDirectory=/srv/loja
ExecStart=/usr/bin/python3 -m http.server {{ zelador_porta }}
Restart=on-failure
RestartSec=2

[Install]
WantedBy=multi-user.target
```

```yaml roles/zelador/defaults/main.yml
zelador_porta: 8080
```

```yaml roles/zelador/handlers/main.yml
- name: Reiniciar a loja
  ansible.builtin.systemd_service:
    name: loja
    state: restarted
    daemon_reload: true
```

```yaml roles/zelador/tasks/main.yml
- name: O usuário da loja existe, sem poder entrar
  ansible.builtin.user:
    name: loja
    system: true
    shell: /usr/sbin/nologin
    home: /srv/loja

- name: O serviço está descrito
  ansible.builtin.template:
    src: loja.service.j2
    dest: /etc/systemd/system/loja.service
    mode: "0644"
  notify: Reiniciar a loja

- name: O serviço está ligado
  ansible.builtin.systemd_service:
    name: loja
    state: started
    enabled: true
    daemon_reload: true

- name: As ferramentas de rotina estão instaladas
  ansible.builtin.apt:
    name: [cron, logrotate, chrony, procps]
    update_cache: true
    cache_valid_time: 3600

- name: O relógio usa os nossos servidores de hora
  ansible.builtin.copy:
    content: |
      pool a.st1.ntp.br iburst
      pool b.st1.ntp.br iburst
    dest: /etc/chrony/sources.d/brasil.sources
    mode: "0644"

- name: O backup roda às 3h15
  ansible.builtin.cron:
    name: backup da loja
    user: root
    minute: "15"
    hour: "3"
    job: /usr/local/bin/backup-loja

- name: Os registros giram toda semana
  ansible.builtin.copy:
    content: |
      /var/log/loja/*.log {
          weekly
          rotate 8
          compress
          missingok
          notifempty
      }
    dest: /etc/logrotate.d/loja
    mode: "0644"

- name: O limite de conexões do sistema está ajustado
  ansible.posix.sysctl:
    name: net.core.somaxconn
    value: "4096"
    sysctl_file: /etc/sysctl.d/60-loja.conf
    reload: false

- name: O programa de backup está lá
  ansible.builtin.copy:
    content: |
      #!/bin/bash
      set -euo pipefail
      destino="/var/backups/loja-$(date +%F).tar.gz"
      tar czf "$destino" -C /srv loja
      find /var/backups -name 'loja-*.tar.gz' -mtime +14 -delete
    dest: /usr/local/bin/backup-loja
    mode: "0755"
```

```yaml site.yml
- name: Contratar o zelador
  hosts: web1
  become: true
  roles:
    - zelador
```

```bash
ansible-playbook site.yml | grep ok=
ansible-playbook site.yml | grep ok=
ansible web1 -b -m ansible.builtin.shell -a "systemctl is-active loja; crontab -l; cat /etc/sysctl.d/60-loja.conf"
```

```text
web1                       : ok=11   changed=10   unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=10   changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
active
#Ansible: backup da loja
15 3 * * * /usr/local/bin/backup-loja
net.core.somaxconn=4096
```

- **`daemon_reload`** — o systemd não percebe sozinho que o arquivo mudou.
- **`name` no `cron`** — vira o comentário `#Ansible:` na agenda. É por ele que o módulo acha a linha. Mudou o `name`, ele cria **outra**, e a antiga continua.
- **`Restart=on-failure`** — se o programa cair, o systemd o levanta.

## Discos

Um disco novo precisa de um **sistema de arquivos** (as gavetas) e de um **ponto de montagem** (a porta por onde se entra):

```yaml
- name: O disco tem um sistema de arquivos
  community.general.filesystem:
    fstype: ext4
    dev: /dev/nvme1n1

- name: Está montado, agora e depois do boot
  ansible.posix.mount:
    path: /srv/dados
    src: UUID=2f1c9a7e-0000-4000-8000-000000000000
    fstype: ext4
    opts: defaults,nofail
    state: mounted
```

O `filesystem` **não formata** um disco que já tem dados, a menos que você ponha `force: true`. Nunca ponha sem pensar. O `nofail` deixa o servidor ligar mesmo se o disco sumir, e o **UUID** identifica o disco melhor que o nome, que pode mudar a cada boot.

## O backup que existe de verdade

Um backup no mesmo disco some junto com ele. A regra **3-2-1** pede 3 cópias, em 2 tipos de lugar, 1 fora de casa. E a prova é **restaurar**:

```yaml provar-backup.yml
- name: Fazer o backup e provar que ele volta
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: Um arquivo para procurar depois
      ansible.builtin.copy:
        content: "pedido 42\n"
        dest: /srv/loja/pedidos.txt
        mode: "0644"

    - name: Fazer o backup agora
      ansible.builtin.command: /usr/local/bin/backup-loja
      changed_when: true

    - name: Uma pasta para o ensaio
      ansible.builtin.tempfile:
        state: directory
      register: ensaio

    - name: Achar o backup mais novo
      ansible.builtin.find:
        paths: /var/backups
        patterns: loja-*.tar.gz
      register: copias

    - name: Restaurar na pasta do ensaio
      ansible.builtin.unarchive:
        src: "{{ (copias.files | sort(attribute='mtime') | last).path }}"
        dest: "{{ ensaio.path }}"
        remote_src: true

    - name: Ler o que voltou
      ansible.builtin.command: "cat {{ ensaio.path }}/loja/pedidos.txt"
      register: volta
      changed_when: false

    - name: O conteúdo é o mesmo
      ansible.builtin.assert:
        that: volta.stdout == 'pedido 42'
        success_msg: O backup volta
```

```bash
ansible-playbook provar-backup.yml
```

```text
    msg: O backup volta
```

Para levar a cópia para fora, use `fetch`, `ansible.posix.synchronize` ou um armazenamento de objetos, com `amazon.aws.s3_object`. Bancos de dados pedem a ferramenta própria, como o `pg_dump`: copiar os arquivos com o banco ligado dá uma cópia quebrada.

> [!nao] Um erro comum
>
> Agendar o backup e nunca ler se ele funcionou. Faça o script avisar quando **falhar** e, melhor ainda, avisar quando **não rodar**, com um serviço que espera o sinal todo dia.

> [!atencao] Cron ou timer?
>
> O systemd também agenda, com os *timers*. Eles guardam o registro no `journalctl`, recuperam a hora perdida se a máquina estava desligada e não deixam duas cópias rodarem juntas. Para tarefas novas, vale a pena. O [cron](/conceitos/cron) continua ótimo para o que é curto.
