> [!definicao]
>
> Estes são quatro **exercícios** para fazer no [laboratório](/conceitos/laboratorio-do-ansible) de três servidores. Cada um tem um **pedido**, uma **prova** e um **gabarito**. O seu jeito pode ser diferente do gabarito: o que manda é passar na prova.

> [!analogia] O pátio da autoescola
>
> Antes da rua, vem o pátio: cone, baliza, meia embreagem. Se o carro morre, ninguém buzina. O instrutor mostra **uma vez** e desce do carro. Quem só assiste à aula não aprende a dirigir.

```animacao
patio-da-autoescola-ansible
```

## 1. Inventário e SSH

**Pedido.** A cantina tem `web1`, `web2` e `db1`. Escreva um inventário em que:

- exista um grupo `cantina` com todos, formado pelos grupos `web` e `banco`;
- todos tenham a variável `cidade: Recife`;
- só o `web2` tenha `reserva: true`.

**Prova.** A árvore aparece certa, e os três respondem ao `ping`.

**Gabarito:**

```yaml lab1.yml
cantina:
  children:
    web:
      hosts:
        web1:
        web2:
          reserva: true
    banco:
      hosts:
        db1:
  vars:
    cidade: Recife
```

```bash
ansible-inventory -i lab1.yml --graph --vars
```

```text
@all:
  |--@ungrouped:
  |--@cantina:
  |  |--@web:
  |  |  |--web1
  |  |  |  |--{cidade = Recife}
  |  |  |--web2
  |  |  |  |--{cidade = Recife}
  |  |  |  |--{reserva = True}
  |  |--@banco:
  |  |  |--db1
  |  |  |  |--{cidade = Recife}
  |  |--{cidade = Recife}
```

```bash
ansible cantina -i lab1.yml -m ansible.builtin.ping
```

```text
web1 | SUCCESS =>
db1 | SUCCESS =>
web2 | SUCCESS =>
```

O `ping` do Ansible entra por SSH e confere o Python. Três `SUCCESS` provam o caminho inteiro.

**Vá além.** Mostre só o reserva: `ansible web -i lab1.yml -m ansible.builtin.debug -a "var=reserva"`. O que aparece no `web1`, e por quê?

## 2. Configuração de Linux

**Pedido.** Nos três servidores:

- os pacotes `curl` e `tree` estão instalados;
- existe o usuário `bia`, com o shell `/bin/bash`;
- existe a pasta `/srv/cantina`, da `bia`, em que só ela escreve;
- o arquivo `/etc/motd` diz o nome do servidor.

**Prova.** A segunda execução termina com `changed=0`.

**Gabarito:**

```yaml lab2.yml
- name: Preparar os servidores da cantina
  hosts: all
  become: true
  tasks:
    - name: As ferramentas estão instaladas
      ansible.builtin.apt:
        name: [curl, tree]
        update_cache: true
        cache_valid_time: 3600

    - name: A Bia tem uma conta
      ansible.builtin.user:
        name: bia
        shell: /bin/bash

    - name: A pasta da cantina é da Bia
      ansible.builtin.file:
        path: /srv/cantina
        state: directory
        owner: bia
        group: bia
        mode: "0755"

    - name: A mensagem de entrada diz onde você está
      ansible.builtin.copy:
        content: "Você entrou em {{ inventory_hostname }}\n"
        dest: /etc/motd
        mode: "0644"
```

```bash
ansible-playbook lab2.yml > /dev/null
ansible-playbook lab2.yml | grep ok=
```

```text
db1                        : ok=5    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web1                       : ok=5    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
web2                       : ok=5    changed=0    unreachable=0    failed=0    skipped=0    rescued=0    ignored=0
```

Se o seu `changed` não zerou, procure um `command` ou `shell`: quase sempre há um módulo para aquilo.

## 3. Uma role de nginx

**Pedido.** Escreva uma role `vitrine` que instale o nginx e publique uma página com um título. O título vem de uma variável com valor padrão. O nginx **recarrega só se a página de configuração mudar**.

