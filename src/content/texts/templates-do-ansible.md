> [!definicao]
>
> Um **template** é um arquivo modelo, com lacunas, que o Ansible preenche para **cada servidor**. Por costume, ele termina em `.j2`, de Jinja2, e mora numa pasta `templates`.

> [!analogia] O carimbo com data
>
> O carimbo do cartório tem o texto fixo e rodinhas que mudam a data e o número. Ninguém faz um carimbo novo por dia. Gira-se a rodinha, e o texto em volta continua igual.

```animacao
carimbo-com-rodinhas-ansible
```

## O modelo e o resultado

```jinja templates/cardapio.conf.j2
# {{ ansible_managed }}
# Cozinha: {{ inventory_hostname }}
chef = {{ chef }}
mesas = {{ mesas | default(10) }}

{% for prato in pratos %}
prato = {{ prato.nome }}, R$ {{ prato.preco }}
{% endfor %}

{% if delivery %}
delivery = sim
{% endif %}
```

| Marca | Faz |
| --- | --- |
| `{{ … }}` | **Escreve** um valor |
| `{% … %}` | Dá uma **ordem**: `for`, `if`, `set` |
| `{# … #}` | Comentário, some no resultado |

```yaml cardapio.yml
- name: Escrever o cardápio
  hosts: web
  become: true
  gather_facts: false
  vars:
    chef: Ana
    delivery: "{{ inventory_hostname == 'web1' }}"
    pratos:
      - { nome: Moqueca, preco: 48 }
      - { nome: Feijoada, preco: 39 }
  tasks:
    - name: O cardápio está atualizado
      ansible.builtin.template:
        src: cardapio.conf.j2
        dest: /etc/cardapio.conf
        owner: root
        group: root
        mode: "0644"
```

```bash
ansible-playbook cardapio.yml > /dev/null
ansible web -a "cat /etc/cardapio.conf"
```

```text
web1 | CHANGED | rc=0 >>
# Ansible managed
# Cozinha: web1
chef = Ana
mesas = 10

prato = Moqueca, R$ 48
prato = Feijoada, R$ 39

delivery = sim
web2 | CHANGED | rc=0 >>
# Ansible managed
# Cozinha: web2
chef = Ana
mesas = 10

prato = Moqueca, R$ 48
prato = Feijoada, R$ 39
```

Um modelo, dois arquivos. O `ansible_managed` escreve um aviso de que o arquivo é gerado, para ninguém editar à mão e perder a mudança.

## Ver a mudança antes de fazer

Mude um preço e peça um ensaio com `--check --diff`:

```bash
sed -i 's/preco: 39/preco: 42/' cardapio.yml
ansible-playbook cardapio.yml --check --diff --limit web1
```

```text
--- before: /etc/cardapio.conf
+++ after: …/cardapio.conf.j2
 mesas = 10

 prato = Moqueca, R$ 48
-prato = Feijoada, R$ 39
+prato = Feijoada, R$ 42

 delivery = sim

changed: [web1]
```

O sinal de menos mostra o que sai, e o de mais, o que entra. Nada foi gravado.

## As linhas em branco que ninguém pediu

O Ansible já apaga a quebra de linha logo depois de `{% … %}`. Mesmo assim, às vezes sobra espaço. O **hífen** dentro da marca come o branco daquele lado:

```jinja templates/lista.j2
vizinhos = {% for h in groups['web'] -%}
{{ h }}{{ '' if loop.last else ', ' }}
{%- endfor %}

```

```bash
ansible db1 -m ansible.builtin.template -a "src=templates/lista.j2 dest=/tmp/lista" > /dev/null
ansible db1 -a "cat /tmp/lista"
```

```text
db1 | CHANGED | rc=0 >>
vizinhos = web1, web2
```

- `-%}` apaga o branco **depois** da marca.
- `{%-` apaga o branco **antes** dela.
- `loop.last` é verdadeiro na última volta. Há também `loop.first` e `loop.index`.

Para uma lista assim, `{{ groups['web'] | join(', ') }}` faz o mesmo em uma linha. Prefira o filtro quando ele existir.

## Testar antes de trocar

Um erro no arquivo do `sudo` tranca todo mundo do lado de fora. O **`validate`** testa o arquivo novo **antes** de pôr no lugar do antigo. O `%s` vira o caminho do arquivo temporário:

```yaml sudo.yml
- name: Mexer no sudo sem se trancar
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: A regra do sudo está no lugar
      ansible.builtin.copy:
        content: "ana ALL=(ALL) NOPASWORD: ALL\n"
        dest: /etc/sudoers.d/ana
        owner: root
        group: root
        mode: "0440"
        validate: /usr/sbin/visudo -cf %s
```

```bash
ansible-playbook sudo.yml
```

```text
fatal: [web1]: FAILED! =>
    ansible_facts:
        discovered_interpreter_python: /usr/bin/python3.13
    changed: false
    checksum: ceac00fb7ce5b502577e8d2e2ebca9999270ca26
    exit_status: 1
    msg: failed to validate
    stderr: |-
        …/.source:1:29: syntax error
        ana ALL=(ALL) NOPASWORD: ALL
                                    ^
    stderr_lines: <omitted>
    stdout: ''
    stdout_lines: <omitted>
```

```bash
ansible web1 -b -a "ls /etc/sudoers.d"
```

```text
web1 | CHANGED | rc=0 >>
README
chef
```

A palavra `NOPASWORD` está errada, com um S a menos. O teste pegou, a tarefa falhou e o arquivo **nem chegou** à pasta. Funciona também com `nginx -t -c %s` e `sshd -t -f %s`. O módulo `template` tem a mesma opção.

> [!sim] Pouca lógica no modelo
>
> Um template cheio de `if` aninhado vira um programa que ninguém testa. Faça a conta numa variável, no `group_vars`, e deixe o modelo só escrever.

> [!atencao] Data dentro do modelo quebra a idempotência
>
> Um `{{ ansible_facts['date_time']['iso8601'] }}` no cabeçalho muda a cada segundo. A tarefa dará `changed` para sempre e reiniciará o serviço sem necessidade.
