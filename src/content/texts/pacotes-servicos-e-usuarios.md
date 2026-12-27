> [!definicao]
>
> Preparar um servidor quase sempre começa por três coisas: instalar **pacotes** (programas), ligar **serviços** (programas que ficam rodando) e criar **usuários**. Há um módulo para cada uma, e todos conferem antes de agir.

> [!analogia] Abrir uma lanchonete
>
> Primeiro chegam os **equipamentos**: chapa, geladeira. Depois você os **liga na tomada** e garante que voltem a ligar se a luz cair. Por fim, contrata a **equipe** e entrega a cada um a chave da porta. Comprar a geladeira e esquecer de ligar é mais comum do que parece.

```animacao
abrir-a-lanchonete-ansible
```

## Os três juntos

```yaml lanchonete.yml
- name: Abrir a lanchonete
  hosts: web1
  become: true
  tasks:
    - name: Os equipamentos chegaram
      ansible.builtin.apt:
        name:
          - nginx
          - curl
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Está ligado, e volta sozinho depois do boot
      ansible.builtin.systemd_service:
        name: nginx
        state: started
        enabled: true

    - name: O grupo da equipe existe
      ansible.builtin.group:
        name: equipe
        state: present

    - name: A Ana faz parte da equipe
      ansible.builtin.user:
        name: ana
        comment: Ana da lanchonete
        shell: /bin/bash
        groups: equipe
        append: true

    - name: A Ana tem a chave da porta
      ansible.posix.authorized_key:
        user: ana
        key: "{{ lookup('ansible.builtin.file', '~/.ssh/id_ed25519.pub') }}"
```

```bash
ansible-playbook lanchonete.yml | grep ok=
ansible-playbook lanchonete.yml | grep ok=
ansible web1 -a "id ana"
ansible web1 -a "systemctl is-active nginx"
```

```text
web1                       : ok=6    changed=5    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=6    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1 | CHANGED | rc=0 >>
uid=1001(ana) gid=1002(ana) groups=1002(ana),1001(equipe)
web1 | CHANGED | rc=0 >>
active
```

Cinco tarefas, cinco mudanças, e nenhuma na segunda vez.

## Pacotes: qual módulo

| Módulo | Onde |
| --- | --- |
| `ansible.builtin.apt` | Debian, Ubuntu |
| `ansible.builtin.dnf` | Fedora, Red Hat, AlmaLinux, Rocky |
| `ansible.builtin.package` | Escolhe sozinho, com menos opções |
| `ansible.builtin.yum` | Hoje é um apelido do `dnf`. Só aparece em código antigo |

| `state` | Faz |
| --- | --- |
| `present` | Instala se faltar. Se já houver, deixa como está |
| `latest` | Instala **ou atualiza** para a mais nova |
| `absent` | Remove |

O nome do pacote pode mudar entre famílias: o servidor Apache é `apache2` no Debian e `httpd` no Red Hat. Para atender aos dois, use um `when` com o [`os_family`](/conceitos/facts-do-ansible):

```yaml familias.yml
- name: Uma receita para duas famílias
  hosts: all
  tasks:
    - name: Debian e parentes
      ansible.builtin.apt:
        name: cron
        update_cache: true
      become: true
      when: ansible_facts['os_family'] == 'Debian'

    - name: Red Hat e parentes
      ansible.builtin.dnf:
        name: cronie
      when: ansible_facts['os_family'] == 'RedHat'
```

```text
TASK [Debian e parentes] ***
skipping: [rh1]
changed: [web1]
TASK [Red Hat e parentes] ***
skipping: [web1]
changed: [rh1]
```

Aqui, `web1` é um Debian, e `rh1` é um AlmaLinux. Cada um pulou a tarefa do outro.

> [!nao] Cuidado com o latest
>
> `state: latest` atualiza **no dia em que você rodar**. Na terça, o deploy troca também a versão do banco, sem ninguém pedir. Em produção, use `present` ou fixe a versão, como `name: nginx=1.26.3-3+deb13u1`, e atualize numa receita separada.

## Serviços: agora e depois

- **`state: started`** — ligado **agora**.
- **`enabled: true`** — liga **no próximo boot**.
- **`state: restarted`** — reinicia **toda vez** que a receita roda. Deixe para os [handlers](/conceitos/handlers-no-ansible).
- **`state: reloaded`** — relê a configuração sem derrubar quem está conectado.
- **`daemon_reload: true`** — faz o systemd reler os arquivos, quando você mudou um serviço.

O módulo `service` serve para qualquer sistema. O `systemd_service` tem as opções próprias do systemd.

## Usuários sem surpresa

O `append: true` é o detalhe que mais machuca. **Sem** ele, `groups: equipe` significa “**só** equipe”, e a pessoa sai dos outros grupos, inclusive o do `sudo`.

Para demitir: `state: absent` apaga o usuário, e `remove: true` apaga também a pasta pessoal.

A senha precisa chegar **embaralhada**, e nunca em texto puro:

```yaml
password: "{{ senha_da_ana | password_hash('sha512', salt_da_ana) }}"
update_password: on_create
```

Sem um `salt` fixo, o resultado muda a cada rodada, e a tarefa dá `changed` sempre. O `on_create` só define a senha na criação e não desfaz a que a pessoa escolheu depois.

> [!sim] Chave no lugar de senha
>
> Com `authorized_key`, ninguém precisa de senha para entrar. Com `exclusive: true`, só ficam as chaves da sua lista, e uma chave plantada por um invasor some na próxima execução. Teste antes, para não se trancar para fora.

> [!atencao] O apt trancado
>
> Servidor recém-criado costuma estar se atualizando sozinho, e o `apt` responde que o arquivo está travado (*lock*). O módulo espera até 60 segundos. Se não bastar, aumente com `lock_timeout: 300`.
