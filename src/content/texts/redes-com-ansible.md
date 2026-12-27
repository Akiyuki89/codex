> [!definicao]
>
> Roteadores, switches e firewalls também entram na receita. A diferença: eles **não têm Python**. Então o módulo roda **na máquina de controle** e conversa com o aparelho por uma sessão de comandos ou por uma API.

> [!analogia] O rádio com o piloto
>
> A torre não entra no avião para girar os botões. Ela fala pelo **rádio**: “suba para dez mil pés”. O piloto repete, executa e confirma. Cada companhia tem o seu jeito de falar, e a torre conhece todos.

```animacao
torre-e-piloto-ansible
```

## Três jeitos de conversar

| Conexão | Fala como | Porta |
| --- | --- | --- |
| `ansible.netcommon.network_cli` | Uma pessoa digitando no terminal | 22 |
| `ansible.netcommon.netconf` | Mensagens em XML, com confirmação | 830 |
| `ansible.netcommon.httpapi` | Pedidos HTTP: RESTCONF e APIs de fabricante | 443 |

O **NETCONF** e o **RESTCONF** devolvem dados com nome e tipo. No `network_cli`, a resposta é texto, e alguém precisa interpretá-lo.

```yaml inventario-rede.yml
switches:
  hosts:
    sw-recife-1:
      ansible_host: 192.0.2.11
    sw-recife-2:
      ansible_host: 192.0.2.12
  vars:
    ansible_connection: ansible.netcommon.network_cli
    ansible_network_os: cisco.ios.ios
    ansible_user: automacao
    ansible_password: "{{ vault_rede_senha }}"
    ansible_become: true
    ansible_become_method: ansible.netcommon.enable
```

O **`ansible_network_os`** diz qual sotaque usar. Os mais comuns: `cisco.ios.ios`, `cisco.nxos.nxos`, `arista.eos.eos`, `junipernetworks.junos.junos`.

## Primeiro, o backup

```yaml backup-rede.yml
- name: Guardar a configuração de cada aparelho
  hosts: switches
  gather_facts: false
  tasks:
    - name: Copiar a configuração em uso
      cisco.ios.ios_config:
        backup: true
        backup_options:
          dir_path: "{{ playbook_dir }}/copias"
          filename: "{{ inventory_hostname }}.cfg"
```

Com o nome fixo, cada execução grava por cima, e o **Git** mostra o que mudou de um dia para o outro. Rode toda noite, com um commit no fim. Guarde num repositório privado: a configuração traz senhas embaralhadas.

## Descrever, em vez de digitar

Os **módulos de recurso** descrevem o estado de um assunto inteiro:

```yaml vlans.yml
- name: As VLANs da cantina
  hosts: switches
  gather_facts: false
  tasks:
    - name: As VLANs estão como combinado
      cisco.ios.ios_vlans:
        config:
          - { vlan_id: 10, name: CAIXA }
          - { vlan_id: 20, name: COZINHA }
          - { vlan_id: 30, name: VISITAS }
        state: merged
      notify: Gravar a configuração

  handlers:
    - name: Gravar a configuração
      cisco.ios.ios_config:
        save_when: modified
```

| `state` | Faz |
| --- | --- |
| `merged` | Acrescenta e atualiza. Não remove nada |
| `replaced` | Deixa **cada item citado** igual ao descrito |
| `overridden` | Deixa **o assunto inteiro** igual: o que não está na lista **some** |
| `deleted` | Remove |
| `rendered` | Só mostra os comandos, sem conectar |
| `gathered` | Lê do aparelho e devolve no mesmo formato |

O `gathered` é um bom começo: ele lê o que existe e já entrega no formato que você vai versionar.

## O que não tem módulo

```yaml comandos-rede.yml
- name: Perguntar e configurar
  hosts: switches
  gather_facts: false
  tasks:
    - name: Ver a versão
      cisco.ios.ios_command:
        commands: show version
      register: versao

    - name: Linhas soltas de configuração
      cisco.ios.ios_config:
        parents: interface GigabitEthernet0/1
        lines:
          - description Caixa principal
          - no shutdown
```

O `ios_config` compara linha a linha com a configuração em uso. Escreva o comando **por inteiro**: o aparelho aceita `desc` e guarda `description`, e então o Ansible acha que mudou, para sempre.

## NETCONF e RESTCONF

```yaml dados-rede.yml
- name: Ler por NETCONF
  hosts: switches
  gather_facts: false
  vars:
    ansible_connection: ansible.netcommon.netconf
  tasks:
    - name: Pedir só as interfaces
      ansible.netcommon.netconf_get:
        source: running
        filter: <interfaces xmlns="urn:ietf:params:xml:ns:yang:ietf-interfaces"/>
        display: json

- name: Mudar por RESTCONF
  hosts: switches
  gather_facts: false
  vars:
    ansible_connection: ansible.netcommon.httpapi
    ansible_network_os: ansible.netcommon.restconf
    ansible_httpapi_use_ssl: true
  tasks:
    - name: Trocar a descrição da interface
      ansible.netcommon.restconf_config:
        path: /data/ietf-interfaces:interfaces/interface=GigabitEthernet1
        method: patch
        content: |
          {"ietf-interfaces:interface": {"name": "GigabitEthernet1", "description": "Caixa principal"}}
```

Vários aparelhos aceitam uma **configuração candidata**: você envia tudo, confere e confirma de uma vez. Se a confirmação não vier no prazo, o aparelho **volta sozinho**. É o melhor seguro que existe para mexer a distância.

> [!sim] Um de cada vez
>
> Use `serial: 1` e, depois de cada aparelho, um teste de alcance. Um erro na rede derruba também o caminho por onde você viria consertar.

> [!nao] Um erro comum
>
> Mudar e não gravar. A configuração em uso (*running*) vive na memória. Na próxima queda de luz, o aparelho volta com a antiga. O handler com `save_when: modified` resolve.

> [!atencao] Tempo de resposta
>
> Aparelho antigo demora, e o Ansible desiste cedo. Aumente `ansible_command_timeout` para 60 ou mais. E poucos aceitam muitas sessões ao mesmo tempo: baixe os [forks](/conceitos/paralelismo-no-ansible) ou use `throttle`.
