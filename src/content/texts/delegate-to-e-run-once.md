> [!definicao]
>
> **`delegate_to`** faz uma tarefa rodar em **outra máquina**, enquanto a receita continua falando do servidor da vez. **`run_once`** faz a tarefa rodar **uma única vez**, por mais servidores que haja.

> [!analogia] Pedir ao vizinho
>
> Você está de mudança e precisa que o **porteiro** troque o seu nome no interfone. O assunto é **você**, mas quem mexe no painel é **ele**. E o caminhão da mudança vem **uma vez só**, mesmo que a família tenha cinco pessoas.

```animacao
porteiro-e-interfone-ansible
```

## O assunto é um, quem faz é outro

Antes de atualizar um servidor web, avise o balanceador. Aqui, o `db1` faz o papel dele, com uma lista num arquivo:

```yaml interfone.yml
- name: Mudar o nome no interfone
  hosts: web
  become: true
  gather_facts: false
  tasks:
    - name: O meu nome está na lista do porteiro
      ansible.builtin.lineinfile:
        path: /etc/interfone.txt
        line: "{{ inventory_hostname }} em manutenção"
        create: true
        mode: "0644"
      delegate_to: db1
      throttle: 1
```

```bash
ansible-playbook interfone.yml
ansible db1 -a "cat /etc/interfone.txt"
```

```text
TASK [O meu nome está na lista do porteiro] ***
changed: [web1 -> db1]
changed: [web2 -> db1]
db1 | CHANGED | rc=0 >>
web1 em manutenção
web2 em manutenção
```

A saída `web1 -> db1` se lê: “sobre o web1, feito no db1”. O `inventory_hostname` continuou sendo o do servidor **da vez**.

O `throttle: 1` evita que os dois mexam no mesmo arquivo ao mesmo tempo. Sem ele, um poderia apagar a linha do outro.

## Trazer para a sua máquina

`delegate_to: localhost` roda na máquina de controle:

```yaml
- name: A página responde para quem está de fora?
  ansible.builtin.uri:
    url: "http://{{ inventory_hostname }}"
  delegate_to: localhost
  become: false
```

Testar **de fora** é diferente de testar no próprio servidor: prova também a rede e o firewall. O `become: false` evita pedir `sudo` na sua máquina.

## Uma vez só

```yaml uma-vez.yml
- name: Uma vez para todos
  hosts: web
  gather_facts: false
  tasks:
    - name: Sortear o código desta publicação
      ansible.builtin.command: date +%Y%m%d
      register: codigo
      run_once: true
      changed_when: false

    - name: Todos recebem o mesmo
      ansible.builtin.debug:
        msg: "publicação {{ codigo.stdout }}"
```

```bash
ansible-playbook uma-vez.yml
```

```text
TASK [Sortear o código desta publicação] ***
ok: [web1]
TASK [Todos recebem o mesmo] ***
ok: [web1] =>
    msg: publicação 20261227
ok: [web2] =>
    msg: publicação 20261227
```

O comando rodou só no primeiro servidor, e o resultado foi **copiado** para os outros.

Casos de sempre: atualizar o esquema do banco, avisar no chat, criar um registro numa API. Os dois juntos, `run_once` com `delegate_to`, escolhem **quem** faz a tarefa única.

> [!nao] Uma vez por lote
>
> Com [`serial`](/conceitos/rolling-update-com-ansible), a receita roda em lotes, e o `run_once` roda uma vez **por lote**. Para uma única vez na execução inteira, ponha a tarefa num play separado ou use `when: inventory_hostname == ansible_play_hosts_all[0]`.

## De quem é a ficha

Ao colher [facts](/conceitos/facts-do-ansible) numa tarefa delegada, eles ficam com o servidor **da vez**, o que raramente é o que se quer. O `delegate_facts: true` entrega a ficha ao dono certo:

```yaml ficha-do-vizinho.yml
- name: Conhecer o banco sem um play só para ele
  hosts: web
  gather_facts: false
  tasks:
    - name: Colher a ficha do banco
      ansible.builtin.setup:
        gather_subset: [min]
      delegate_to: db1
      delegate_facts: true
      run_once: true

    - name: Usar
      ansible.builtin.debug:
        msg: "o banco se chama {{ hostvars['db1']['ansible_facts']['hostname'] }}"
      run_once: true
```

```bash
ansible-playbook ficha-do-vizinho.yml
```

```text
    msg: o banco se chama db1
```

> [!atencao] O caminho até o vizinho usa os dados do vizinho
>
> Na delegação, o usuário, a porta e a chave vêm das variáveis da **máquina delegada**. Se ela não está no inventário, o Ansible tenta com os padrões e costuma falhar no login. Ponha toda máquina que recebe tarefa no inventário, mesmo que nenhum play a cite.
