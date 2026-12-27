> [!definicao]
>
> **`when`** é a condição de uma tarefa. Para **cada servidor**, o Ansible pergunta: “isto é verdade aqui?”. Se sim, a tarefa roda. Se não, aparece `skipping`, e segue o baile.

> [!analogia] O bilhete do porteiro
>
> “**Se** estiver chovendo, coloque o tapete.” “**Se** for morador **e** tiver mais de 18 anos, entregue a chave do salão.” O porteiro não discute, só confere cada caso na porta. Um prédio pode estar com chuva, e o outro não.

```animacao
bilhete-do-porteiro-ansible
```

## Condições de todo dia

```yaml quando.yml
- name: Condições
  hosts: all
  vars:
    ambiente: producao
    manutencao: false
  tasks:
    - name: Só no grupo web
      ansible.builtin.debug:
        msg: sou da web
      when: "'web' in group_names"

    - name: Duas condições, e as duas precisam valer
      ansible.builtin.debug:
        msg: Debian 13 em produção
      when:
        - ansible_facts['distribution'] == 'Debian'
        - ansible_facts['distribution_major_version'] is version('13', '>=')
        - ambiente == 'producao'

    - name: Uma ou outra
      ansible.builtin.debug:
        msg: banco ou manutenção
      when: inventory_hostname == 'db1' or manutencao
```

```bash
ansible-playbook quando.yml
```

```text
TASK [Só no grupo web] ***
ok: [web1] =>
    msg: sou da web
ok: [web2] =>
    msg: sou da web
skipping: [db1]
TASK [Duas condições, e as duas precisam valer] ***
ok: [web1] =>
    msg: Debian 13 em produção
ok: [web2] =>
    msg: Debian 13 em produção
ok: [db1] =>
    msg: Debian 13 em produção
TASK [Uma ou outra] ***
skipping: [web1]
skipping: [web2]
ok: [db1] =>
    msg: banco ou manutenção
```

| Escreva | Para |
| --- | --- |
| `==`, `!=`, `>`, `<=` | Comparar |
| `and`, `or`, `not` | Combinar. Com os dois tipos, use parênteses |
| Uma **lista** | Todas precisam valer, igual a `and` |
| `x in lista` | Está na lista? |
| `x is defined` | Existe? |
| `x is version('1.4', '>=')` | Comparar versões |

A condição `"'web' in group_names"` precisa das aspas de fora, porque o YAML se confunde com uma linha que começa com aspa simples.

## Decidir pelo que acabou de acontecer

```yaml depois.yml
- name: Decidir pelo passo anterior
  hosts: web
  become: true
  gather_facts: false
  tasks:
    - name: O programa da loja está instalado?
      ansible.builtin.command: which loja
      register: loja
      changed_when: false
      failed_when: loja.rc not in [0, 1]

    - name: Instalar se faltou
      ansible.builtin.copy:
        content: "#!/bin/sh\necho aberta\n"
        dest: /usr/local/bin/loja
        mode: "0755"
      when: loja.rc == 1
      register: instalacao

    - name: Comemorar só a novidade
      ansible.builtin.debug:
        msg: loja nova!
      when: instalacao is changed
```

```bash
ansible web1 -b -m ansible.builtin.copy -a "content='#!/bin/sh\n' dest=/usr/local/bin/loja mode=0755" > /dev/null
ansible-playbook depois.yml
```

```text
TASK [O programa da loja está instalado?] ***
ok: [web1]
ok: [web2]
TASK [Instalar se faltou] ***
skipping: [web1]
changed: [web2]
TASK [Comemorar só a novidade] ***
skipping: [web1]
ok: [web2] =>
    msg: loja nova!
```

O `web1` já tinha o programa, e o `web2` não. A mesma receita tomou dois caminhos.

| Teste | Verdadeiro quando |
| --- | --- |
| `r is changed` | A tarefa mudou algo |
| `r is failed`, `r is succeeded` | Falhou, deu certo |
| `r is skipped` | Foi pulada |
| `r.rc == 0` | O comando terminou bem |

> [!sim] Mudou, então reinicie?
>
> Para “se o arquivo mudou, reinicie o serviço”, não use `when`. Existe uma peça só para isso, o [handler](/conceitos/handlers-no-ansible).

## Condição num bloco inteiro

Três tarefas com o mesmo `when` ficam melhores num **`block`**:

```yaml
- name: Só na família Debian
  when: ansible_facts['os_family'] == 'Debian'
  block:
    - name: Primeiro passo
      ansible.builtin.debug:
        msg: um

    - name: Segundo passo
      ansible.builtin.debug:
        msg: dois
```

> [!nao] Um erro comum
>
> `when: minha_variavel`, com um **texto** dentro. Desde o ansible-core 2.19 isso dá erro: a condição precisa resultar em verdadeiro ou falso. Escreva `when: minha_variavel | length > 0`. Se o valor chega como texto “true” ou “false”, vindo de um `-e`, converta: `when: ligado | bool`.

> [!atencao] Pular não é gratuito
>
> A tarefa pulada ainda guarda um resultado no `register`, só que sem `stdout` nem `rc`. Se a próxima condição ler `loja.rc`, ela quebra. Confira antes, com `loja is not skipped`.
