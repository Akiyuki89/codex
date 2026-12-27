> [!definicao]
>
> Uma role boa tem um **contrato**: quais valores aceita, quais são obrigatórios e o que ela traz junto. Os valores moram em `defaults` e `vars`, o contrato mora em `meta/argument_specs.yml`, e as companheiras, em `meta/main.yml`.

> [!analogia] O formulário do pedido de pizza
>
> O cardápio sugere: tamanho **médio** (o padrão). Você pode trocar. O **endereço** é obrigatório: sem ele, o pedido nem entra. O tamanho “gigantesco” não existe, e o atendente avisa **antes** de acender o forno. E toda pizza já vem com guardanapo.

```animacao
pedido-de-pizza-ansible
```

## defaults ou vars

| | `defaults/main.yml` | `vars/main.yml` |
| --- | --- | --- |
| Força | A mais fraca de todas | Acima do inventário |
| Diz a quem usa | “Troque se quiser” | “Não mexa” |
| Exemplo | Porta, memória, versão | Nome do pacote no Debian, caminho fixo |

Na dúvida, `defaults`. Pôr em `vars` um valor que o usuário quer trocar é a reclamação número um sobre roles alheias.

## O contrato

```yaml roles/pizza/meta/argument_specs.yml
argument_specs:
  main:
    short_description: Prepara e entrega uma pizza
    options:
      pizza_endereco:
        type: str
        required: true
        description: Para onde levar
      pizza_tamanho:
        type: str
        default: media
        choices: [pequena, media, grande]
        description: O tamanho
      pizza_bordas:
        type: int
        default: 1
        description: Quantas bordas recheadas
```

```yaml roles/pizza/defaults/main.yml
pizza_tamanho: media
pizza_bordas: 1
```

```yaml roles/pizza/tasks/main.yml
- name: Entregar
  ansible.builtin.debug:
    msg: "Pizza {{ pizza_tamanho }} para {{ pizza_endereco }}"
```

```yaml pedido.yml
- name: Pedido errado
  hosts: web1
  gather_facts: false
  roles:
    - role: pizza
      vars:
        pizza_tamanho: gigantesca
```

```bash
ansible-playbook pedido.yml
```

```text
TASK [pizza : Validating arguments against arg spec 'main' - Prepara e entrega uma pizza] ***
[ERROR]: Task failed: Action failed: Validation of arguments failed:
missing required arguments: pizza_endereco
value of pizza_tamanho must be one of: pequena, media, grande, got: gigantesca
Origin: <unknown>
    argument_errors:
    - 'missing required arguments: pizza_endereco'
    - 'value of pizza_tamanho must be one of: pequena, media, grande, got: gigantesca'
```

O Ansible conferiu os valores **antes** da primeira tarefa e achou os dois problemas de uma vez. Sem o contrato, a falha viria no meio, com o servidor já mexido.

O mesmo arquivo vira manual:

```bash
ansible-doc -t role -r roles pizza 2> /dev/null
```

```text
> ROLE: *pizza* (/projeto/roles/pizza)

ENTRY POINT: *main* - Prepara e entrega uma pizza

Options (= indicates it is required):

- pizza_bordas  Quantas bordas recheadas
          default: 1
          type: int

= pizza_endereco  Para onde levar
          type: str

- pizza_tamanho  O tamanho
          choices: [pequena, media, grande]
          default: media
          type: str
```

## Trazer companheiras

```yaml roles/guardanapo/tasks/main.yml
- name: Pôr o guardanapo
  ansible.builtin.debug:
    msg: guardanapo na caixa
```

```yaml roles/pizza/meta/main.yml
dependencies:
  - role: guardanapo
```

```yaml pedido.yml
- name: Pedido certo
  hosts: web1
  gather_facts: false
  roles:
    - role: pizza
      vars:
        pizza_endereco: Rua do Sol, 12
```

```bash
ansible-playbook pedido.yml
```

```text
TASK [guardanapo : Pôr o guardanapo] ***
ok: [web1] =>
    msg: guardanapo na caixa
TASK [pizza : Validating arguments against arg spec 'main' - Prepara e entrega uma pizza] ***
ok: [web1]
TASK [pizza : Entregar] ***
ok: [web1] =>
    msg: Pizza media para Rua do Sol, 12
```

A dependência roda **primeiro**, sem o playbook citá-la.

> [!nao] Use com parcimônia
>
> Dependência escondida surpreende: quem lê o playbook não vê que o `guardanapo` vai junto. Prefira listar as roles no próprio playbook, na ordem. Guarde o `dependencies` para o que é mesmo inseparável.

## Várias portas de entrada

Uma role pode ter mais de um arquivo de tarefas, como `instalar.yml` e `remover.yml`. Escolha com `tasks_from`:

```yaml
- name: Só remover
  ansible.builtin.include_role:
    name: pizza
    tasks_from: remover
```

Cada porta tem o seu bloco no contrato: em vez de `main`, o nome do arquivo.

## Testar a role

O contrato confere a **entrada**. Para conferir o **resultado**, há o [Molecule](/conceitos/molecule), que aplica a role num servidor descartável, duas vezes, e olha se deu certo.

> [!atencao] Escreva o contrato antes das tarefas
>
> Listar o que se pode trocar, com tipo e descrição, mostra cedo quando a role quer fazer coisa demais. Trinta opções obrigatórias são duas roles disfarçadas de uma.
