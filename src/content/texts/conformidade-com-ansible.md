> [!definicao]
>
> Trancar o servidor é um dia. **Mantê-lo** trancado é o resto da vida dele. Isso pede três rotinas: **atualizar**, **registrar** o que acontece e **conferir** se as regras continuam valendo. Conferir de forma repetível é o que se chama de ***compliance as code***.

> [!analogia] A vistoria do elevador
>
> O elevador não é seguro porque um dia foi bem instalado. Todo mês alguém troca o que gastou, anota no **livro** e deixa a **etiqueta** com a data. O fiscal não conserta nada: ele só olha, compara com a lista e diz se passa.

```animacao
vistoria-do-elevador-ansible
```

## Atualizar com cuidado

```yaml atualizar.yml
- name: Aplicar atualizações
  hosts: web
  become: true
  serial: 1
  tasks:
    - name: Os pacotes estão atualizados
      ansible.builtin.apt:
        upgrade: safe
        update_cache: true
        autoremove: true
      register: atualizacao

    - name: O sistema pediu para reiniciar?
      ansible.builtin.stat:
        path: /var/run/reboot-required
      register: pedido

    - name: Reiniciar e esperar voltar
      ansible.builtin.reboot:
        reboot_timeout: 600
      when: pedido.stat.exists

    - name: Contar o que houve
      ansible.builtin.debug:
        msg: "mudou: {{ atualizacao is changed }}, pediu para reiniciar: {{ pedido.stat.exists }}"
```

```bash
ansible-playbook atualizar.yml
```

```text
    msg: 'mudou: False, pediu para reiniciar: False'
    msg: 'mudou: False, pediu para reiniciar: False'
```

- **`serial: 1`** — [um por vez](/conceitos/rolling-update-com-ansible). Se uma atualização quebrar algo, só um servidor sofre.
- **`reboot`** — reinicia, espera e só segue quando o SSH responde de novo.
- **`upgrade: safe`** — não remove pacotes para conseguir atualizar.

Na família Red Hat, `ansible.builtin.dnf` com `security: true` aplica **só** as correções de segurança. No Debian e no Ubuntu, quem faz isso todo dia sozinho é o pacote `unattended-upgrades`:

```yaml automatico.yml
- name: Correções de segurança automáticas
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: O programa está instalado
      ansible.builtin.apt:
        name: unattended-upgrades
        update_cache: true
        cache_valid_time: 3600

    - name: Está ligado, todo dia
      ansible.builtin.copy:
        content: |
          APT::Periodic::Update-Package-Lists "1";
          APT::Periodic::Unattended-Upgrade "1";
        dest: /etc/apt/apt.conf.d/20auto-upgrades
        mode: "0644"
```

```bash
ansible-playbook automatico.yml | grep ok=
```

```text
web1                       : ok=2    changed=1    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

## Anotar quem mexeu

O **auditd** é o livro de ocorrências do núcleo do Linux. Você diz o que vigiar:

```yaml
- name: Vigiar arquivos importantes
  ansible.builtin.copy:
    content: |
      -w /etc/passwd -p wa -k contas
      -w /etc/sudoers -p wa -k poder
      -w /etc/sudoers.d/ -p wa -k poder
      -w /etc/ssh/sshd_config -p wa -k ssh
    dest: /etc/audit/rules.d/cantina.rules
    owner: root
    group: root
    mode: "0600"
  notify: Recarregar as regras de auditoria
```

`-w` é o caminho, `-p wa` anota escrita e mudança de atributo, e `-k` põe uma etiqueta para procurar depois, com `ausearch -k poder`. O handler roda `augenrules --load`.

E tire os registros de dentro do servidor: configure o `rsyslog` ou um coletor para enviá-los a [outro lugar](/conceitos/logs-no-linux). Um invasor com root apaga o livro local.

## A foto dos arquivos

O **AIDE** tira uma “foto” dos arquivos do sistema: tamanho, permissão e *checksum* de cada um. Depois compara. A receita tem três passos: instalar o pacote `aide`, criar a foto com `aideinit` e agendar `aide --check` todo dia.

A foto precisa ser **refeita** depois de cada atualização legítima, na mesma receita que atualiza. Senão, o alarme toca sempre, e alarme que toca sempre ninguém ouve.

## O fiscal: conferir sem consertar

Uma receita só com perguntas e um `assert` responde “estamos em dia?”:

```yaml vistoria.yml
- name: Vistoria de segurança
  hosts: web
  become: true
  gather_facts: false
  tasks:
    - name: Ler a configuração efetiva do SSH
      ansible.builtin.command: sshd -T
      register: ssh
      changed_when: false
      check_mode: false

    - name: Olhar o arquivo de senhas
      ansible.builtin.stat:
        path: /etc/shadow
      register: shadow

    - name: Passar a lista
      ansible.builtin.assert:
        that: "{{ item.regra }}"
        fail_msg: "REPROVADO: {{ item.nome }}"
        success_msg: "ok: {{ item.nome }}"
      loop:
        - nome: root não entra pelo SSH
          regra: "{{ 'permitrootlogin no' in ssh.stdout_lines }}"
        - nome: senha não abre o SSH
          regra: "{{ 'passwordauthentication no' in ssh.stdout_lines }}"
        - nome: arquivo de senhas protegido
          regra: "{{ shadow.stat.mode == '0640' }}"
      loop_control:
        label: "{{ item.nome }}"
      ignore_errors: true
```

```bash
ansible-playbook vistoria.yml
```

```text
web1: 'ok: arquivo de senhas protegido'
web1: 'ok: root não entra pelo SSH'
web1: 'ok: senha não abre o SSH'
web2: 'REPROVADO: root não entra pelo SSH'
web2: 'REPROVADO: senha não abre o SSH'
web2: 'ok: arquivo de senhas protegido'
```

Um servidor que ainda não recebeu o [hardening](/conceitos/hardening-com-ansible) aparece aqui com o nome de cada item que falta. O `sshd -T` mostra a configuração **em vigor**, já com todos os arquivos somados, e isso é melhor que procurar texto num arquivo só.

Outra opção é rodar a **própria** receita de hardening com `--check --diff`: cada `changed` é um desvio. Para um relatório oficial, há o **OpenSCAP**, que mede o servidor contra perfis como o CIS.

> [!sim] Agende o fiscal, e não o conserto
>
> A vistoria roda toda noite e avisa. O conserto, uma pessoa lê e aprova. Corrigir sozinho às três da manhã pode desfazer uma mudança de emergência feita de propósito.

> [!nao] Um erro comum
>
> Nunca reiniciar. O núcleo novo foi instalado, mas o que **está rodando** é o antigo, com a falha aberta. Atualização do núcleo só vale depois do *reboot*.

> [!atencao] Quanto tempo você tem?
>
> Combine prazos por gravidade antes da crise: falha crítica em dias, alta em semanas, o resto no ciclo do mês. Com a receita pronta e testada, o prazo depende de decisão, e não de braço.
