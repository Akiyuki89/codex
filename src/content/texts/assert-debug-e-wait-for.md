> [!definicao]
>
> Três módulos **não mudam nada** no servidor. O **`debug`** mostra um valor, o **`assert`** confere uma condição e o **`wait_for`** espera algo acontecer. Eles são o painel, o cinto e o sinal vermelho da receita.

> [!analogia] Antes de decolar
>
> O piloto olha o **painel** (debug). Passa a **lista de checagem**: portas fechadas, combustível acima do mínimo. Se um item falha, não decola (assert). E, na pista, **espera** a torre liberar antes de acelerar (wait_for).

```animacao
antes-de-decolar-ansible
```

## Conferir antes de começar

O `assert` no topo da receita evita descobrir o problema na metade:

```yaml decolar.yml
- name: Conferir antes de mexer
  hosts: web1
  vars:
    versao: "2.4"
    ambiente: producao
  tasks:
    - name: Os valores fazem sentido
      ansible.builtin.assert:
        that:
          - versao is match('^\d+\.\d+\.\d+$')
          - ambiente in ['homologacao', 'producao']
          - ansible_facts['memtotal_mb'] > 512
        fail_msg: "A versão precisa ter três números, como 2.4.0. Recebi {{ versao }}."
        success_msg: Tudo certo para decolar
```

```bash
ansible-playbook decolar.yml
```

```text
fatal: [web1]: FAILED! =>
    assertion: versao is match('^\d+\.\d+\.\d+$')
    changed: false
    evaluated_to: false
    msg: A versão precisa ter três números, como 2.4.0. Recebi 2.4.
```

```bash
ansible-playbook decolar.yml -e versao=2.4.0
```

```text
    msg: Tudo certo para decolar
```

O resultado diz **qual** condição falhou, em `assertion`, e a sua frase diz **o que fazer**.

## O que há dentro de um resultado

```yaml dentro.yml
- name: Abrir o pacote
  hosts: web1
  gather_facts: false
  tasks:
    - name: Rodar um comando
      ansible.builtin.command: ls /etc/hostname /etc/nada
      register: resposta
      changed_when: false
      failed_when: false

    - name: Mostrar tudo
      ansible.builtin.debug:
        var: resposta
```

```bash
ansible-playbook dentro.yml
```

```text
    resposta:
        ansible_facts:
            discovered_interpreter_python: /usr/bin/python3.13
        ansible_parsed: true
        changed: false
        changed_when_result: false
        cmd:
        - ls
        - /etc/hostname
        - /etc/nada
        delta: '0:00:00.003454'
        end: '2026-12-27 15:19:41.192599'
        failed: false
        failed_when_result: false
        failed_when_suppressed_exception: (traceback unavailable)
        msg: The command exited with a non-zero return code.
        rc: 2
        start: '2026-12-27 15:19:41.189145'
        stderr: 'ls: cannot access ''/etc/nada'': No such file or directory'
        stderr_lines:
        - 'ls: cannot access ''/etc/nada'': No such file or directory'
        stdout: /etc/hostname
        stdout_lines:
        - /etc/hostname
```

| Campo | Vem de | Traz |
| --- | --- | --- |
| `changed`, `failed`, `skipped` | Todos | O que aconteceu |
| `msg` | Quase todos | A mensagem |
| `rc` | `command`, `shell` | Código de saída: 0 é sucesso |
| `stdout`, `stderr` | `command`, `shell` | A resposta e as reclamações |
| `results` | Tarefa com `loop` | Uma lista, com um resultado por volta |

Os campos próprios de cada módulo estão no fim do `ansible-doc`, na parte *RETURN VALUES*.

`msg` ou `var`? Use `msg` para uma frase com variáveis dentro, e `var` para mostrar uma variável inteira. No `var`, o nome vai **sem chaves**.

## Esperar o momento certo

Ligar um serviço não quer dizer que ele já atende. O `wait_for` espera a porta abrir:

```yaml esperar.yml
- name: Esperar ficar pronto
  hosts: web1
  gather_facts: false
  tasks:
    - name: Ligar um servidor que demora três segundos
      ansible.builtin.shell: setsid sh -c 'sleep 3; exec python3 -m http.server 8080' > /dev/null 2>&1 &
      changed_when: true

    - name: Esperar a porta abrir
      ansible.builtin.wait_for:
        port: 8080
        timeout: 30
      register: espera

    - name: Quanto demorou
      ansible.builtin.debug:
        msg: "abriu em {{ espera.elapsed }} segundos"
```

```bash
ansible-playbook esperar.yml
```

```text
    msg: abriu em 3 segundos
```

| Você espera | Use |
| --- | --- |
| Uma porta abrir | `wait_for` com `port` |
| Uma porta fechar | `wait_for` com `port` e `state: stopped` |
| Um arquivo surgir ou conter uma frase | `wait_for` com `path` e `search_regex` |
| A página responder 200 | `uri` com [`until`](/conceitos/loops-no-ansible) |
| O servidor voltar do boot | `ansible.builtin.reboot`, que reinicia e espera |
| O SSH de uma máquina recém-criada | `wait_for_connection` |

> [!sim] Porta aberta não é saúde
>
> A porta abre antes de a aplicação conseguir falar com o banco. Para um deploy, prefira perguntar a uma página de saúde, com `uri` e `until`.

> [!nao] Um erro comum
>
> Deixar `debug` mostrando senhas “só para testar”. Desde o ansible-core 2.22, os valores que o Ansible sabe serem secretos saem como `$REDACTED$`. Os que ele **não** sabe continuam à vista. Veja [segredos fora dos logs](/conceitos/segredos-fora-dos-logs).

> [!atencao] Um debug que só aparece quando você quer
>
> Com `verbosity: 1`, a mensagem só surge se alguém rodar com `-v`. Dá para deixar as pistas na receita sem encher a tela de todo dia.
