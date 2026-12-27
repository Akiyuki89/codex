> [!definicao]
>
> **Depurar** é descobrir por que a receita não fez o que você esperava. O caminho vai do mais barato ao mais caro: **ler** a mensagem, **aumentar** os detalhes, **olhar** as variáveis e, se precisar, **parar** no ponto exato da falha.

> [!analogia] O árbitro de vídeo
>
> Em campo, ninguém sabe se foi pênalti. O árbitro vai à cabine: vê o lance, depois o **zoom**, depois quadro a quadro. Ele não repete o jogo inteiro. Volta ao segundo certo e olha de perto.

```animacao
arbitro-de-video-ansible
```

## Ler a mensagem

```yaml prato.yml
- name: Anunciar o prato do dia
  hosts: web1
  gather_facts: false
  vars:
    prato: moqueca
  tasks:
    - name: Anunciar
      ansible.builtin.debug:
        msg: "Hoje tem {{ pratto }}"
```

```bash
ansible-playbook prato.yml
```

```text
[ERROR]: Task failed: Finalization of task args for 'ansible.builtin.debug' failed: Error while resolving value for 'msg': 'pratto' is undefined

Task failed.
Origin: /projeto/prato.yml:7:7

5     prato: moqueca
6   tasks:
7     - name: Anunciar
        ^ column 7

<<< caused by >>>

Finalization of task args for 'ansible.builtin.debug' failed.
Origin: /projeto/prato.yml:8:7

6   tasks:
7     - name: Anunciar
8       ansible.builtin.debug:
        ^ column 7

<<< caused by >>>

Error while resolving value for 'msg': 'pratto' is undefined
Origin: /projeto/prato.yml:9:14

7     - name: Anunciar
8       ansible.builtin.debug:
9         msg: "Hoje tem {{ pratto }}"
               ^ column 14
```

A mensagem vai do geral ao particular. O último trecho, depois do último `caused by`, é o mais útil: arquivo, linha, coluna e a causa. Aqui, uma letra a mais.

## Aumentar o zoom

| Opção | Mostra também |
| --- | --- |
| (nenhuma) | Nome da tarefa e resultado |
| `-v` | O que cada módulo devolveu |
| `-vv` | O arquivo e a linha de cada tarefa |
| `-vvv` | A conexão: usuário, chave e comandos SSH |
| `-vvvv` | A conversa completa do SSH |

Comece com `-v`. O `-vvv` é para problema de **conexão**, e rende centenas de linhas. Limite a um servidor e a um pedaço: `--limit web1 --start-at-task "Anunciar"`.

## Olhar as variáveis

```yaml olhar.yml
- name: Olhar de perto
  hosts: web1
  gather_facts: false
  vars:
    porta: "8080"
  tasks:
    - name: Valor e tipo
      ansible.builtin.debug:
        msg: "{{ porta }} é {{ porta | ansible.builtin.type_debug }}"

    - name: A variável inteira, só quando eu pedir detalhes
      ansible.builtin.debug:
        var: hostvars[inventory_hostname].group_names
        verbosity: 1
```

```bash
ansible-playbook olhar.yml
```

```text
TASK [Valor e tipo] ***
ok: [web1] =>
    msg: 8080 é str
TASK [A variável inteira, só quando eu pedir detalhes] ***
skipping: [web1]
```

O valor parecia um número, e era **texto**. Metade dos `when` misteriosos termina aqui. A segunda tarefa foi pulada: com `verbosity: 1`, ela só fala quando você usa `-v`, e pode ficar no projeto.

Para saber **de onde** veio um valor, `ansible-inventory --host web1` mostra o que o inventário entrega. A [ordem de precedência](/conceitos/precedencia-de-variaveis-no-ansible) explica o resto.

## Parar no lance

O **debugger** congela o playbook na tarefa que falhou e abre um pequeno terminal:

```bash
ANSIBLE_ENABLE_TASK_DEBUGGER=true ansible-playbook prato.yml
```

```text
[web1] TASK: Anunciar (debug)> p task.args
{'msg': 'Hoje tem {{ pratto }}'}
[web1] TASK: Anunciar (debug)> p task_vars["prato"]
'moqueca'
[web1] TASK: Anunciar (debug)> task_vars["pratto"] = task_vars["prato"]
[web1] TASK: Anunciar (debug)> update_task
[web1] TASK: Anunciar (debug)> redo
ok: [web1] =>
    msg: Hoje tem moqueca
```

| Comando | Faz |
| --- | --- |
| `p expressão` | Mostra. Use `p task.args`, `p task_vars["nome"]`, `p result` |
| `task_vars["nome"] = valor` | Muda uma variável, só nesta execução |
| `update_task` | Recalcula a tarefa com as variáveis novas |
| `redo` (ou `r`) | Tenta de novo |
| `continue` (ou `c`) | Desiste desta tarefa e segue |
| `quit` (ou `q`) | Encerra |

A correção vale só para esta execução. Depois, conserte o arquivo. Para parar numa tarefa específica, escreva `debugger: on_failed` nela, em vez de ligar para todas.

## Guardar o filme

```ini
[defaults]
log_path = ./ansible.log
callback_result_format = yaml
```

O **`log_path`** guarda tudo o que apareceu na tela, com data e hora. O registro também guarda os [segredos que escaparem](/conceitos/segredos-fora-dos-logs), então deixe-o fora do Git.

Quem formata a tela é o **callback** principal. Outros, ligados em `callbacks_enabled`, fazem trabalho extra: [medir tempos](/conceitos/ansible-mais-rapido), avisar no Slack, enviar para um sistema de observabilidade.

> [!sim] O caso mínimo
>
> Não achou? Copie só a tarefa suspeita para um playbook de dez linhas, com `hosts: web1` e as variáveis escritas ali. Se falhar, você tem o erro sem o barulho. Se passar, o problema está no que ficou de fora.

> [!atencao] Entrar na cena do crime
>
> Com `ANSIBLE_KEEP_REMOTE_FILES=1` e `-vvv`, o Ansible não apaga o módulo que copiou. Entre no servidor, ache o arquivo `AnsiballZ_…py` no caminho que apareceu na tela e rode com `explode` para abrir o código, ou com `execute` para repetir. É assim que se depura um [módulo próprio](/conceitos/criar-modulos-do-ansible). Com o pipelining ligado, nada é copiado: desligue-o antes.
