> [!definicao]
>
> Um **plugin** é uma peça em Python que acrescenta algo ao **próprio Ansible**. O [módulo](/conceitos/criar-modulos-do-ansible) viaja até o servidor. O plugin fica **na máquina de controle** e muda o jeito de ler, calcular, buscar ou mostrar.

> [!analogia] Os acessórios da batedeira
>
> A batedeira é a mesma. Com o **gancho**, sova pão. Com o **globo**, bate claras. Com o **moedor**, faz carne moída. Cada acessório tem o seu encaixe, e trocar um não mexe nos outros.

```animacao
batedeira-e-acessorios-ansible
```

## Os tipos

| Tipo | Serve para | Pasta |
| --- | --- | --- |
| **filter** | Transformar um valor, depois do `\|` | `filter_plugins` |
| **lookup** | Buscar um valor em outro lugar | `lookup_plugins` |
| **inventory** | Montar a lista de servidores | `inventory_plugins` |
| **callback** | Reagir ao que acontece na execução | `callback_plugins` |
| **action** | Fazer algo aqui antes de agir lá | `action_plugins` |

Os outros, como **connection** e **become**, raramente precisam de um seu.

## Filtro: o mais útil

```py filter_plugins/dinheiro.py
def reais(valor):
    """1234.5 -> R$ 1.234,50"""
    texto = f"{float(valor):,.2f}"
    return "R$ " + texto.replace(",", "_").replace(".", ",").replace("_", ".")

class FilterModule:
    def filters(self):
        return {"reais": reais}
```

Uma função comum e uma classe que diz o nome dela.

## Lookup: buscar

```py lookup_plugins/prato_do_dia.py
import json

from ansible.errors import AnsibleLookupError
from ansible.plugins.lookup import LookupBase

class LookupModule(LookupBase):
    def run(self, terms, variables=None, **kwargs):
        caminho = self.find_file_in_search_path(variables, "files", "cardapio.json")
        with open(caminho, encoding="utf-8") as f:
            cardapio = json.load(f)
        for dia in terms:
            if dia not in cardapio:
                raise AnsibleLookupError(f"não há prato para {dia}")
        return [cardapio[dia] for dia in terms]
```

Um lookup recebe uma lista e **devolve uma lista**, mesmo com um item só.

```json files/cardapio.json
{
  "sexta": { "nome": "moqueca", "preco": 1052.5 }
}
```

```yaml plugins.yml
- name: Usar os plugins
  hosts: web1
  gather_facts: false
  vars:
    hoje: "{{ lookup('prato_do_dia', 'sexta') }}"
  tasks:
    - name: Filtro e lookup juntos
      ansible.builtin.debug:
        msg: "{{ hoje.nome }}: {{ hoje.preco | reais }}"
```

```bash
ansible-playbook plugins.yml
```

```text
    msg: 'moqueca: R$ 1.052,50'
```

## Inventário: a planilha que já existe

Antes de um plugin, veja se um [inventário pronto](/conceitos/inventario-dinamico) atende. Este lê um CSV:

```csv maquinas.csv
nome,grupo,porta
caixa1,caixas,2201
caixa2,caixas,2202
forno1,cozinha,22
```

```py inventory_plugins/planilha.py
DOCUMENTATION = r"""
name: planilha
short_description: Servidores a partir de um CSV
description: Lê as colunas nome, grupo e porta.
options:
  plugin: {description: Nome do plugin., required: true, choices: [planilha]}
  arquivo: {description: Caminho do CSV., required: true}
"""
import csv

from ansible.plugins.inventory import BaseInventoryPlugin

class InventoryModule(BaseInventoryPlugin):
    NAME = "planilha"

    def verify_file(self, path):
        return super().verify_file(path) and path.endswith("planilha.yml")

    def parse(self, inventory, loader, path, cache=True):
        super().parse(inventory, loader, path, cache)
        self._read_config_data(path)
        with open(self.get_option("arquivo"), encoding="utf-8") as f:
            for linha in csv.DictReader(f):
                grupo = inventory.add_group(linha["grupo"])
                inventory.add_host(linha["nome"], group=grupo)
                inventory.set_variable(linha["nome"], "ansible_port", int(linha["porta"]))
```

