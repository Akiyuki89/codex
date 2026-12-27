> [!definicao]
>
> Uma **variável** é um **nome para um valor** que pode mudar: a porta, a versão, o nome do prato. Você escreve a receita com o nome, entre chaves duplas, como em `{{ prato }}`, e o Ansible troca pelo valor na hora.

> [!analogia] O convite com lacunas
>
> “Querido(a) ______, venha à festa no dia ______.” O texto é um só. O que muda é o que se escreve nas lacunas. Alguns valores já vêm impressos, outros você preenche à mão, e um você só descobre no dia, quando pergunta “quantos vieram?”.

```animacao
convite-com-lacunas-ansible
```

## Cinco lugares de onde vem um valor

```yaml valores/cantina.yml
prato: moqueca
```

```yaml jantar.yml
- name: Preparar o jantar
  hosts: web1
  gather_facts: false
  vars:
    mesa: 4
  vars_files:
    - valores/cantina.yml
  tasks:
    - name: Anunciar
      ansible.builtin.debug:
        msg: "Mesa {{ mesa }}: {{ prato }}"
```

```bash
ansible-playbook jantar.yml
ansible-playbook jantar.yml -e prato=feijoada -e mesa=9
```

```text
    msg: 'Mesa 4: moqueca'
    msg: 'Mesa 9: feijoada'
```

| Origem | Quando usar |
| --- | --- |
| `vars` no play | Valor fixo daquela receita |
| `vars_files` | Um conjunto de valores num arquivo à parte |
| [`group_vars` e `host_vars`](/conceitos/variaveis-no-inventario) | Valor que depende do servidor. É o lugar mais comum |
| `-e`, os *extra vars* | Decisão do momento: a versão do deploy |
| `vars_prompt` | Perguntar a quem está rodando |

O `-e` **vence todos**. Para números e listas, passe JSON, porque no formato `nome=valor` tudo chega como texto: `-e '{"mesa": 9}'`. Para um arquivo inteiro, use `-e @arquivo.yml`.

## Perguntar na hora

```yaml confirma.yml
- name: Pedir confirmação
  hosts: web1
  gather_facts: false
  vars_prompt:
    - name: versao
      prompt: Que versão vamos publicar?
      private: false
    - name: senha
      prompt: Senha do banco
      private: true
  tasks:
    - name: Mostrar
      ansible.builtin.debug:
        msg: "Publicando {{ versao }}"
```

Com `private: true`, a digitação não aparece na tela, e o valor é [escondido](/conceitos/segredos-fora-dos-logs) de toda saída. No CI ninguém responde. Quando o valor já vem com `-e`, a pergunta é pulada:

```bash
ansible-playbook confirma.yml -e versao=2.4.0 -e senha=segredo123
```

```text
    msg: Publicando 2.4.0
```

## Guardar a resposta de uma tarefa

Toda tarefa devolve um resultado. O **`register`** o guarda numa variável:

```yaml espaco.yml
- name: Olhar antes de agir
  hosts: web1
  gather_facts: false
  tasks:
    - name: Perguntar o espaço livre
      ansible.builtin.command: df --output=pcent /
      register: disco
      changed_when: false

    - name: Fazer a conta
      ansible.builtin.set_fact:
        ocupado: "{{ disco.stdout_lines[1] | replace('%', '') | int }}"

    - name: Contar o que achou
      ansible.builtin.debug:
        msg:
          - "resposta crua: {{ disco.stdout_lines }}"
          - "tem folga? {{ ocupado < 90 }}"
```

```bash
ansible-playbook espaco.yml
```

```text
    msg:
    - 'resposta crua: [''Use%'', '' 20%'']'
    - tem folga? True
```

- **`register`** guarda o resultado **inteiro**: `rc` (o código de saída), `stdout` (a resposta), `stdout_lines` (a resposta em lista), `changed`, `failed`.
- **`set_fact`** cria uma variável a partir de uma conta. Ela vale para aquele servidor até o fim da execução, inclusive nos plays seguintes.

Quer ver tudo o que há dentro? Um `debug` com `var: disco` mostra.

## Nomes que funcionam

| Certo | Errado | Por quê |
| --- | --- | --- |
| `porta_web` | `porta-web` | O hífen é lido como “menos” |
| `versao2` | `2versao` | Não pode começar com número |
| `nginx_porta` | `porta` | Sem prefixo, duas roles brigam pelo mesmo nome |

> [!nao] Um erro comum
>
> Usar `register` numa tarefa **pulada** por um `when`. A variável existe, só que contém `skipped: true` e não tem `stdout`. Antes de usar, teste com `disco is not skipped`.

> [!atencao] Preguiça que ajuda e atrapalha
>
> O Ansible só calcula a variável **quando ela é usada**. Se `a` depende de `b`, a ordem em que você as escreveu não importa. Em compensação, uma variável com uma conta errada só reclama lá na frente, na tarefa que a usou. O `set_fact` calcula na hora.
