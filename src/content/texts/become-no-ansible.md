> [!definicao]
>
> **`become`** (tornar-se) é a troca de usuário **depois** de entrar no servidor. Você entra como `chef`, um usuário comum, e vira `root`, o administrador, só para as tarefas que exigem. Por baixo, o Ansible usa o `sudo`.

> [!analogia] O crachá e a chave do cofre
>
> O gerente entra na loja com o crachá comum, como todo mundo. Quando precisa abrir o cofre, pega a chave, abre, fecha e **devolve a chave**. Andar o dia inteiro com ela no pescoço seria pedir problema.

```animacao
chave-do-cofre-ansible
```

## Quem entra e quem age

| Palavra | Responde a | Exemplo |
| --- | --- | --- |
| `remote_user` | Com que usuário entro? | `chef` |
| `become` | Preciso trocar? | `true` |
| `become_user` | Para qual? | `root`, que é o padrão |
| `become_method` | Por que meio? | `sudo`, que é o padrão |

```yaml quem-sou.yml
- name: Quem sou eu
  hosts: web1
  gather_facts: false
  tasks:
    - name: Sem become
      ansible.builtin.command: whoami
      changed_when: false

    - name: Com become
      become: true
      ansible.builtin.command: whoami
      changed_when: false
```

```bash
ansible-playbook quem-sou.yml -v
```

```text
TASK [Sem become] ***
    stdout: chef
TASK [Com become] ***
    stdout: root
```

O `-v` faz o Ansible mostrar a resposta de cada comando. Aqui ela está encurtada.

## Onde escrever

O `become` pode ficar em três alturas:

- **No play**: vale para todas as tarefas.
- **No bloco**: vale para um grupo de tarefas.
- **Na tarefa**: vale só para ela.

> [!sim] Prefira a tarefa ou o bloco
>
> Quanto menos passos com poder total, menor o estrago de um erro. Se quase tudo no play precisa de root, ponha no play e desligue as exceções com `become: false`.

## Quando o sudo pede senha

No laboratório o `sudo` não pede senha. Na vida real, muitas vezes pede:

```bash
ansible web2 -b -a "whoami"
```

```text
web2 | FAILED | rc=-1 >>
Task failed: Missing sudo password
```

A opção **`-K`**, forma curta de `--ask-become-pass`, pergunta a senha antes de começar:

```bash
ansible web2 -b -K -a "whoami"
```

```text
web2 | CHANGED | rc=0 >>
root
```

O `-b` é a forma curta de `--become`. No CI, onde ninguém digita nada, a senha vem de um [cofre](/conceitos/ansible-vault), na variável `ansible_become_password`.

## Virar alguém que não é root

Trocar de um usuário comum para **outro usuário comum** tem uma pegadinha. O Ansible grava o módulo com o usuário `chef`, e o segundo usuário precisa conseguir lê-lo:

```bash
ansible web1 -b --become-user games -a "whoami"
```

```text
Task failed: Failed to set permissions on the temporary files Ansible needs to create when becoming an unprivileged user …
```

Em português: “não consegui dar permissão nos arquivos temporários”. Há duas saídas:

- instalar o pacote `acl` no servidor, para o Ansible liberar a leitura só àquele usuário;
- ligar o [pipelining](/conceitos/ansible-mais-rapido), que manda o módulo pela conexão e não grava arquivo.

```bash
ANSIBLE_PIPELINING=true ansible web1 -b --become-user games -a "whoami"
```

```text
web1 | CHANGED | rc=0 >>
games
```

> [!nao] Um erro comum
>
> Escrever `sudo` dentro do comando, como em `ansible.builtin.command: sudo systemctl restart nginx`. O Ansible fica sem saber da troca, a senha não tem por onde chegar, e a tarefa pode travar esperando. Use `become`.

> [!atencao] Entrar direto como root?
>
> Funciona e apaga o rastro: o registro do servidor mostra “root fez”, e nunca **quem** fez. Entrando com um usuário de cada pessoa ou de cada robô, o `sudo` anota o nome. Veja [menor privilégio](/conceitos/menor-privilegio-no-ansible).
