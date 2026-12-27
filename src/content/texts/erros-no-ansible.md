> [!definicao]
>
> Quando uma tarefa falha, o servidor sai da execução. Você pode mudar isso de duas formas: **redefinir o que é falha**, com `failed_when`, ou **preparar um plano B**, com `block`, `rescue` e `always`.

> [!analogia] O salto de paraquedas
>
> Você salta e puxa a corda (`block`). Se não abrir, puxa o **reserva** (`rescue`). Abrindo ou não, no fim **dobra a lona** e guarda (`always`). Fingir que está tudo bem e seguir caindo é o `ignore_errors`.

```animacao
paraquedas-reserva-ansible
```

## O plano B completo

```yaml publicar.yml
- name: Publicar com plano B
  hosts: web1
  become: true
  gather_facts: false
  vars:
    versao: "2.0"
  tasks:
    - name: Publicar, e voltar se der errado
      block:
        - name: Gravar a versão nova
          ansible.builtin.copy:
            content: "{{ versao }}\n"
            dest: /srv/versao.txt
            mode: "0644"

        - name: Testar
          ansible.builtin.command: grep -q '^1' /srv/versao.txt
          changed_when: false
      rescue:
        - name: Contar o que houve
          ansible.builtin.debug:
            msg: "Falhou em: {{ ansible_failed_task.name }}"

        - name: Voltar para a versão anterior
          ansible.builtin.copy:
            content: "1.0\n"
            dest: /srv/versao.txt
            mode: "0644"
      always:
        - name: Registrar a tentativa
          ansible.builtin.lineinfile:
            path: /srv/historico.txt
            line: "tentativa da {{ versao }}"
            create: true
            mode: "0644"
```

```bash
ansible-playbook publicar.yml
```

```text
TASK [Gravar a versão nova] ***
changed: [web1]
TASK [Testar] ***
fatal: [web1]: FAILED! =>
TASK [Contar o que houve] ***
ok: [web1] =>
TASK [Voltar para a versão anterior] ***
changed: [web1]
TASK [Registrar a tentativa] ***
changed: [web1]
web1                       : ok=4    changed=3    unreachable=0    failed=0    skipped=0    rescued=1    ignored=0
```

O teste falhou, o plano B rodou, e o resumo final diz `rescued=1` e `failed=0`. Para o Ansible, o problema **foi resolvido**.

Dentro do `rescue` há duas variáveis úteis: `ansible_failed_task`, a tarefa que falhou, e `ansible_failed_result`, o resultado dela.

> [!sim] Desfez? Então avise que falhou
>
> Depois de voltar atrás, termine o `rescue` com `ansible.builtin.fail`. Sem isso, o deploy que **não** aconteceu aparece como sucesso no CI.

## O que é uma falha

Para `command` e `shell`, falha é terminar com código diferente de zero. Nem sempre é o que você quer:

```yaml criterio.yml
- name: Definir o que é falha e o que é mudança
  hosts: web1
  gather_facts: false
  tasks:
    - name: O grep devolve 1 quando não acha, e isso não é erro
      ansible.builtin.command: grep usuario_fantasma /etc/passwd
      register: busca
      changed_when: false
      failed_when: busca.rc > 1

    - name: Este programa termina com 0 e reclama no texto
      ansible.builtin.command: echo "ERRO ao conectar"
      register: saida
      changed_when: false
      failed_when: "'ERRO' in saida.stdout"
```

```bash
ansible-playbook criterio.yml
```

```text
TASK [O grep devolve 1 quando não acha, e isso não é erro] ***
ok: [web1]
TASK [Este programa termina com 0 e reclama no texto] ***
[ERROR]: Task failed: Action failed: A 'failed_when' expression evaluated to 'True'.
 9       failed_when: busca.rc > 1
fatal: [web1]: FAILED! =>
    failed_when_result: true
    msg: 'Task failed: Action failed: A ''failed_when'' expression evaluated to ''True''.'
    stdout: ERRO ao conectar
```

| Palavra | Responde |
| --- | --- |
| `failed_when` | Isto foi uma falha? |
| `changed_when` | Isto mudou alguma coisa? |

Uma lista em `failed_when` quer dizer que **todas** as condições precisam valer. Para “uma ou outra”, escreva numa linha só, com `or`.

## Seguir em frente

- **`ignore_errors: true`** — a tarefa falha, aparece `ignored=1`, e a vida segue.
- **`ignore_unreachable: true`** — o mesmo, para um servidor que não respondeu.

```yaml
- name: Parar o serviço antigo, se ainda existir
  ansible.builtin.systemd_service:
    name: loja-antiga
    state: stopped
  register: parada
  failed_when:
    - parada is failed
    - "'Could not find the requested service' not in parada.msg"
```

Este exemplo é melhor que um `ignore_errors`: ele perdoa **um** motivo, o esperado, e grita com todos os outros.

> [!nao] O ignore_errors esconde o incêndio
>
> Com ele, uma falha de disco cheio e um “não existe” ficam com a mesma cara. Meses depois, ninguém lê os `ignored` no resumo. Diga no `failed_when` o que você aceita.

> [!atencao] Inalcançável é outra história
>
> Se o servidor cai no meio do `block`, o estado é `unreachable`, e **não** `failed`. O `rescue` não roda, e o `always` também não. Para cuidar desse caso, use uma tarefa delegada a outra máquina, em outro play. Depois de um servidor voltar, `meta: clear_host_errors` o traz de volta à execução.
