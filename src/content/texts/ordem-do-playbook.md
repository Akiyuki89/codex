> [!definicao]
>
> Dentro de um play, a ordem **não é** a ordem em que você escreveu as seções. Ela é fixa: `pre_tasks`, depois `roles`, depois `tasks`, depois `post_tasks`. E, quando o arquivo cresce, `import` e `include` o dividem em pedaços.

> [!analogia] O dia do restaurante
>
> Antes de abrir, limpa-se o salão (`pre_tasks`). Depois a **equipe de sempre** faz o trabalho conhecido (`roles`). Vêm os pedidos **especiais do dia** (`tasks`). Por fim, fecha-se o caixa (`post_tasks`). Trocar os quadros de lugar na parede não muda essa ordem.

```animacao
dia-do-restaurante-ansible
```

## Vendo a ordem

As seções foram escritas embaralhadas de propósito:

```yaml roles/equipe/tasks/main.yml
- name: 2, a role
  ansible.builtin.debug:
    msg: trabalho da equipe
```

```yaml dia.yml
- name: Um dia de restaurante
  hosts: web1
  gather_facts: false
  post_tasks:
    - name: 4, post_tasks
      ansible.builtin.debug:
        msg: fechar o caixa
  tasks:
    - name: 3, tasks
      ansible.builtin.debug:
        msg: pedido especial
  roles:
    - equipe
  pre_tasks:
    - name: 1, pre_tasks
      ansible.builtin.command: "true"
      notify: Tocar o sino
  handlers:
    - name: Tocar o sino
      ansible.builtin.debug:
        msg: o handler das pre_tasks
```

```bash
ansible-playbook dia.yml
```

```text
TASK [1, pre_tasks] ***
changed: [web1]
RUNNING HANDLER [Tocar o sino] ***
ok: [web1] =>
    msg: o handler das pre_tasks
TASK [equipe : 2, a role] ***
ok: [web1] =>
    msg: trabalho da equipe
TASK [3, tasks] ***
ok: [web1] =>
    msg: pedido especial
TASK [4, post_tasks] ***
ok: [web1] =>
    msg: fechar o caixa
```

O [handler](/conceitos/handlers-no-ansible) tocou **antes** da role. Há três momentos para isso: depois das `pre_tasks`, depois de `roles` e `tasks` juntas e depois das `post_tasks`. Escreva as seções na ordem em que rodam, por respeito a quem vai ler.

Um uso comum: `pre_tasks` tira o servidor do balanceador, as roles atualizam, e `post_tasks` testa e devolve.

## Dividir em arquivos

```arvore
projeto
├── site.yml
├── banco.yml
├── web.yml
└── tarefas
    ├── Debian.yml
    └── RedHat.yml
```

O `site.yml` pode ser só um índice:

```yaml
- name: Primeiro o banco
  ansible.builtin.import_playbook: banco.yml

- name: Depois a web
  ansible.builtin.import_playbook: web.yml
```

`ansible-playbook site.yml` roda tudo, e `ansible-playbook web.yml` roda só um pedaço.

## import ou include

| | `import_tasks` | `include_tasks` |
| --- | --- | --- |
| Quando é lido | Antes de tudo começar | Quando a execução chega ali |
| Nome do arquivo com variável de servidor | Não pode | Pode |
| Funciona com `loop` | Não | Sim |
| Aparece no `--list-tasks` | Sim, tarefa por tarefa | Só a linha do include |
| `when` e `tags` | Passam para cada tarefa de dentro | Valem só para a linha do include |

Pense em **colar a página no caderno** antes de começar (*import*) ou **ir buscar a página** quando chegar nela (*include*).

O caso clássico do include é escolher o arquivo pelo sistema:

```yaml tarefas/Debian.yml
- name: Tarefa que só existe no arquivo do Debian
  ansible.builtin.debug:
    msg: caminho do Debian
```

```yaml escolher.yml
- name: Escolher o arquivo na hora
  hosts: web1
  tasks:
    - name: Ler as tarefas da família
      ansible.builtin.include_tasks: "tarefas/{{ ansible_facts['os_family'] }}.yml"
```

```bash
ansible-playbook escolher.yml
```

```text
TASK [Gathering Facts] ***
ok: [web1]
TASK [Ler as tarefas da família] ***
included: /projeto/tarefas/Debian.yml for web1
TASK [Tarefa que só existe no arquivo do Debian] ***
ok: [web1] =>
    msg: caminho do Debian
```

> [!sim] Na dúvida, import
>
> Ele mostra os erros de escrita antes de encostar em qualquer servidor, e as [tags](/conceitos/tags-e-recortes-no-ansible) funcionam como você espera. Passe para `include` quando precisar de `loop` ou de um nome calculado.

> [!nao] Um erro comum
>
> Pôr uma tag num `include_tasks` e rodar com `--tags`. A linha do include roda, mas as tarefas de dentro, sem a tag, são puladas. Ou troque por import, ou passe a tag para dentro com `apply`.

> [!atencao] O import repete a pergunta
>
> `import_tasks` com `when` confere a condição **em cada tarefa** de dentro. Se a primeira tarefa muda a variável da condição, as outras podem ser puladas no meio do caminho. O `include_tasks` pergunta uma vez só, na entrada.
