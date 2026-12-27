> [!definicao]
>
> Um **módulo** é um programa, quase sempre em **Python**, que o Ansible leva ao servidor, executa e apaga. Ele recebe parâmetros, responde em JSON e segue uma regra: **olhar antes de mexer**. Você pode escrever o seu.

> [!analogia] A forma de bolo sob medida
>
> A loja vende forma redonda, quadrada e de coração. Você precisa de uma em formato de **violão**. Antes de encomendar, procura bem: talvez exista. Se não existe, o serralheiro faz uma, e ela tem de caber no **mesmo forno** que as outras.

```animacao
forma-de-violao-ansible
```

## Antes de escrever

1. Procure com `ansible-doc -l | grep assunto` e no Galaxy.
2. É uma API? O módulo [`uri`](/conceitos/apis-com-ansible) numa role pode bastar.
3. É um comando? [`command`](/conceitos/command-ou-shell-no-ansible) com `creates` ou `changed_when` pode bastar.

Escreva um módulo quando a tarefa se repete, a lógica de comparar é chata e o YAML virou um labirinto de `when`.

## O módulo

Ele cuida de um cardápio em JSON: garante que um prato exista, com aquele preço, ou que não exista.

```arvore
projeto
├── cardapio.yml
├── library
│   └── prato.py
└── module_utils
    └── cardapio.py
```

```py library/prato.py
#!/usr/bin/python
DOCUMENTATION = r"""
module: prato
short_description: Garante um prato no cardápio
description: Cria, muda ou remove um prato num arquivo JSON.
options:
  arquivo: {description: Caminho do cardápio em JSON., type: path, required: true}
  nome: {description: Nome do prato., type: str, required: true}
  preco: {description: Preço em reais., type: float}
  state: {description: Se o prato deve existir., choices: [present, absent], default: present, type: str}
author: [Cantina da Ana]
"""
EXAMPLES = r"""
- name: A moqueca está no cardápio
  prato: {arquivo: ~/cardapio.json, nome: moqueca, preco: 52.5}
"""
RETURN = r"""
pratos: {description: Quantos pratos há no cardápio., type: int, returned: success}
"""

from ansible.module_utils.basic import AnsibleModule
from ansible.module_utils.cardapio import gravar, ler

def main():
    module = AnsibleModule(
        argument_spec=dict(
            arquivo=dict(type="path", required=True),
            nome=dict(type="str", required=True),
            preco=dict(type="float"),
            state=dict(type="str", default="present", choices=["present", "absent"]),
        ),
        required_if=[("state", "present", ["preco"])],
        supports_check_mode=True,
    )
    p = module.params

    try:
        antes = ler(p["arquivo"])
    except ValueError as erro:
        module.fail_json(msg=f"O cardápio não é um JSON válido: {erro}")

    depois = dict(antes)
    if p["state"] == "present":
        depois[p["nome"]] = p["preco"]
    else:
        depois.pop(p["nome"], None)

    mudou = antes != depois
    if mudou and not module.check_mode:
        gravar(p["arquivo"], depois)

    module.exit_json(changed=mudou, pratos=len(depois), diff=dict(before=antes, after=depois))

if __name__ == "__main__":
    main()
```

```py module_utils/cardapio.py
import json
import os

def ler(caminho):
    if not os.path.exists(caminho):
        return {}
    with open(caminho, encoding="utf-8") as f:
        return json.load(f)

def gravar(caminho, pratos):
    provisorio = caminho + ".novo"
    with open(provisorio, "w", encoding="utf-8") as f:
        json.dump(pratos, f, ensure_ascii=False, indent=2)
    os.replace(provisorio, caminho)
```

O desenho é sempre este:

- **`argument_spec`** — a lista de parâmetros. O Ansible confere tipos e obrigatórios por você.
- **`antes` e `depois`** — olha o que há, calcula o que deveria haver.
- **`mudou`** — a comparação é a [idempotência](/conceitos/idempotencia-no-ansible) inteira, numa linha.
- **`check_mode`** — no ensaio, tudo acontece, menos gravar.
- **`diff`** — alimenta o `--diff`.

## Usar

```yaml cardapio.yml
- name: O cardápio da cantina
  hosts: web1
  gather_facts: false
  tasks:
    - name: Os pratos estão no cardápio
      prato:
        arquivo: ~/cardapio.json
        nome: "{{ item.nome }}"
        preco: "{{ item.preco }}"
      loop:
        - { nome: moqueca, preco: 52.5 }
        - { nome: feijoada, preco: 45 }
      loop_control:
        label: "{{ item.nome }}"
```

```bash
echo "== ensaio =="; ansible-playbook cardapio.yml --check | grep web1
echo "== 1ª vez =="; ansible-playbook cardapio.yml | grep web1
echo "== 2ª vez =="; ansible-playbook cardapio.yml | grep web1
```

```text
== ensaio ==
changed: [web1] => (item=moqueca)
changed: [web1] => (item=feijoada)
web1                       : ok=1    changed=1
== 1ª vez ==
changed: [web1] => (item=moqueca)
changed: [web1] => (item=feijoada)
web1                       : ok=1    changed=1
== 2ª vez ==
ok: [web1] => (item=moqueca)
ok: [web1] => (item=feijoada)
web1                       : ok=1    changed=0
```

O ensaio avisou da mudança sem gravar nada. A segunda execução não mudou nada.

E os erros já saem claros, sem você escrever uma linha para isso:

```bash
export ANSIBLE_LIBRARY=library ANSIBLE_MODULE_UTILS=module_utils
ansible web1 -m prato -a "arquivo=~/cardapio.json nome=pudim"
```

```text
msg: 'state is present but all of the following are missing: preco'
```

O `ansible-doc -M library prato` mostra a ficha do seu módulo como a de qualquer outro.

## Testar

A parte que vale testar com `pytest` é a **comparação**. Quanto mais lógica morar em funções comuns, como as de `module_utils`, menos você precisa do Ansible para testar. O teste de ponta a ponta, com a segunda execução sem mudanças, é trabalho do [Molecule](/conceitos/molecule).

## Regras que evitam dor

- **Nada de `print`.** A resposta é um JSON na saída, e um `print` perdido a estraga.
- **Só bibliotecas que o servidor tem.** O módulo roda **lá**. Se precisar de outra, tente importar e use `missing_required_lib` para avisar.
- **Marque senha** com `no_log=True` no `argument_spec`.
- **Grave de uma vez**, como o `os.replace` acima. Um arquivo pela metade é pior que nenhum.

> [!nao] Um erro comum
>
> Devolver sempre `changed=True`. O módulo funciona, mas todo relatório mente e todo handler dispara. Se você não consegue descobrir se mudou, esse é o primeiro problema a resolver.

> [!atencao] Da pasta para a collection
>
> A pasta `library` serve a **um** projeto. Quando o segundo precisar, mova o módulo para `plugins/modules` de uma [collection](/conceitos/criar-uma-collection) e o apoio para `plugins/module_utils`. Muda o nome, que passa a ser `cantina.base.prato`, e a linha do `import`.
