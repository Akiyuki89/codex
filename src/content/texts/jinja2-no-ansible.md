> [!definicao]
>
> **Jinja2** é a linguagem que preenche as lacunas das receitas. Tudo o que está entre `{{` e `}}` é uma **expressão**: o Ansible calcula e põe o resultado no lugar.

> [!analogia] O funil de temperos
>
> A batata entra crua no começo da esteira. Passa pelo descascador, pelo cortador, pela fritadeira, e sai pronta. Cada máquina faz **uma coisa** e entrega à próxima. Os **filtros** do Jinja2 são essas máquinas, e o `|` é a esteira.

```animacao
esteira-da-batata-ansible
```

## O que cabe entre as chaves

```yaml contas.yml
- name: Contas entre chaves
  hosts: localhost
  gather_facts: false
  vars:
    prato: "  moqueca "
    mesas: 12
    pedidos: [10, 25, 7]
    cliente:
      nome: Ana
  tasks:
    - name: Várias expressões
      ansible.builtin.debug:
        msg:
          - "{{ cliente.nome }}"
          - "{{ mesas * 4 }}"
          - "{{ prato | trim | upper }}"
          - "{{ pedidos | sum }} em {{ pedidos | length }} pedidos"
          - "{{ 'cheio' if mesas > 10 else 'vazio' }}"
          - "{{ 'Bom dia, ' ~ cliente.nome }}"
```

```bash
ansible-playbook contas.yml
```

```text
    msg:
    - Ana
    - 48
    - MOQUECA
    - 42 em 3 pedidos
    - cheio
    - Bom dia, Ana
```

| Forma | Faz |
| --- | --- |
| `cliente.nome` ou `cliente['nome']` | Entra no valor. Com colchetes, funciona sempre |
| `a \| filtro` | Transforma |
| `x if condição else y` | Escolhe |
| `a ~ b` | Cola textos |
| `a is teste` | Pergunta |

## Quando o valor não existe

Usar uma variável que ninguém definiu **para a execução**, e isso é bom: melhor parar que gravar um arquivo com um buraco no meio.

```yaml faltou.yml
- name: Valor que falta
  hosts: localhost
  gather_facts: false
  tasks:
    - name: Com plano B
      ansible.builtin.debug:
        msg: "Porta {{ porta | default(8080) }}"

    - name: Sem plano B
      ansible.builtin.debug:
        msg: "Domínio {{ dominio }}"
```

```bash
ansible-playbook faltou.yml
```

```text
TASK [Com plano B] ***
ok: [localhost] =>
    msg: Porta 8080
TASK [Sem plano B] ***
[ERROR]: Task failed: Finalization of task args for 'ansible.builtin.debug' failed: Error while resolving value for 'msg': 'dominio' is undefined
```

- **`default(8080)`** — vale quando a variável **não existe**.
- **`default(8080, true)`** — vale também quando ela existe e está vazia.
- **`default(omit)`** — tira o argumento da tarefa, como se você não o tivesse escrito. Bom para opções: `owner: "{{ dono | default(omit) }}"`.
- **`mandatory`** — reclama com uma mensagem clara se faltar.

## Testes: perguntas de sim ou não

```yaml testes.yml
- name: Perguntas
  hosts: localhost
  gather_facts: false
  vars:
    versao: "2.10.0"
    arquivo: cardapio.pdf
  tasks:
    - name: Responder
      ansible.builtin.debug:
        msg:
          - "definida? {{ versao is defined }}"
          - "2.10 é mais nova que 2.9? {{ versao is version('2.9', '>=') }}"
          - "como texto, seria? {{ versao >= '2.9' }}"
          - "é pdf? {{ arquivo is match('.*\\.pdf$') }}"
```

```bash
ansible-playbook testes.yml
```

```text
    msg:
    - definida? True
    - 2.10 é mais nova que 2.9? True
    - como texto, seria? False
    - é pdf? True
```

O terceiro resultado é o motivo de existir o teste `version`: como **texto**, “2.10” vem antes de “2.9”, porque o 1 vem antes do 9.

## Onde não usar chaves

No [`when`](/conceitos/when-no-ansible), no `until`, no `failed_when` e no `that` do `assert`, tudo **já é** expressão:

```yaml
when: porta | default(80) == 443     # certo
when: "{{ porta }} == 443"           # errado
```

E o resultado precisa ser um **sim ou não** de verdade. Desde o ansible-core 2.19, um texto solto não serve de condição:

```yaml condicao.yml
- name: Condição que não é sim nem não
  hosts: localhost
  gather_facts: false
  vars:
    dominio: loja.exemplo.com
  tasks:
    - name: Só se houver domínio
      ansible.builtin.debug:
        msg: tem domínio
      when: dominio
```

```bash
ansible-playbook condicao.yml
```

```text
[ERROR]: Task failed: A 'when' expression failed: Conditional result (True) was derived from value
of type 'str' at '/projeto/condicao.yml:5:14'. Conditionals must have a boolean result.
```

O certo é perguntar de verdade: `when: dominio | length > 0`. Playbooks antigos quebram muito aqui.

> [!nao] Um erro comum
>
> Pôr chaves dentro de chaves: `"{{ pratos[{{ numero }}] }}"`. Dentro da expressão, a variável vai sem chaves: `"{{ pratos[numero] }}"`.

> [!atencao] Quem faz a conta é a sua máquina
>
> A expressão é calculada no control node, antes de a tarefa viajar. Por isso `lookup('file', 'nota.txt')` lê um arquivo **seu**, e não do servidor. Para ler do servidor, use o módulo `slurp` ou um comando com `register`.
