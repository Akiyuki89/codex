> [!definicao]
>
> Uma **atualização gradual** (*rolling update*) troca a versão em **poucos servidores por vez**, enquanto os outros continuam atendendo. No Ansible, quem divide em lotes é a palavra **`serial`**.

> [!analogia] Limpar as janelas do ônibus
>
> O ônibus leva gente e não pode parar. O limpador pede que **uma fileira** se levante, limpa, confere se ficou boa e devolve os lugares. Só então vai para a próxima. Se o produto manchar o vidro da primeira fileira, ele **para ali**, com uma janela ruim, e não quarenta.

```animacao
janelas-do-onibus-ansible
```

## Em lotes

```yaml atualizar.yml
- name: Atualizar um por vez
  hosts: web
  become: true
  gather_facts: false
  serial: 1
  vars:
    versao: "2.0"
  tasks:
    - name: Sair da fila do balanceador
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} saiu da fila"

    - name: Publicar a versão nova
      ansible.builtin.copy:
        content: "{{ versao }}\n"
        dest: /srv/versao.txt
        mode: "0644"

    - name: Testar antes de voltar
      ansible.builtin.command: grep -qx '[0-9.]*' /srv/versao.txt
      changed_when: false

    - name: Voltar para a fila
      ansible.builtin.debug:
        msg: "{{ inventory_hostname }} voltou"
```

```bash
ansible-playbook atualizar.yml
```

```text
PLAY [Atualizar um por vez]
TASK [Sair da fila do balanceador]
ok: [web1] =>
    msg: web1 saiu da fila
TASK [Publicar a versão nova]
changed: [web1]
TASK [Testar antes de voltar]
ok: [web1]
TASK [Voltar para a fila]
ok: [web1] =>
    msg: web1 voltou
PLAY [Atualizar um por vez]
TASK [Sair da fila do balanceador]
ok: [web2] =>
    msg: web2 saiu da fila
TASK [Publicar a versão nova]
changed: [web2]
TASK [Testar antes de voltar]
ok: [web2]
TASK [Voltar para a fila]
ok: [web2] =>
    msg: web2 voltou
```

O play inteiro aconteceu no `web1` e **depois** no `web2`. Em nenhum momento os dois estiveram fora ao mesmo tempo.

## E se a versão nova for ruim?

```bash
ansible-playbook atualizar.yml -e versao=quebrada
```

```text
PLAY [Atualizar um por vez]
TASK [Sair da fila do balanceador]
ok: [web1] =>
TASK [Publicar a versão nova]
changed: [web1]
TASK [Testar antes de voltar]
fatal: [web1]: FAILED! =>
web1                       : ok=2    changed=1    unreachable=0    failed=1    skipped=0    rescued=0    ignored=0
```

O `web2` **nem aparece**. O lote do `web1` falhou inteiro, e a receita parou ali. O site segue no ar com o `web2`, na versão boa.

## O tamanho do lote

| `serial` | Efeito |
| --- | --- |
| `1` | Um por vez. O mais seguro e o mais lento |
| `3` | De três em três |
| `"25%"` | Um quarto por vez |
| `[1, 5, "50%"]` | Primeiro 1, depois 5, depois metade em cada lote |

A última linha é a melhor ideia da tabela: um servidor vai na frente, como **cobaia**. Se ele fica bem, os lotes crescem.

## Quando parar

- **Sem nada escrito** — a receita só para quando **todos** do lote falham. Num lote de dez, nove podem quebrar, e ela segue para o próximo lote.
- **`max_fail_percentage: 20`** — para se **mais de** 20% do lote falhar.
- **`any_errors_fatal: true`** — qualquer falha para **tudo**, em todos.

```yaml
- name: Atualizar com cuidado
  hosts: web
  serial: [1, "25%"]
  max_fail_percentage: 0
```

> [!nao] O “mais de” engana
>
> Num lote de 4, com `max_fail_percentage: 25`, uma falha é exatamente 25%, e a receita **continua**. A conta precisa **passar** do número. Para “nenhuma falha”, use `0`.

## O balanceador de verdade

Sair da fila e voltar são tarefas [delegadas](/conceitos/delegate-to-e-run-once) ao balanceador:

```yaml balanceador.yml
- name: Atualizar com o HAProxy na frente
  hosts: web
  become: true
  serial: 1
  pre_tasks:
    - name: Sair da fila e esperar quem está sendo atendido
      community.general.haproxy:
        state: drain
        backend: loja
        host: "{{ inventory_hostname }}"
        socket: /run/haproxy/admin.sock
        wait: true
      delegate_to: db1

  tasks:
    - name: Atualizar
      ansible.builtin.debug:
        msg: aqui entra a publicação

  post_tasks:
    - name: Voltar para a fila
      community.general.haproxy:
        state: enabled
        backend: loja
        host: "{{ inventory_hostname }}"
        socket: /run/haproxy/admin.sock
        wait: true
      delegate_to: db1
```

O `drain` (escoar) para de mandar gente nova e espera a que já está dentro terminar. Desligar de uma vez derrubaria compras pela metade.

> [!sim] Conte os servidores antes
>
> Com 2 servidores, tirar 1 deixa o outro com o **dobro** do trabalho. Atualize no horário calmo ou suba um reserva antes.

> [!atencao] Duas versões ao mesmo tempo
>
> Durante a troca, a versão velha e a nova atendem **juntas** e usam o **mesmo banco**. A mudança no banco precisa servir às duas: primeiro acrescente a coluna, publique, e só depois remova a antiga. Os tipos de publicação estão em [estratégias de deploy](/conceitos/estrategias-de-deploy).
