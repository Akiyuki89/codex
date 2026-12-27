> [!definicao]
>
> A mesma variável pode ter valores em lugares diferentes. A **precedência** é a regra que diz **qual deles vale**. O Ansible também cria sozinho algumas variáveis, chamadas ***magic variables***, que contam onde você está e quem mais existe.

> [!analogia] Que horas é o jantar?
>
> O folheto do hotel diz 19h. O quadro da recepção diz 20h. O garçom, na sua mesa, diz: “hoje, 21h”. Você acredita em quem? No aviso **mais próximo e mais recente**. O folheto só vale quando ninguém disse mais nada.

```animacao
horario-do-jantar-ansible
```

## A escada, do mais fraco ao mais forte

| Degrau | De onde vem | Para quê |
| --- | --- | --- |
| 1 | `defaults/` da [role](/conceitos/roles-no-ansible) | Sugestão, feita para ser trocada |
| 2 | Inventário: `all`, depois grupos, depois host | O valor de cada ambiente |
| 3 | Facts do servidor | O que foi descoberto |
| 4 | `vars`, `vars_prompt` e `vars_files` do play | O valor daquela receita |
| 5 | `vars/` da role, do bloco e da tarefa, nesta ordem | O que quase nunca muda |
| 6 | `set_fact` e `register`, depois parâmetros da role | O que foi decidido no caminho |
| 7 | `-e` na linha de comando | A palavra final |

A documentação oficial divide isso em 22 degraus. No dia a dia, a tabela acima resolve.

## Vendo a briga

```yaml group_vars/web.yml
horario: "20h, do inventário"
```

```yaml jantar.yml
- name: Que horas é o jantar
  hosts: web1
  gather_facts: false
  vars:
    horario: "21h, do play"
  tasks:
    - name: Pelo play
      ansible.builtin.debug:
        var: horario

    - name: Pela tarefa
      ansible.builtin.debug:
        var: horario
      vars:
        horario: "22h, da tarefa"
```

```bash
ansible web1 -m ansible.builtin.debug -a "var=horario"
ansible-playbook jantar.yml
ansible-playbook jantar.yml -e "horario='23h, da linha de comando'"
```

```text
    horario: 20h, do inventário
    horario: 21h, do play
    horario: 22h, da tarefa
    horario: 23h, da linha de comando
    horario: 23h, da linha de comando
```

São cinco respostas: a do inventário, a do play, a da tarefa e duas vezes a da linha de comando. Com `-e`, nem a tarefa conseguiu discordar.

> [!sim] Um valor, um lugar
>
> A melhor precedência é a que você **não precisa lembrar**. Sugestão da role em `defaults/`, valor do ambiente em `group_vars/`, decisão do momento no `-e`. Se você usa só esses três, nunca abre a tabela.

## As variáveis que já nascem prontas

| Variável | Conta |
| --- | --- |
| `inventory_hostname` | O nome deste servidor no inventário |
| `group_names` | Os grupos deste servidor |
| `groups` | Todos os grupos, com quem está em cada um |
| `hostvars` | As variáveis de **qualquer** servidor |
| `ansible_play_hosts` | Quem ainda está de pé neste play |
| `ansible_check_mode` | Verdadeiro quando é só [ensaio](/conceitos/check-mode-no-ansible) |
| `playbook_dir`, `role_path` | Onde estão os arquivos |

O uso mais comum: o servidor web precisa saber o endereço do banco.

```yaml vizinhos.yml
- name: Conhecer o banco
  hosts: banco
  tasks: []

- name: Contar aos servidores web
  hosts: web
  gather_facts: false
  vars:
    banco: "{{ groups['banco'] | first }}"
  tasks:
    - name: Quem é meu vizinho
      ansible.builtin.debug:
        msg: "Sou {{ inventory_hostname }}, do grupo {{ group_names | first }}. O banco é o {{ banco }}, com {{ hostvars[banco]['ansible_facts']['distribution'] }}."
```

```bash
ansible-playbook vizinhos.yml
```

```text
    msg: Sou web1, do grupo web. O banco é o db1, com Debian.
ok: [web2] =>
    msg: Sou web2, do grupo web. O banco é o db1, com Debian.
```

O primeiro play não tem tarefas de propósito. Ele só visita o banco para preencher a [ficha](/conceitos/facts-do-ansible), que o segundo play lê em `hostvars`.

> [!nao] Um erro comum
>
> Pôr um valor em `vars/main.yml` da role e depois tentar trocá-lo em `group_vars`. Não troca: `vars/` está **acima** do inventário na escada. Se é para poder trocar, o lugar é `defaults/main.yml`.

## Descobrir de onde veio

Quando um valor teimoso aparece, estreite:

1. `ansible-inventory --host web1` mostra o que o **inventário** diz.
2. Um `debug` com `var: horario` mostra o que **chegou** na tarefa.
3. Se os dois diferem, procure o nome no projeto: `grep -rn "horario" .`

> [!atencao] Dicionário é trocado inteiro
>
> Se `group_vars/all.yml` define `loja` com cinco chaves e `host_vars/web1.yml` define `loja` com uma, o `web1` fica **só com uma**. O padrão é substituir, e não misturar. Para misturar, junte você mesmo com o filtro [combine](/conceitos/filtros-de-dados-no-ansible).