**Prova.** Com `-e vitrine_porta=8081`, o handler roda. Repetindo o mesmo comando, ele não roda.

**Gabarito:**

```yaml roles/vitrine/defaults/main.yml
vitrine_titulo: Cantina da Ana
vitrine_porta: 80
```

```yaml roles/vitrine/tasks/main.yml
- name: O nginx está instalado
  ansible.builtin.apt:
    name: nginx
    update_cache: true
    cache_valid_time: 3600

- name: A página está publicada
  ansible.builtin.copy:
    content: "<h1>{{ vitrine_titulo }}</h1>\n"
    dest: /var/www/html/index.html
    mode: "0644"

- name: O site está configurado
  ansible.builtin.template:
    src: site.conf.j2
    dest: /etc/nginx/sites-available/default
    mode: "0644"
  notify: Recarregar o nginx

- name: O nginx está ligado
  ansible.builtin.systemd_service:
    name: nginx
    state: started
    enabled: true
```

```jinja roles/vitrine/templates/site.conf.j2
server {
    listen {{ vitrine_porta }} default_server;
    root /var/www/html;
}
```

```yaml roles/vitrine/handlers/main.yml
- name: Recarregar o nginx
  ansible.builtin.systemd_service:
    name: nginx
    state: reloaded
```

```yaml lab3.yml
- name: Montar a vitrine
  hosts: web
  become: true
  roles:
    - vitrine
```

```bash
ansible-playbook lab3.yml > /dev/null
ansible-playbook lab3.yml -e vitrine_porta=8081 | grep -A2 HANDLER
echo "== de novo =="; ansible-playbook lab3.yml -e vitrine_porta=8081 | grep -c HANDLER || true
```

```text
RUNNING HANDLER [vitrine : Recarregar o nginx]
changed: [web2]
changed: [web1]
== de novo ==
0
```

A página é um arquivo comum: mudar o texto não pede recarga. Por isso só o `template` da configuração leva o `notify`.

## 4. Segredos no cofre

**Pedido.** A senha do banco é `moqueca-secreta`. Guarde-a cifrada, faça o playbook usá-la e **não deixe** que ela apareça na tela.

**Prova.** O arquivo começa com `$ANSIBLE_VAULT`, e a saída com `-v` não mostra a senha.

**Gabarito:**

```yaml lab4.yml
- name: Usar a senha sem mostrar
  hosts: web1
  gather_facts: false
  vars_files:
    - segredo.yml
  tasks:
    - name: A senha está no arquivo da aplicação
      ansible.builtin.copy:
        content: "BANCO_SENHA={{ vault_banco_senha }}\n"
        dest: ~/loja.env
        mode: "0600"
      no_log: true
```

```bash
echo 'chave-do-cofre' > .senha && chmod 600 .senha
echo 'vault_banco_senha: moqueca-secreta' > segredo.yml
ansible-vault encrypt --vault-password-file .senha segredo.yml
head -1 segredo.yml
ansible-playbook lab4.yml --vault-password-file .senha -v | grep -c moqueca || true
```

```text
Encryption successful
$ANSIBLE_VAULT;1.1;AES256
0
```

O último número é a contagem de vezes em que a senha apareceu: **zero**. Falta um passo que nenhum comando faz por você: pôr `.senha` no `.gitignore`.

## Você está pronto para a rua quando

- [ ] escreve um inventário com grupos de grupos sem consultar;
- [ ] escolhe o módulo antes de pensar em `shell`;
- [ ] sabe dizer por que um handler rodou ou não;
- [ ] nunca deixou uma senha aberta no Git.

> [!atencao] Quebre de propósito
>
> Apague uma peça à mão: `ssh chef@web1 sudo rm -r /srv/cantina`. Rode o exercício 2 de novo. Só uma tarefa, em um servidor, vai ficar amarela. Ver o Ansible consertar **apenas** o que saiu do lugar ensina mais que uma página de teoria.
