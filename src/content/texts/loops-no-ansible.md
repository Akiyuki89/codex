> [!definicao]
>
> O **`loop`** faz a mesma tarefa **para cada item** de uma lista. O **`until`** faz a mesma tarefa **até dar certo**, com um limite de tentativas.

> [!analogia] Colar figurinhas e bater à porta
>
> Colar figurinhas é um `loop`: uma lista, o mesmo gesto, uma por vez, até acabar. Bater à porta é um `until`: toca, espera um pouco, toca de novo. Depois de cinco tentativas, vai embora.

```animacao
figurinhas-e-porta-ansible
```

## Para cada item

```yaml equipe.yml
- name: Repetir para cada um
  hosts: web1
  become: true
  gather_facts: false
  vars:
    equipe:
      - { nome: ana, turno: manhã }
      - { nome: bia, turno: tarde }
      - { nome: caio, turno: noite }
    portas:
      http: 80
      https: 443
  tasks:
    - name: Criar cada pessoa
      ansible.builtin.user:
        name: "{{ item.nome }}"
        comment: "Turno da {{ item.turno }}"
      loop: "{{ equipe }}"
      loop_control:
        label: "{{ item.nome }}"

    - name: Percorrer um dicionário
      ansible.builtin.debug:
        msg: "{{ item.key }} usa a porta {{ item.value }}"
      loop: "{{ portas | dict2items }}"
      loop_control:
        label: "{{ item.key }}"
```

```bash
ansible-playbook equipe.yml
```

```text
TASK [Criar cada pessoa] ***
changed: [web1] => (item=ana)
changed: [web1] => (item=bia)
changed: [web1] => (item=caio)
TASK [Percorrer um dicionário] ***
ok: [web1] => (item=http) =>
    msg: http usa a porta 80
ok: [web1] => (item=https) =>
    msg: https usa a porta 443
```

O **`label`** escolhe o que aparece entre parênteses. Sem ele, o item inteiro é impresso, inclusive uma senha, se houver.

| `loop_control` | Faz |
| --- | --- |
| `label` | Encurta a saída |
| `index_var: i` | Conta as voltas, a partir de 0 |
| `loop_var: pessoa` | Troca o nome `item` por outro |
| `pause: 3` | Espera três segundos entre as voltas |

O `loop_var` salva vidas quando um `include_tasks` em loop chama um arquivo que **também** tem um loop: os dois usariam `item`, e um atropelaria o outro.

## Filtrar as voltas

Com `when`, a pergunta é feita **a cada volta**. Muitas vezes fica mais limpo filtrar a lista antes:

```yaml
loop: "{{ equipe | selectattr('turno', 'equalto', 'noite') }}"
```

## Guardar os resultados

Com `register` num loop, vem uma lista em `results`, com um resultado por volta:

```yaml pastas.yml
- name: Conferir várias pastas
  hosts: web1
  gather_facts: false
  tasks:
    - name: Olhar cada uma
      ansible.builtin.stat:
        path: "{{ item }}"
      loop: [/etc, /srv, /nada]
      register: olhares

    - name: Quais faltam?
      ansible.builtin.debug:
        msg: "faltam: {{ olhares.results | rejectattr('stat.exists') | map(attribute='item') | join(', ') }}"
```

```bash
ansible-playbook pastas.yml
```

```text
    msg: 'faltam: /nada'
```

## Até dar certo

```yaml porta.yml
- name: Bater à porta até alguém abrir
  hosts: web1
  gather_facts: false
  tasks:
    - name: Um serviço que demora cinco segundos para acordar
      ansible.builtin.shell: setsid sh -c 'sleep 5; exec python3 -m http.server 8080' > /dev/null 2>&1 &
      changed_when: true

    - name: Perguntar até responder 200
      ansible.builtin.uri:
        url: http://localhost:8080
      register: resposta
      until: resposta.status == 200
      retries: 10
      delay: 2

    - name: Contar as tentativas
      ansible.builtin.debug:
        msg: "atendeu na tentativa {{ resposta.attempts }}"
```

```bash
ansible-playbook porta.yml
```

```text
TASK [Um serviço que demora cinco segundos para acordar] ***
changed: [web1]
TASK [Perguntar até responder 200] ***
FAILED - RETRYING: [web1]: Perguntar até responder 200 (9 retries left).
FAILED - RETRYING: [web1]: Perguntar até responder 200 (8 retries left).
FAILED - RETRYING: [web1]: Perguntar até responder 200 (7 retries left).
ok: [web1]
TASK [Contar as tentativas] ***
ok: [web1] =>
    msg: atendeu na tentativa 4
```

- **`until`** — a condição de parada, sem chaves.
- **`retries`** — quantas vezes tentar.
- **`delay`** — quantos segundos esperar entre uma e outra.

As linhas *FAILED - RETRYING* assustam e são normais: é a campainha tocando.

## Quando não repetir

`apt` e `dnf` aceitam a **lista inteira**. Com `loop`, são três idas ao gerenciador de pacotes. Com a lista, uma só:

```yaml
- name: Uma ida só
  ansible.builtin.apt:
    name: [git, curl, unzip]
```

## O jeito antigo

Código mais velho usa `with_items`, `with_dict`, `with_fileglob` e parentes. Ainda funcionam. O `with_items` tem uma diferença: ele **desmancha** uma lista dentro da outra. Ao converter, use `loop: "{{ lista | flatten(levels=1) }}"` se havia listas aninhadas.

> [!nao] Um erro comum
>
> Passar um texto para o `loop`, como `loop: "{{ 'a,b' }}"`. O loop pede uma **lista**. Converta com `split(',')`. E lembre que `range(3)` precisa virar lista: `range(3) | list`.

> [!atencao] O until só vale se falhar bonito
>
> Se a tarefa termina com erro em todas as tentativas, o resultado final é uma falha normal, e a receita para. Para seguir mesmo assim, trate com [rescue](/conceitos/erros-no-ansible).