```yaml planilha.yml
plugin: planilha
arquivo: maquinas.csv
```

```bash
export ANSIBLE_INVENTORY_PLUGINS=inventory_plugins ANSIBLE_INVENTORY_ENABLED=planilha
ansible-inventory -i planilha.yml --graph --vars
```

```text
@all:
  |--@ungrouped:
  |--@caixas:
  |  |--caixa1
  |  |  |--{ansible_port = 2201}
  |  |--caixa2
  |  |  |--{ansible_port = 2202}
  |--@cozinha:
  |  |--forno1
  |  |  |--{ansible_port = 22}
```

## Callback: reagir

```py callback_plugins/placar.py
DOCUMENTATION = r"""
name: placar
type: aggregate
short_description: Uma linha de resumo no fim
description: Conta servidores e falhas.
"""
from ansible.plugins.callback import CallbackBase

class CallbackModule(CallbackBase):
    CALLBACK_TYPE = "aggregate"
    CALLBACK_NAME = "placar"
    CALLBACK_NEEDS_ENABLED = True

    def v2_playbook_on_stats(self, stats):
        ruins = [h for h in stats.processed if stats.failures.get(h) or stats.dark.get(h)]
        self._display.display(f"Placar: {len(stats.processed)} servidor(es), {len(ruins)} com problema")
```

```bash
ANSIBLE_CALLBACKS_ENABLED=placar ansible-playbook plugins.yml | tail -1
```

```text
Placar: 1 servidor(es), 0 com problema
```

Cada método `v2_…` é um acontecimento: a tarefa passou, falhou, o playbook terminou. É assim que se avisa no chat ou se manda dados para um painel.

## Action: metade aqui, metade lá

O `template` é um módulo com **action plugin**: monta o texto **aqui**, onde estão as variáveis, e copia o resultado para **lá**. Este compara um arquivo local com o do servidor:

```py action_plugins/mesma_versao.py
from base64 import b64decode

from ansible.plugins.action import ActionBase

class ActionModule(ActionBase):
    _VALID_ARGS = frozenset(("local", "remoto"))

    def run(self, tmp=None, task_vars=None):
        resultado = super().run(tmp, task_vars)
        local = self._loader.get_real_file(self._find_needle("files", self._task.args["local"]))
        with open(local, encoding="utf-8") as f:
            aqui = f.read().strip()

        resposta = self._execute_module(
            module_name="ansible.builtin.slurp",
            module_args={"src": self._task.args["remoto"]},
            task_vars=task_vars,
        )
        if resposta.get("failed"):
            return resposta
        la = b64decode(resposta["content"]).decode().strip()

        resultado.update(changed=False, aqui=aqui, la=la, iguais=aqui == la)
        return resultado
```

```text files/VERSAO
2.0
```

```yaml versoes.yml
- name: Comparar os dois lados
  hosts: web1
  gather_facts: false
  tasks:
    - name: Pôr uma versão antiga no servidor
      ansible.builtin.copy:
        content: "1.9\n"
        dest: ~/VERSAO
        mode: "0644"

    - name: Comparar
      mesma_versao:
        local: VERSAO
        remoto: ~/VERSAO
      register: versoes

    - name: Mostrar
      ansible.builtin.debug:
        msg: "aqui {{ versoes.aqui }}, lá {{ versoes.la }}, iguais: {{ versoes.iguais }}"
```

```bash
ansible-playbook versoes.yml
```

```text
    msg: 'aqui 2.0, lá 1.9, iguais: False'
```

O `_execute_module` é a ponte: chama um módulo comum no servidor. Assim, você não escreve a parte da conexão.

> [!nao] Um erro comum
>
> Fazer um filtro que consulta a internet ou lê o relógio. Filtro é conta: mesma entrada, mesma saída. Quem busca lá fora é o **lookup**. E quem muda o servidor é o **módulo**.

> [!atencao] O lookup roda aqui, e várias vezes
>
> Uma variável com `lookup` é recalculada **a cada uso**. Se ele consulta um cofre, dez tarefas são dez consultas. Guarde o valor uma vez com `set_fact` ou peça numa tarefa só, com `run_once`.
