> [!definicao]
>
> O Ansible tem dois lados. O ***control node*** é a máquina onde ele está instalado e de onde partem as ordens. Os ***managed nodes*** são os servidores que recebem o trabalho. Entre eles, viajam pequenos programas chamados **módulos**.

> [!analogia] A oficina que vai até o cliente
>
> O **escritório** tem a lista de clientes e as ordens de serviço. O técnico viaja levando só a **ferramenta daquele serviço**: a chave de fenda, a furadeira. Usa, guarda, anota o resultado e volta. O cliente não precisa ter oficina em casa.

```animacao
tecnico-com-a-maleta-ansible
```

## Do maior para o menor

```ramos
playbook (o arquivo)
play -> une um grupo de servidores a uma lista de tarefas
task -> um passo, com nome
módulo -> a ferramenta que a tarefa usa
argumentos -> os detalhes do pedido
```

No código, as peças aparecem assim:

```yaml site.yml
- name: Preparar os servidores web # um play
  hosts: web # quais servidores do inventário
  tasks:
    - name: Garantir o fuso horário # uma tarefa
      become: true
      ansible.builtin.file: # um módulo
        src: /usr/share/zoneinfo/America/Recife # argumentos
        dest: /etc/localtime
        state: link
```

## O glossário inteiro

| Peça | Na oficina | O que é |
| --- | --- | --- |
| *Inventory* | Lista de clientes | Os servidores e seus [grupos](/conceitos/inventario-do-ansible) |
| *Module* | Ferramenta | Programa que faz um trabalho no servidor: `apt`, `copy`, `user` |
| *Plugin* | Equipamento do escritório | Peça que roda no control node: conexão, filtro, consulta, saída |
| *Role* | Kit para um tipo de serviço | Pasta com tarefas, arquivos e padrões [reutilizáveis](/conceitos/roles-no-ansible) |
| *Collection* | Loja de kits | Pacote com roles, módulos e plugins para [distribuir](/conceitos/collections-do-ansible) |
| *Execution environment* | A van já equipada | Contêiner com o Ansible e tudo o que ele [precisa](/conceitos/execution-environments) |

## A viagem de uma tarefa

**O que acontece em cada servidor**

```fluxo
O Ansible lê a tarefa e troca as variáveis pelos valores
Abre a conexão SSH, ou aproveita a que já está aberta
Copia o módulo para uma pasta temporária do servidor
O Python do servidor executa o módulo
O módulo responde com um JSON: mudou? falhou? o que encontrou?
A pasta temporária é apagada
```

O `-vvv` mostra os bastidores. Aqui estão só as linhas que interessam, encurtadas com reticências:

```bash
ansible web1 -m ansible.builtin.ping -vvv
```

```text
<web1> PUT (módulo) TO /home/chef/.ansible/tmp/ansible-tmp-…/AnsiballZ_ping.py
<web1> SSH: EXEC ssh … web1 /bin/sh -c /usr/bin/python3.13 /home/chef/.ansible/tmp/ansible-tmp-…/AnsiballZ_ping.py
<web1> SSH: EXEC ssh … web1 /bin/sh -c rm -f -r /home/chef/.ansible/tmp/ansible-tmp-…/
```

O `PUT` é a ferramenta indo na maleta. A linha com `python3.13` é o uso. O `rm -f` é o técnico recolhendo tudo antes de sair. O `AnsiballZ_ping.py` é o módulo empacotado num arquivo só.

## Módulo ou plugin?

A pergunta que separa os dois: **onde roda?**

- O **módulo** roda no **servidor**. O `apt` precisa estar lá para instalar algo.
- O **plugin** roda no **control node**. O filtro que põe um texto em maiúsculas não precisa sair do escritório.

## E quem não tem SSH ou Python?

| Alvo | Conexão | O que muda |
| --- | --- | --- |
| Linux e macOS | SSH | Precisa de Python 3.9 ou mais novo |
| [Windows](/conceitos/windows-com-ansible) | WinRM, PSRP ou SSH | Os módulos são escritos em PowerShell |
| [Roteadores e switches](/conceitos/redes-com-ansible) | SSH ou API | O módulo roda no control node, porque o aparelho não tem Python |

> [!atencao] O control node não pode ser Windows puro
>
> O Ansible controla Windows, mas não **roda** nele. No Windows, use o WSL, um Linux dentro do Windows, ou um contêiner, como no [laboratório](/conceitos/laboratorio-do-ansible) desta trilha.
