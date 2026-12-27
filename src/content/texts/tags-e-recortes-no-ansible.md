> [!definicao]
>
> Uma **tag** é uma etiqueta que você cola em tarefas, plays ou roles. Na hora de rodar, você escolhe pelas etiquetas: “só as de **config**”, “tudo menos **backup**”.

> [!analogia] O índice com marcadores coloridos
>
> No livro de receitas, os marcadores **vermelhos** são sobremesas, e os **azuis**, carnes. Hoje você quer só sobremesa: abre nos vermelhos e pula o resto. O livro continua inteiro. Você só escolheu onde olhar.

```animacao
marcadores-coloridos-ansible
```

## Etiquetar e escolher

```yaml loja.yml
- name: Cuidar da loja
  hosts: web1
  gather_facts: false
  tasks:
    - name: Conferir o ambiente
      ansible.builtin.debug:
        msg: ambiente ok
      tags: always

    - name: Instalar
      ansible.builtin.debug:
        msg: instalado
      tags: instalar

    - name: Configurar
      ansible.builtin.debug:
        msg: configurado
      tags: [instalar, config]

    - name: Apagar todos os dados
      ansible.builtin.debug:
        msg: tudo apagado!
      tags: [never, apagar]
```

```bash
echo "== sem nada ==";          ansible-playbook loja.yml | grep TASK
echo "== --tags config ==";     ansible-playbook loja.yml --tags config | grep TASK
echo "== --skip-tags config =="; ansible-playbook loja.yml --skip-tags config | grep TASK
echo "== --tags apagar ==";     ansible-playbook loja.yml --tags apagar | grep TASK
```

```text
== sem nada ==
TASK [Conferir o ambiente]
TASK [Instalar]
TASK [Configurar]
== --tags config ==
TASK [Conferir o ambiente]
TASK [Configurar]
== --skip-tags config ==
TASK [Conferir o ambiente]
TASK [Instalar]
== --tags apagar ==
TASK [Conferir o ambiente]
TASK [Apagar todos os dados]
```

| Etiqueta | Comportamento |
| --- | --- |
| Comum | Entra com `--tags`, sai com `--skip-tags` |
| `always` | Roda sempre, a menos que você a pule |
| `never` | Só roda quando você a chama |

O `never` é um bom cadeado para a tarefa perigosa que mora na mesma receita.

Para ver as etiquetas de um projeto que você não conhece:

```bash
ansible-playbook loja.yml --list-tags
```

```text
playbook: loja.yml

  play #1 (web1): Cuidar da loja	TAGS: []
      TASK TAGS: [always, apagar, config, instalar, never]
```

## Etiquetas herdadas

Uma tag no **play**, no **bloco**, numa **role** ou num `import_tasks` passa para todas as tarefas de dentro. Num `include_tasks`, **não passa**: ela vale só para a linha do include. A diferença está em [import ou include](/conceitos/ordem-do-playbook).

## Começar do meio

A receita falhou no passo 40. Depois do conserto, comece dali:

```bash
ansible-playbook loja.yml --start-at-task "Configurar" | grep TASK
```

```text
TASK [Configurar]
```

O nome precisa ser igual ao da tarefa. Repare que nem a tarefa `always` rodou: tudo o que vem antes é pulado, inclusive variáveis criadas com `register`. Se a tarefa depende delas, vai falhar.

## Um passo por vez

```bash
ansible-playbook loja.yml --step
```

```text
Perform task: TASK: Conferir o ambiente (N)o/(y)es/(c)ontinue:
Perform task: TASK: Instalar (N)o/(y)es/(c)ontinue:
Perform task: TASK: Configurar (N)o/(y)es/(c)ontinue:
```

Responda `y` para fazer, `n` para pular e `c` para seguir sem perguntar mais.

## Os três recortes

| Pergunta | Opção |
| --- | --- |
| Em **quais servidores**? | [`--limit`](/conceitos/patterns-do-ansible) |
| **Quais passos**? | `--tags`, `--skip-tags`, `--start-at-task` |
| **De verdade** ou ensaio? | [`--check`](/conceitos/check-mode-no-ansible) |

Eles se somam: `--limit web1 --tags config --check --diff` ensaia só a configuração, só no `web1`.

> [!sim] Poucas etiquetas, com sentido
>
> Três ou quatro por projeto bastam: `instalar`, `config`, `deploy`. Etiqueta em cada tarefa vira uma segunda receita, que ninguém mantém.

> [!nao] Um erro comum
>
> Digitar a tag errada. Com `--tags confg`, nada casa, nenhuma tarefa roda, e o resultado é **verde**. Confira com `--list-tasks` quantas tarefas a sua escolha pegou.

> [!atencao] O pedaço pode esconder um buraco
>
> Se todos rodam sempre com `--tags config`, a parte de instalação envelhece e quebra sem ninguém ver. Rode a receita **inteira** com frequência. Se ela é [idempotente](/conceitos/idempotencia-no-ansible), rodar tudo custa só tempo.
