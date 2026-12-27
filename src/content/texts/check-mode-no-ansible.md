> [!definicao]
>
> O **modo de ensaio** (*check mode*) roda a receita inteira **sem alterar nada**. Cada módulo responde “eu mudaria isto”. Com **`--diff`**, ele mostra também **o quê**: as linhas que sairiam e as que entrariam.

> [!analogia] O ensaio da peça
>
> Os atores passam o texto sem figurino, sem fumaça e sem plateia. Dá para ver quem entra na hora errada. Só não dá para saber se a **máquina de fumaça** funciona, porque ninguém a ligou.

```animacao
ensaio-da-peca-ansible
```

## O ensaio

```yaml horario.yml
- name: Mudar o horário da cantina
  hosts: web
  become: true
  gather_facts: false
  tasks:
    - name: O horário está certo
      ansible.builtin.copy:
        content: |
          abre = 11h
          fecha = {{ fecha }}
        dest: /etc/cantina.conf
        mode: "0644"
```

```bash
ansible-playbook horario.yml -e fecha=22h > /dev/null
ansible-playbook horario.yml -e fecha=23h --check --diff --limit web1
```

```text
TASK [O horário está certo] ***
--- before: /etc/cantina.conf
+++ after: /etc/cantina.conf
 abre = 11h
-fecha = 22h
+fecha = 23h
changed: [web1]
```

Diz `changed`, mas é um “**mudaria**”. Confira que o arquivo continua como estava:

```bash
ansible web1 -a "cat /etc/cantina.conf"
```

```text
web1 | CHANGED | rc=0 >>
abre = 11h
fecha = 22h
```

O `--diff` também funciona **sem** o `--check`: aí ele faz a mudança e mostra o que fez. Em produção, é um bom hábito deixar sempre ligado.

## Onde o ensaio tropeça

O `command` e o `shell` podem fazer qualquer coisa, então no ensaio são **pulados**. A tarefa seguinte, que esperava a resposta, fica sem ela:

```yaml tropeco.yml
- name: Ensaio que tropeça
  hosts: web1
  gather_facts: false
  tasks:
    - name: Perguntar a versão
      ansible.builtin.command: python3 --version
      register: python_versao
      changed_when: false

    - name: Usar a resposta
      ansible.builtin.debug:
        msg: "tem {{ python_versao.stdout.split() | last }}"
```

```bash
ansible-playbook tropeco.yml --check
```

```text
[ERROR]: Task failed: Finalization of task args for 'ansible.builtin.debug' failed: Error while
resolving value for 'msg': No last item, sequence was empty.
```

A primeira tarefa é só uma **pergunta**, e perguntar no ensaio não faz mal. Diga isso com `check_mode: false`:

```yaml sem-tropeco.yml
- name: Ensaio que funciona
  hosts: web1
  gather_facts: false
  tasks:
    - name: Perguntar a versão
      ansible.builtin.command: python3 --version
      register: python_versao
      changed_when: false
      check_mode: false

    - name: Usar a resposta
      ansible.builtin.debug:
        msg: "tem {{ python_versao.stdout.split() | last }}"
```

```bash
ansible-playbook sem-tropeco.yml --check
```

```text
    msg: tem 3.13.5
```

| `check_mode` na tarefa | Efeito |
| --- | --- |
| `false` | Roda **de verdade**, mesmo com `--check`. Só para perguntas |
| `true` | Só ensaia, mesmo sem `--check` |

Dentro da receita, `ansible_check_mode` diz se é ensaio. Serve para pular um teste que não faria sentido: `when: not ansible_check_mode`.

## O outro tropeço

A receita instala o nginx na tarefa 1 e liga o serviço na tarefa 2. Num servidor **vazio**, o ensaio da tarefa 2 falha: o serviço não existe, porque a tarefa 1 não o instalou de verdade. Por isso o ensaio brilha em servidores que **já existem** e recebem uma mudança. Para o servidor do zero, o teste certo é o [Molecule](/conceitos/molecule), que cria um descartável.

## Um detetive de desvios

Agende um `--check --diff` todas as noites. Se der `changed`, alguém mexeu à mão, e o diff diz onde. É um detector de *drift* de graça.

> [!sim] Antes de produção, sempre
>
> `--check --diff --limit um_servidor`. Leia o diff com calma. Depois, de verdade nesse mesmo servidor. Só então no resto.

> [!nao] Segredos no diff
>
> O `--diff` mostra o **conteúdo** dos arquivos, inclusive a senha dentro do `.env`. Ponha `diff: false` na tarefa que grava segredos, ou `no_log: true`. Veja [segredos fora dos logs](/conceitos/segredos-fora-dos-logs).

> [!atencao] Nem todo módulo sabe ensaiar
>
> Cada módulo declara no `ansible-doc`, em *ATTRIBUTES*, se tem suporte a `check_mode` e a `diff_mode`. Os que não têm são **pulados** em silêncio. Se o ensaio parece bom demais, veja quantas tarefas ele pulou.
