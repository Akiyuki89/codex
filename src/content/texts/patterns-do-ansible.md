> [!definicao]
>
> Um **padrão** (*pattern*) é a expressão que escolhe **em quem** o Ansible vai mexer. Ele aparece no `hosts:` do playbook, no comando `ansible` e na opção `--limit`.

> [!analogia] Montar o time no pátio
>
> “Quero o 5º ano **e** o 6º ano.” “O 5º ano, **menos** quem está de castigo.” “Só quem é do 5º ano **e também** do coral.” Com somar, tirar e cruzar, você chama qualquer combinação sem citar nomes.

```animacao
time-no-patio-ansible
```

## Somar, tirar e cruzar

| Padrão | Escolhe |
| --- | --- |
| `all` ou `*` | Todos |
| `web1` | Um servidor |
| `web` | Um grupo |
| `web:banco` | Os dois grupos |
| `web:!web2` | O grupo `web`, menos o `web2` |
| `web:&recife` | Quem está em `web` **e** em `recife` |
| `web*` | Nomes que começam com web |
| `web[0]` | O primeiro do grupo |
| `~(web\|db)1` | Uma expressão regular, marcada pelo til |

Teste sem encostar em ninguém. O `--list-hosts` só mostra a lista:

```bash
ansible 'web:!web2' --list-hosts
ansible 'web[0]:banco' --list-hosts
ansible '~(web|db)1' --list-hosts
```

```text
  hosts (1):
    web1
  hosts (2):
    web1
    db1
  hosts (2):
    web1
    db1
```

> [!sim] Use aspas simples
>
> O `!` e o `&` têm significado próprio no terminal. Entre aspas simples, eles chegam inteiros ao Ansible.

## Recortar na hora

O playbook diz `hosts: web`. Hoje você quer só o `web1`. Não edite o arquivo, use `--limit`:

```yaml ola.yml
- name: Dizer olá
  hosts: web
  gather_facts: false
  tasks:
    - name: Olá
      ansible.builtin.ping:
```

```bash
ansible-playbook ola.yml --limit web1 --list-hosts
```

```text
playbook: ola.yml

  play #1 (web): Dizer olá	TAGS: []
    pattern: ['web']
    hosts (1):
      web1
```

O `--limit` só **diminui** a lista. Se você pedir `--limit db1` neste playbook, ninguém é atendido, porque o `db1` não está em `web`:

```bash
ansible-playbook ola.yml --limit db1
```

```text
PLAY [Dizer olá] ***************************************************************
skipping: no hosts matched

PLAY RECAP *********************************************************************
```

## Conferir o que o inventário entendeu

O `ansible-inventory` lê tudo, junta as variáveis e mostra o resultado:

| Comando | Mostra |
| --- | --- |
| `ansible-inventory --graph` | A árvore de grupos |
| `ansible-inventory --graph --vars` | A árvore com as variáveis |
| `ansible-inventory --host web1` | As variáveis de um servidor |
| `ansible-inventory --list --yaml` | Tudo, em YAML |

Ele também acha erros de escrita. Aqui, alguém esqueceu a palavra `hosts`:

```yaml torto.yml
web:
  web1:
  web2:
```

```bash
ansible-inventory -i torto.yml --graph
```

```text
@all:
  |--@ungrouped:
  |--@web:
```

O grupo existe e está **vazio**. Não houve erro nem aviso: o playbook rodaria, não acharia ninguém e terminaria em paz. É o tipo de silêncio que o `--graph` revela em um segundo.

## Repetir só para quem falhou

Quando um playbook falha em alguns servidores, o Ansible pode anotar quais foram. Ligue o recurso no `ansible.cfg` com `retry_files_enabled = true` e rode depois:

```bash
ansible-playbook site.yml --limit @site.retry
```

O `@` significa “leia a lista deste arquivo”.

> [!nao] Um erro comum
>
> Confiar em `hosts: all` por preguiça. No dia em que entrar no inventário um servidor de outro time, ele receberá a sua receita. Escreva sempre o grupo.

> [!atencao] A ordem do padrão não importa
>
> `web:!web2` e `!web2:web` dão no mesmo. O Ansible primeiro **soma**, depois **cruza** e por último **tira**.
