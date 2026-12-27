> [!definicao]
>
> Os módulos do Ansible devolvem **listas** e **dicionários** (conjuntos de chave e valor). Os **filtros de dados** servem para tirar dali só o que interessa: os nomes, os que estão ligados, o maior.

> [!analogia] A peneira da feira
>
> Na banca, primeiro você passa os feijões pela **peneira**, e só ficam os bons (`selectattr`). Depois tira a **casca** de cada um (`map`). No fim, junta com os da outra bacia (`combine`). A ordem importa: descascar antes de peneirar dá o dobro do trabalho.

```animacao
peneira-de-feijao-ansible
```

## Escolher e extrair

```yaml equipe.yml
- name: Peneirar a equipe
  hosts: localhost
  gather_facts: false
  vars:
    equipe:
      - { nome: Ana, funcao: chef, ativo: true }
      - { nome: Bia, funcao: garçom, ativo: true }
      - { nome: Caio, funcao: garçom, ativo: false }
  tasks:
    - name: Perguntas à lista
      ansible.builtin.debug:
        msg:
          - "todos: {{ equipe | map(attribute='nome') | join(', ') }}"
          - "ativos: {{ equipe | selectattr('ativo') | map(attribute='nome') | join(', ') }}"
          - "garçons: {{ equipe | selectattr('funcao', 'equalto', 'garçom') | map(attribute='nome') | join(', ') }}"
          - "parados: {{ equipe | rejectattr('ativo') | list | length }}"
          - "funções: {{ equipe | map(attribute='funcao') | unique | sort | join(', ') }}"
```

```bash
ansible-playbook equipe.yml
```

```text
    msg:
    - 'todos: Ana, Bia, Caio'
    - 'ativos: Ana, Bia'
    - 'garçons: Bia, Caio'
    - 'parados: 1'
    - 'funções: chef, garçom'
```

Leia da esquerda para a direita: “a equipe, só os ativos, o nome de cada um, separados por vírgula”.

| Filtro | Faz |
| --- | --- |
| `selectattr('campo')` | Fica com os itens em que o campo é verdadeiro |
| `selectattr('campo', 'equalto', x)` | Fica com os itens em que o campo é igual a x |
| `rejectattr` | O contrário |
| `map(attribute='campo')` | Tira um campo de cada item |
| `map('upper')` | Aplica um filtro a cada item |
| `unique`, `sort`, `first`, `last` | Sem repetir, em ordem, o primeiro, o último |
| `difference`, `intersect`, `union` | Contas entre duas listas |

## Dicionários

```yaml dicionarios.yml
- name: Mexer em dicionários
  hosts: localhost
  gather_facts: false
  vars:
    padrao: { memoria: 512, porta: 80, log: { nivel: info, dias: 7 } }
    producao: { memoria: 2048, log: { nivel: warn } }
  tasks:
    - name: Juntar por cima
      ansible.builtin.debug:
        msg: "{{ padrao | combine(producao) }}"

    - name: Juntar até o fundo
      ansible.builtin.debug:
        msg: "{{ padrao | combine(producao, recursive=True) }}"

    - name: Virar lista
      ansible.builtin.debug:
        msg: "{{ producao | dict2items | map(attribute='key') }}"
```

```bash
ansible-playbook dicionarios.yml
```

```text
TASK [Juntar por cima] ***
ok: [localhost] =>
    msg:
        log:
            nivel: warn
        memoria: 2048
        porta: 80
TASK [Juntar até o fundo] ***
ok: [localhost] =>
    msg:
        log:
            dias: 7
            nivel: warn
        memoria: 2048
        porta: 80
TASK [Virar lista] ***
ok: [localhost] =>
    msg:
    - memoria
    - log
```

Repare nos `dias`. No primeiro jeito, o `log` do segundo dicionário **substituiu** o inteiro, e os dias sumiram. Com `recursive=True`, a mistura desce até o fundo.

O `dict2items` transforma pares numa lista de `key` e `value`, que o [loop](/conceitos/loops-no-ansible) sabe percorrer. O `items2dict` faz a volta.

## Procurar em textos

```yaml textos.yml
- name: Achar e trocar
  hosts: localhost
  gather_facts: false
  vars:
    linha: "nginx version: nginx/1.26.3 (Debian)"
  tasks:
    - name: Com expressão regular
      ansible.builtin.debug:
        msg:
          - "{{ linha | regex_search('[0-9]+\\.[0-9]+\\.[0-9]+') }}"
          - "{{ linha | regex_replace('^.*nginx/([0-9]+)\\..*$', 'versão grande: \\1') }}"
          - "{{ 'web1,web2;db1' | regex_findall('[a-z]+[0-9]') }}"
```

```bash
ansible-playbook textos.yml
```

```text
    msg:
    - 1.26.3
    - 'versão grande: 1'
    -   - web1
        - web2
        - db1
```

Se as [expressões regulares](/conceitos/regex-no-sql) são novidade, a lógica é a mesma em toda parte. Dentro de aspas duplas, a barra invertida é escrita **duas vezes**.

## Formatos

`to_json`, `from_json`, `to_nice_yaml` e `from_yaml` convertem entre texto e dado. O `b64encode` codifica, e o `password_hash('sha512')` embaralha uma senha.

## Quando a linha fica ilegível

Uma expressão com oito filtros funciona e ninguém entende. Escreva o seu filtro em Python, na pasta `filter_plugins`:

```py filter_plugins/cantina.py
def em_reais(valor):
    """1234.5 vira R$ 1.234,50"""
    texto = f"{float(valor):,.2f}"
    return "R$ " + texto.replace(",", "x").replace(".", ",").replace("x", ".")

class FilterModule:
    def filters(self):
        return {"em_reais": em_reais}
```

```yaml conta.yml
- name: Usar o filtro próprio
  hosts: localhost
  gather_facts: false
  tasks:
    - name: Fechar a conta
      ansible.builtin.debug:
        msg: "Total: {{ 1234.5 | em_reais }}"
```

```bash
ansible-playbook conta.yml
```

```text
    msg: 'Total: R$ 1.234,50'
```

> [!nao] Um erro comum
>
> Aplicar um filtro de texto numa **lista**: `nomes | replace('a', 'b')` transforma a lista inteira num texto só. Para agir em cada item, passe pelo `map`: `nomes | map('replace', 'a', 'b')`.

> [!atencao] selectattr e campo que falta
>
> Se algum item não tem o campo, o `selectattr('ativo')` para com erro. Proteja com um teste antes: `selectattr('ativo', 'defined') | selectattr('ativo')`.
