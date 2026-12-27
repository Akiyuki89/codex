> [!definicao]
>
> O Ansible falha de poucos jeitos, e cada um deixa uma **marca** na mensagem. Este artigo é um mapa: ache a sua frase, veja a causa provável e o primeiro teste a fazer.

> [!analogia] A triagem do pronto-socorro
>
> A enfermeira não faz exame em todo mundo. Pergunta: “**onde** dói?” Pela resposta, manda para a sala certa: coração, osso, febre. Aqui, a primeira pergunta é: o Ansible chegou ao servidor ou não?

```animacao
triagem-do-hospital-ansible
```

## A primeira pergunta

```ramos
Deu vermelho. O que está escrito?
UNREACHABLE -> não chegou ao servidor
FAILED com “sudo” ou “password” -> chegou, mas não pode
FAILED com “undefined” ou “template” -> a receita tem um erro de texto
FAILED com a mensagem de um módulo -> a tarefa tentou e não conseguiu
[ERROR] antes de qualquer tarefa -> o arquivo nem foi entendido
```

## Não chegou: UNREACHABLE

| A mensagem diz | Causa provável | Primeiro teste |
| --- | --- | --- |
| `Could not resolve hostname` | Nome errado ou DNS | `ping nome` |
| `Connection timed out` | Firewall, IP errado, máquina desligada | `nc -vz nome 22` |
| `Connection refused` | O SSH não está no ar, ou é outra porta | `ansible_port` no inventário |
| `Permission denied (publickey)` | Usuário ou chave errados | `ssh -v usuario@nome` |
| `Host key verification failed` | Servidor novo ou recriado | Confira a [impressão digital](/conceitos/conexao-ssh-no-ansible) |

A regra: **se `ssh usuario@servidor` não funciona, o Ansible também não vai funcionar**. Resolva primeiro no terminal.

## Chegou, mas não pode

`Missing sudo password` quer dizer que o [`become`](/conceitos/become-no-ansible) pediu para virar administrador, e o servidor quis senha. Rode com `--ask-become-pass` (ou `-K`) ou libere o comando no `sudoers`.

Já `Permission denied` no **meio** de um módulo costuma ser o contrário: faltou `become: true` naquela tarefa.

## A receita tem um erro

```yaml tropecos.yml
- name: Tropeços de texto
  hosts: web1
  gather_facts: false
  vars:
    vagas: "3"
  tasks:
    - name: Variável que não existe
      ansible.builtin.debug:
        msg: "{{ mesas }}"
      ignore_errors: true

    - name: Condição que não é sim nem não
      ansible.builtin.debug:
        msg: há vagas
      when: vagas
      ignore_errors: true

    - name: Conta entre texto e número
      ansible.builtin.debug:
        msg: "{{ vagas + 1 }}"
      ignore_errors: true
```

```bash
ansible-playbook tropecos.yml 2>&1
```

```text
[ERROR]: Task failed: Finalization of task args for 'ansible.builtin.debug' failed: Error while
resolving value for 'msg': 'mesas' is undefined
[ERROR]: Task failed: A 'when' expression failed: Conditional result (True) was derived from value
of type 'str' at '/projeto/tropecos.yml:5:12'. Conditionals must have a boolean result.
[ERROR]: Task failed: Finalization of task args for 'ansible.builtin.debug' failed: Error while
resolving value for 'msg': Error rendering template: can only concatenate str (not "int") to str
```

| Mensagem | Conserto |
| --- | --- |
| `'mesas' is undefined` | Confira o nome e [onde ela foi definida](/conceitos/precedencia-de-variaveis-no-ansible). Se pode faltar, use `default` |
| `Conditional result (…) was derived from value of type 'str'` | O `when` pede sim ou não: `when: vagas \| int > 0` |
| `can only concatenate str` | Converta antes da conta: `vagas \| int + 1` |

## O Ansible não conhece o módulo

```bash
ansible web1 -m community.genral.ufw -a "state=enabled"
```

```text
[ERROR]: Task failed: Cannot resolve 'community.genral.ufw' to an action or module.
```

Ou o nome está errado, ou falta a [collection](/conceitos/collections-do-ansible): `ansible-galaxy collection install community.general`. Confira o que você tem com `ansible-galaxy collection list`.

## Python no servidor

Quase todo módulo é um programa Python que roda **lá**. Um servidor sem Python responde com `The module interpreter '/usr/bin/python3' was not found`, ou parecido. O módulo `raw`, que não precisa de Python, quebra o ciclo:

```yaml
- name: Preparar servidores pelados
  hosts: novos
  gather_facts: false
  become: true
  tasks:
    - name: O Python está instalado
      ansible.builtin.raw: test -x /usr/bin/python3 || (apt-get update && apt-get install -y python3)
      register: preparo
      changed_when: preparo.stdout | length > 0
```

Há vários Pythons na máquina, e o Ansible escolheu o errado? Fixe `ansible_python_interpreter: /usr/bin/python3` no inventário. É o que acontece quando um módulo reclama que falta uma biblioteca que você **sabe** que instalou: ela está no outro Python.

## Parou no meio

Dez servidores, e o sétimo falhou. E agora?

1. Leia o `PLAY RECAP`: quem tem `failed` ou `unreachable` diferente de zero?
2. Conserte a causa.
3. Rode **a receita inteira** de novo, só nos que faltam: `--limit web7`.
4. No fim, rode em todos. Deve dar `changed=0` nos que já estavam prontos.

Recomeçar do meio com `--start-at-task` é tentador e arriscado: pula as tarefas que carregam variáveis, e os [handlers](/conceitos/handlers-no-ansible) avisados na rodada anterior não rodam. Se um handler ficou para trás, `--force-handlers` na próxima vez evita o problema.

> [!nao] O conserto que esconde
>
> `ignore_errors: true` não conserta nada: pinta o erro de verde e deixa a próxima tarefa quebrar com uma mensagem que não faz sentido. Se a falha é esperada, diga qual, com [`failed_when`](/conceitos/erros-no-ansible).

> [!atencao] Funcionava ontem
>
> Quando nada mudou na receita, mudou em volta: a versão do Ansible, de uma collection, do Python ou do próprio sistema. Compare o `ansible --version` com o do colega em que funciona. [Versões fixas](/conceitos/instalar-o-ansible) no projeto existem para essa pergunta ter resposta.
