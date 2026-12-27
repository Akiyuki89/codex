> [!definicao]
>
> Quando duas equipes querem as **suas** roles, filtros e módulos, copiar a pasta deixa de funcionar. Você os empacota numa **collection** própria, com nome, versão e documentação.

> [!analogia] A geleia da feira
>
> Em casa, a geleia fica num pote sem rótulo. Para vender na feira, o pote precisa de **etiqueta**: nome, lote, ingredientes, validade. E um lote já vendido não muda. Se a receita melhorou, sai um lote **novo**.

```animacao
geleia-da-feira-ansible
```

## O esqueleto

```bash
ansible-galaxy collection init cantina.base --init-path ansible_collections
find ansible_collections -type f | sort
```

```text
- Collection cantina.base was created successfully
ansible_collections/cantina/base/README.md
ansible_collections/cantina/base/galaxy.yml
ansible_collections/cantina/base/meta/runtime.yml
ansible_collections/cantina/base/plugins/README.md
```

A pasta `ansible_collections/cantina/base` segue o nome: namespace e collection. Preencha a etiqueta:

```yaml ansible_collections/cantina/base/galaxy.yml
namespace: cantina
name: base
version: 1.0.0
readme: README.md
authors:
  - Equipe da Cantina
description: Roles e filtros usados em todas as cantinas
license:
  - MIT
dependencies:
  ansible.posix: ">=2.0.0"
build_ignore:
  - tests/output
```

```yaml ansible_collections/cantina/base/meta/runtime.yml
requires_ansible: ">=2.21.0"
```

Agora, o conteúdo. Uma role e um filtro:

```yaml ansible_collections/cantina/base/roles/boas_vindas/tasks/main.yml
- name: Escrever a mensagem de entrada
  ansible.builtin.copy:
    content: "Bem-vindo à cozinha {{ inventory_hostname }}\n"
    dest: /etc/motd
    mode: "0644"
```

```py ansible_collections/cantina/base/plugins/filter/moeda.py
DOCUMENTATION = """
name: em_reais
short_description: Escreve um número como dinheiro brasileiro
description: Recebe um número e devolve o texto com R$ na frente.
options:
  _input:
    description: O valor.
    type: float
    required: true
"""

EXAMPLES = """
total: "{{ 1234.5 | cantina.base.em_reais }}"
"""

RETURN = """
_value:
  description: O texto formatado.
  type: str
"""

def em_reais(valor):
    texto = f"{float(valor):,.2f}"
    return "R$ " + texto.replace(",", "x").replace(".", ",").replace("x", ".")

class FilterModule:
    def filters(self):
        return {"em_reais": em_reais}
```

| Pasta | Guarda |
| --- | --- |
| `roles/` | Roles |
| `plugins/modules/` | [Módulos](/conceitos/criar-modulos-do-ansible) |
| `plugins/filter/`, `plugins/lookup/` | [Plugins](/conceitos/criar-plugins-do-ansible), por tipo |
| `playbooks/` | Playbooks, chamados por `cantina.base.nome` |
| `tests/` | Testes |
| `changelogs/` | O que mudou em cada versão |

## Fechar a caixa e usar

```bash
ansible-galaxy collection build ansible_collections/cantina/base --output-path pacotes
ansible-galaxy collection install pacotes/cantina-base-1.0.0.tar.gz -p ./collections 2>&1 | grep successfully
```

```text
Created collection for cantina.base at /projeto/pacotes/cantina-base-1.0.0.tar.gz
cantina.base:1.0.0 was installed successfully
```

```yaml usar.yml
- name: Usar a nossa collection
  hosts: web1
  become: true
  gather_facts: false
  tasks:
    - name: A role
      ansible.builtin.import_role:
        name: cantina.base.boas_vindas

    - name: O filtro
      ansible.builtin.debug:
        msg: "{{ 1234.5 | cantina.base.em_reais }}"
```

```bash
ansible-playbook usar.yml
```

```text
TASK [cantina.base.boas_vindas : Escrever a mensagem de entrada] ***
changed: [web1]
TASK [O filtro] ***
ok: [web1] =>
    msg: R$ 1.234,50
```

A documentação escrita no filtro também aparece: `ansible-doc -t filter cantina.base.em_reais`.

## Entregar aos outros

| Caminho | Bom para |
| --- | --- |
| **Git com etiquetas** | Uma empresa pequena: nada para instalar |
| **Arquivo `.tar.gz`** num depósito interno | Redes fechadas |
| **Private Automation Hub** ou Galaxy NG | Empresas grandes, com aprovação e assinatura |
| **Galaxy** | O mundo todo |

No `requirements.yml` de quem usa pelo Git:

```yaml
collections:
  - name: https://git.exemplo.com/infra/cantina-base.git
    type: git
    version: 1.0.0
```

Para o Galaxy, crie o namespace no site, gere um token e rode:

```bash
ansible-galaxy collection publish pacotes/cantina-base-1.0.0.tar.gz --token "$GALAXY_TOKEN"
```

Com uma loja interna, diga ao Ansible onde procurar primeiro. O token fica numa variável de ambiente, e não no arquivo:

```ini
[galaxy]
server_list = interna, publica

[galaxy_server.interna]
url = https://hub.exemplo.com/api/galaxy/content/published/

[galaxy_server.publica]
url = https://galaxy.ansible.com/
```

```bash
export ANSIBLE_GALAXY_SERVER_INTERNA_TOKEN=...
```

## Os testes próprios

O **`ansible-test sanity`** confere o formato da documentação, os nomes e o código Python. Ele exige que a pasta esteja em `ansible_collections/namespace/nome`, por isso o esqueleto nasce assim.

> [!nao] Um erro comum
>
> Publicar a versão 1.0.0, achar um erro e tentar publicar a 1.0.0 de novo. A loja recusa, e com razão: alguém já pode tê-la instalado. Corrija e publique a **1.0.1**.

> [!atencao] Não empacote cedo demais
>
> Uma collection tem custo: versão, registro de mudanças, testes. Se só um repositório usa as roles, deixe-as na pasta `roles`. Empacote quando houver um **segundo** projeto de verdade.
